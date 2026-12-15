import { clamp, ease } from "./shots";

// The camera and the page use the same reversible playhead. Use the
// untranslated tracks as measurement references, never the animated layers.
export function createChoreography(chapters) {
  const tracks = chapters.slice(1).flatMap((section) => {
    const history = section.id === "historia";
    const nodes = section.querySelectorAll(
      history
        ? ":scope > .tag, :scope > h2, .story article, .note"
        : ":scope > .beat",
    );
    return Array.from(nodes, (node) => ({
      node,
      layer: history ? node : node.firstElementChild,
      type: node.dataset.beat || "milestone",
      globe: node.querySelector("#globe"),
      last: section.id === "reunion" && node.dataset.beat === "demo",
    }));
  });
  let horizon, view, previous;
  const write = (el, key, value) => {
    if (el.style.getPropertyValue(key) !== value)
      el.style.setProperty(key, value);
  };
  function measure(height, stage) {
    horizon = stage;
    view = height - stage;
    previous = null;
    for (const track of tracks) {
      const { layer, type, node } = track;
      track.height = layer.offsetHeight;
      const room = view - track.height;
      // Release oversized forms to normal scrolling. Shorter scenes hold at
      // eye level for part of the turn, while the orbit continues.
      const hold =
        type === "milestone"
          ? 0
          : Math.min(
              Math.max(0, room * 0.86),
              view * (type === "demo" ? 0.3 : 0.21),
            );
      track.hold = Math.round(hold);
      track.pin = Math.round(horizon + Math.max(0, room / 2));
      if (type !== "milestone") {
        write(node, "--rest", track.hold + "px");
        write(node, "--pin", track.pin + "px");
      }
    }
    for (const track of tracks) {
      let y = 0;
      for (let el = track.node; el; el = el.offsetParent) y += el.offsetTop;
      track.start = y;
      track.value = null;
    }
  }
  function landmarks(section) {
    return tracks
      .filter(
        (track) => track.type !== "milestone" && section.contains(track.node),
      )
      .map(
        ({ start, height, hold }) =>
          start + (height + hold - view) / 2 - horizon,
      );
  }
  function render(scroll, bank) {
    if (scroll === previous) return;
    previous = scroll;
    for (const track of tracks) {
      const { node, globe, hold, height, pin, type, start, last } = track;
      const top = start - scroll;
      const drift = clamp((pin - top) / Math.max(1, hold)) * hold;
      const y = (top + drift - horizon) / view;
      const bottom = y + height / view;
      const demo = type === "demo";
      // Entry begins as the wing clears the reading column. The last part
      // of each turn draws the old scene back into the distance.
      const arrive = ease(clamp((0.99 - y) / (demo ? 0.59 : 0.5)));
      const leave = last
        ? 0
        : ease(
            clamp(
              type === "copy" ? (0.64 - bottom) / 0.56 : (0.36 - bottom) / 0.34,
            ),
          );
      const phase = arrive - leave - 1;
      const state =
        arrive === 0
          ? "before"
          : leave === 1
            ? "after"
            : phase === 0
              ? "settled"
              : null;
      if (state && track.value === state) continue;
      track.value = state;
      write(node, "--arrival", arrive.toFixed(4));
      write(node, "--departure", leave.toFixed(4));
      write(node, "--roll", (bank * phase * 18).toFixed(3) + "deg");
      if (globe) globe.style.setProperty("--orbit-reveal", arrive.toFixed(4));
    }
  }
  function dispose() {
    for (const { node, globe } of tracks) {
      for (const key of [
        "--arrival",
        "--departure",
        "--roll",
        "--rest",
        "--pin",
      ])
        node.style.removeProperty(key);
      globe?.style.removeProperty("--orbit-reveal");
    }
  }
  return { measure, landmarks, render, dispose };
}
