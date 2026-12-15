import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Info } from "../../../../shared/ui/molecules/Info";
import { useState } from "react";
import { pending, count } from "../../domain/report";

export function Intelligence() {
  const [active, select] = useState(1);
  return (
    <Chapter
      id="inteligencia"
      demoLabel="Ver tablero"
      demo={
        <div className="panel board">
          <small>Simulación · Tres áreas</small>
          <h3>Prioridades del día</h3>
          <div className="score" aria-live="polite">
            <b>{count}</b> {count === 1 ? "pendiente" : "pendientes"}
          </div>
          <div id="breakdown">
            {pending.map(({ name, items }, i) => (
              <button
                key={name}
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <span>{name}</span>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: items.length * 50 + "%" }} />
                </span>
                <b>{items.length}</b>
              </button>
            ))}
          </div>
          <div id="priority" aria-live="polite">
            {pending[active].items.length ? (
              pending[active].items.map((t) => <p key={t}>{t}</p>)
            ) : (
              <p>Sin pendientes en este escenario.</p>
            )}
          </div>
        </div>
      }
    >
      <div className="tag">06 / Inteligencia ejecutiva</div>
      <h2>
        Una mirada <em>al conjunto.</em>
      </h2>
      <p>
        ¿Dónde hace falta intervenir? Seleccione un área para ver los pendientes
        y sus responsables. El tablero muestra un ejemplo de cierre diario.
      </p>
      <Info title="Cómo se calcula">
        Contamos las incidencias del envío, las órdenes sin documento y las
        diferencias del lote o inventario seleccionado.
      </Info>
    </Chapter>
  );
}
