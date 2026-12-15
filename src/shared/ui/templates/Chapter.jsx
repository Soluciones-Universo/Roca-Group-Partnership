import { useRef, useState } from "react";

export function Chapter({
  id,
  children,
  demo,
  demoId,
  demoLabel,
  summaryLabel = "Resumen",
  closing,
  active,
  onChange,
}) {
  const [local, setLocal] = useState(false);
  const showDemo = active ?? local;
  const switchPage = onChange ?? setLocal;
  const touch = useRef(null);
  function start(e) {
    touch.current =
      e.touches.length === 1 && !e.target.closest("input,select,dialog,canvas")
        ? e.touches[0]
        : null;
  }
  function end(e) {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.clientX;
    const dy = e.changedTouches[0].clientY - touch.current.clientY;
    if (Math.abs(dx) > Math.max(64, Math.abs(dy) * 2)) switchPage(dx < 0);
    touch.current = null;
  }
  return (
    <section id={id} className="split" onTouchStart={start} onTouchEnd={end}>
      <div
        className="chapter-switch"
        role="group"
        aria-label="Vista del capítulo"
      >
        <button aria-pressed={!showDemo} onClick={() => switchPage(false)}>
          {summaryLabel}
        </button>
        <button
          id={demoId}
          aria-pressed={showDemo}
          onClick={() => switchPage(true)}
        >
          {demoLabel} →
        </button>
      </div>
      <div className="beat" data-beat="copy" inert={showDemo}>
        <div className="copy">{children}</div>
      </div>
      <div className="beat" data-beat="demo" inert={!showDemo}>
        {demo}
      </div>
      {closing}
    </section>
  );
}
