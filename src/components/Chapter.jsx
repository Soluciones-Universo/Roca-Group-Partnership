import { useRef, useState } from "react";
const labels = {
  cruzair: "Explorar áreas",
  neosur: "Mapa de rutas",
  logistica: "Cotizar carga",
  mantenimiento: "Ver órdenes",
  agroenergia: "Comparar lotes",
  inteligencia: "Ver tablero",
  reunion: "Equipo",
};

export default function Chapter({
  id,
  children,
  demo,
  demoId,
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
          {id === "reunion" ? "Pilares" : "Resumen"}
        </button>
        <button
          id={demoId}
          aria-pressed={showDemo}
          onClick={() => switchPage(true)}
        >
          {labels[id]} →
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

export function Info({ title, children, className }) {
  const panel = useRef(null);
  return (
    <div className={className}>
      <button className="info-open" onClick={() => panel.current.showModal()}>
        {title} →
      </button>
      <dialog
        ref={panel}
        className="info"
        aria-label={title}
        data-lenis-prevent=""
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <article>
          <button onClick={() => panel.current.close()}>← Volver</button>
          <h3>{title}</h3>
          {children}
        </article>
      </dialog>
    </div>
  );
}
