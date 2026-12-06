(() => {
  "use strict";
  const motto = document.querySelector('body[data-gn-site="portal"] #gn-contact .gw-brand-motto[data-evo="motto"]');
  if (!motto) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const visual = document.createElement("span");
  visual.className = "gn-footer-typing";
  visual.setAttribute("aria-hidden", "true");
  let frame = 0, timer = 0;
  let done = false, visible = false;
  const text = () => [...motto.childNodes].filter(node => node !== visual).map(node => node.textContent).join("").trim();
  const finish = () => {
    clearTimeout(timer);
    timer = 0;
    visual.remove();
    motto.removeAttribute("data-writing");
  };
  const fit = () => {
    frame = 0;
    motto.style.removeProperty("--gn-motto-fit");
    const first = motto.firstChild, last = visual.parentNode === motto ? visual.previousSibling : motto.lastChild;
    if (!first || !last || first === visual) return;
    const range = document.createRange();
    range.setStartBefore(first);
    range.setEndAfter(last);
    const width = range.getBoundingClientRect().width;
    const available = motto.clientWidth - 5;
    const font = parseFloat(getComputedStyle(motto).fontSize);
    if (available > 0 && width > available) motto.style.setProperty("--gn-motto-fit", Math.floor(font * available / width * 10) / 10 + "px");
  };
  const refit = () => { if (!frame) frame = requestAnimationFrame(fit); };
  const start = () => {
    if (done || !visible) return;
    done = true;
    fit();
    const phrase = text();
    if (!phrase || motion.matches) return;
    const chars = typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter(document.documentElement.lang || "en", {granularity:"grapheme"}).segment(phrase)].map(entry => entry.segment)
      : Array.from(phrase);
    visual.textContent = "";
    motto.append(visual);
    motto.setAttribute("data-writing", "");
    let i = 0;
    const tick = () => {
      if (text() !== phrase || visual.parentNode !== motto) { finish(); return; }
      visual.textContent = chars.slice(0, ++i).join("");
      if (i === chars.length) { timer = setTimeout(finish, 120); return; }
      timer = setTimeout(tick, Math.min(45, Math.max(23, 1350 / chars.length)));
    };
    timer = setTimeout(tick, 95);
  };
  new MutationObserver(records => {
    if (records.every(record => record.target === visual || visual.contains(record.target)
      || [...record.addedNodes, ...record.removedNodes].every(node => node === visual) && record.type === "childList")) return;
    if (timer) finish();
    refit();
  }).observe(motto, {subtree:true,childList:true,characterData:true});
  new ResizeObserver(refit).observe(motto.parentElement);
  motion.addEventListener("change", finish);
  document.fonts?.ready.then(refit);
  if ("IntersectionObserver" in window) {
    const watcher = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) { watcher.disconnect(); document.fonts?.ready.then(start) ?? start(); }
    }, {threshold:.25});
    watcher.observe(motto);
  }
  refit();
})();
