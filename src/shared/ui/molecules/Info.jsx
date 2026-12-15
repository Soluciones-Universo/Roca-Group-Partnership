import { useRef } from "react";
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
