import { useStore } from "zustand";
import { orders } from "../../domain/orders";
import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Info } from "../../../../shared/ui/molecules/Info";
import { Reference } from "../../../../shared/ui/molecules/Reference";
import { Tabs } from "../../../../shared/ui/molecules/Tabs";
import { ordersStore, codes } from "../../application/orders";
export function Maintenance() {
  const { received, index, select, toggleReceipt } = useStore(ordersStore);
  const order = orders[index];
  const ready = received[order.code];
  return (
    <Chapter
      id="mantenimiento"
      demoLabel="Ver órdenes"
      demo={
        <div className="panel work">
          <small>Simulación · Control documental</small>
          <h3>Órdenes de trabajo</h3>
          <Tabs id="orders" labels={codes} value={index} onChange={select} />
          <div aria-live="polite" id="order">
            <strong>{order.title}</strong>
            <ol className="timeline">
              <li>{order.time} · Orden registrada</li>
              <li>
                {order.team} · {order.document}
                <b>{ready ? "Documento recibido" : "Pendiente de recepción"}</b>
              </li>
              <li>
                Planificación
                <b>{ready ? "Expediente listo para revisión" : "En espera"}</b>
              </li>
            </ol>
          </div>
          <button id="receive" className="btn" onClick={toggleReceipt}>
            {ready ? "Deshacer recepción" : "Simular recepción del documento"}
          </button>
        </div>
      }
    >
      <div className="tag">04 / Mantenimiento</div>
      <h2>
        Cada minuto en tierra <em>cuenta.</em>
      </h2>
      <p>
        ¿Qué falta para revisar una orden? Identifique el documento, vea quién
        lo entrega y simule su recepción.
      </p>
      <Info title="Alcance administrativo">
        El taller conserva el control de las decisiones técnicas, las
        autorizaciones y la certificación. Aquí solo seguimos documentos.
      </Info>
      <Reference href="https://avitrader.com/2026/05/07/rionegro-mro-implements-amos-solution/">
        En Colombia, Rionegro MRO implementó AMOS para coordinar tareas de
        taller, compras y almacén.
      </Reference>
    </Chapter>
  );
}
