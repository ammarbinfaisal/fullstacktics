// Fullstacktics: theme switch + scroll-typed agent trace. No dependencies.
(() => {
  const root = document.documentElement;

  // ------------------------------------------------------------ theme: system / light / dark
  const radios = [...document.querySelectorAll("[data-theme-choice]")];
  const current = () => root.dataset.theme || "system";

  function setTheme(choice, focus) {
    if (choice === "system") delete root.dataset.theme;
    else root.dataset.theme = choice;
    try {
      if (choice === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", choice);
    } catch (e) {}
    sync(focus);
  }

  function sync(focus) {
    const c = current();
    for (const b of radios) {
      const on = b.dataset.themeChoice === c;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
  }

  radios.forEach((b, i) => {
    b.addEventListener("click", () => setTheme(b.dataset.themeChoice));
    b.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      setTheme(radios[(i + step + radios.length) % radios.length].dataset.themeChoice, true);
    });
  });
  sync(false);

  // ------------------------------------------------------------ agent trace
  // Wide screens: the terminal is pinned beside the content, and each chapter types out as you
  // scroll toward the section it belongs to (scrolling back up rewinds it). Narrow screens show
  // the whole trace, since it sits in the flow after the hero.
  const body = document.querySelector(".trace-body");
  if (!body) return;

  const wideMq = matchMedia("(min-width: 1100px)");
  const reduceMq = matchMedia("(prefers-reduced-motion: reduce)");
  const chapters = [...body.querySelectorAll("[data-chapter]")];

  // text nodes in document order, with each chapter's cumulative end offset
  const nodes = [];
  const ends = {};
  let total = 0;
  for (const ch of chapters) {
    const walker = document.createTreeWalker(ch, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      nodes.push({ node: n, text: n.nodeValue, start: total });
      total += n.nodeValue.length;
    }
    ends[ch.dataset.chapter] = total;
  }

  let shown = -1;
  function render(count) {
    count = Math.max(0, Math.min(total, Math.round(count)));
    if (count === shown) return;
    shown = count;
    for (const { node, text, start } of nodes) {
      const k = count - start;
      node.nodeValue = k >= text.length ? text : k <= 0 ? "" : text.slice(0, k);
    }
    body.scrollTop = body.scrollHeight;
  }

  // anchors: scroll offset at which each chapter is fully typed
  let anchors = [];
  function measure() {
    const maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    anchors = chapters.map((ch) => {
      const name = ch.dataset.chapter;
      const section = document.querySelector(`[data-station="${name}"]`);
      let y = 0;
      if (section && name !== "hero") {
        // typed by the time the section's top is a third of the way down the viewport
        y = section.getBoundingClientRect().top + scrollY - innerHeight * 0.33;
      }
      return { y: Math.min(maxScroll, Math.max(0, y)), c: ends[name] };
    });
    for (let i = 1; i < anchors.length; i++) anchors[i].y = Math.max(anchors[i].y, anchors[i - 1].y + 1);
  }

  function charsFor(y) {
    if (y <= anchors[0].y) return anchors[0].c;
    for (let i = 1; i < anchors.length; i++) {
      const a = anchors[i - 1], b = anchors[i];
      if (y <= b.y) return a.c + (b.c - a.c) * ((y - a.y) / (b.y - a.y));
    }
    return total;
  }

  // the hero chapter types itself once on load; after that, scroll drives the trace
  let intro = reduceMq.matches ? 1 : 0;
  let introStart = 0;

  function update() {
    if (!wideMq.matches) { render(total); return; }
    const target = charsFor(scrollY);
    const introCap = anchors[0].c * intro;
    render(scrollY < 4 ? Math.min(target, introCap) : Math.max(target, 0));
  }

  function introTick(now) {
    if (!introStart) introStart = now;
    intro = Math.min(1, (now - introStart) / 1400);
    update();
    if (intro < 1) requestAnimationFrame(introTick);
  }

  let queued = false;
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };

  const remeasure = () => { measure(); update(); };
  measure();
  update();
  if (intro < 1) requestAnimationFrame(introTick);
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", remeasure);
  addEventListener("load", remeasure);
  wideMq.addEventListener("change", remeasure);
  new ResizeObserver(remeasure).observe(document.body);
})();
