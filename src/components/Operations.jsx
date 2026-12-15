import { useState } from "react";
import {
  Package,
  Wrench,
  Sprout,
  ChartNoAxesCombined,
  ArrowDownRight,
  Download,
} from "lucide-react";
import Chapter from "./Chapter";
import { Tabs } from "./Demos";

const areas = [
  {
    id: "logistica",
    icon: Package,
    name: "Carga",
    task: "Detectar una factura faltante",
    owner: "Agente de carga",
    metric: "Minutos entre la recepción de la guía y el aviso al responsable.",
  },
  {
    id: "mantenimiento",
    icon: Wrench,
    name: "Mantenimiento",
    task: "Preparar el expediente de una orden",
    owner: "Planificación del taller",
    metric:
      "Horas entre la apertura de la orden y la recepción del último documento.",
  },
  {
    id: "agroenergia",
    icon: Sprout,
    name: "Agroenergía",
    task: "Reconstruir el origen de un lote",
    owner: "Recepción en planta",
    metric:
      "Minutos para reunir la guía y el certificado de origen de un lote.",
  },
  {
    id: "inteligencia",
    icon: ChartNoAxesCombined,
    name: "Dirección",
    task: "Consolidar los pendientes del día",
    owner: "Control de gestión",
    metric:
      "Minutos para conciliar los reportes de tres áreas y asignar responsables.",
  },
  {
    id: "neosur",
    name: "Conexiones",
    task: "Comparar dos horarios de conexión",
    owner: "Planificación de red",
    metric: "Minutos para comparar tiempos y costos de dos alternativas.",
  },
];

export function Explorer() {
  return (
    <div className="panel explorer">
      <small>Recorrido interactivo</small>
      <h3>¿Por dónde empezamos?</h3>
      <p>Elija una operación y vea qué información llega a dirección.</p>
      {areas.slice(0, 4).map(({ id, name, icon: Icon }) => (
        <a key={id} href={"#" + id}>
          <Icon aria-hidden="true" />
          {name}
          <ArrowDownRight aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function Reference({ href, children }) {
  return (
    <details className="reference">
      <summary>Referencia del mercado</summary>
      {children}{" "}
      <a href={href} target="_blank" rel="noreferrer">
        Fuente ↗
      </a>
      <small>Ejemplo independiente, sin vínculo comercial con Universo.</small>
    </details>
  );
}

const orders = [
  {
    code: "OT-041",
    title: "Ingreso al taller",
    document: "Solicitud firmada",
    team: "Administración",
    time: "08:20",
  },
  {
    code: "OT-042",
    title: "Recepción de materiales",
    document: "Comprobante de entrega",
    team: "Almacén",
    time: "09:40",
  },
];
export function Maintenance({ received, setReceived, onPilot }) {
  const [index, select] = useState(0);
  const order = orders[index];
  const ready = received[index];
  return (
    <Chapter
      id="mantenimiento"
      demo={
        <div className="panel work">
          <small>Simulación · Control documental</small>
          <h3>Órdenes de trabajo</h3>
          <Tabs
            id="orders"
            labels={orders.map((o) => o.code)}
            value={index}
            onChange={select}
          />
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
          <button
            id="receive"
            className="btn"
            onClick={() =>
              setReceived(received.map((v, i) => (i === index ? !v : v)))
            }
          >
            {ready ? "Deshacer recepción" : "Simular recepción del documento"}
          </button>
          <a href="#inteligencia">Ver pendientes en dirección ↗</a>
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
      <details>
        <summary>Alcance administrativo</summary>El taller conserva el control
        de las decisiones técnicas, las autorizaciones y la certificación. Aquí
        solo seguimos documentos.
      </details>
      <Reference href="https://avitrader.com/2026/05/07/rionegro-mro-implements-amos-solution/">
        En Colombia, Rionegro MRO implementó AMOS para coordinar tareas de
        taller, compras y almacén.
      </Reference>
      <a href="#reunion" className="link" onClick={onPilot}>
        Evaluar el flujo documental ↗
      </a>
    </Chapter>
  );
}

export function Intelligence({ received, mode, batch, onPilot }) {
  const [active, select] = useState(1);
  const pending = [
    mode === 0
      ? []
      : [
          mode === 1
            ? "Aerolínea · Confirmar nueva salida"
            : "Agente de carga · Solicitar factura",
        ],
    orders.flatMap((o, i) =>
      received[i] ? [] : [o.code + " · " + o.team + " · " + o.document],
    ),
    batch === 0
      ? []
      : [
          batch === 1
            ? "Recepción · Solicitar certificado de origen"
            : "Plataforma · Conciliar diferencia de 20 L",
        ],
  ];
  const count = pending.flat().length;
  return (
    <Chapter
      id="inteligencia"
      demo={
        <div className="panel board">
          <small>Simulación · Tres áreas</small>
          <h3>Prioridades del día</h3>
          <div className="score" aria-live="polite">
            <b>{count}</b> {count === 1 ? "pendiente" : "pendientes"}
          </div>
          <div id="breakdown">
            {pending.map((items, i) => (
              <button
                key={areas[i].id}
                aria-pressed={i === active}
                onClick={() => select(i)}
              >
                <span>{areas[i].name}</span>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: items.length * 50 + "%" }} />
                </span>
                <b>{items.length}</b>
              </button>
            ))}
          </div>
          <div id="priority" aria-live="polite">
            {pending[active].length ? (
              pending[active].map((t) => <p key={t}>{t}</p>)
            ) : (
              <p>Sin pendientes en este escenario.</p>
            )}
            <a href={"#" + areas[active].id}>
              Abrir simulación de {areas[active].name.toLowerCase()} ↗
            </a>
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
        y sus responsables. El tablero cambia con sus decisiones en las tres
        simulaciones.
      </p>
      <details>
        <summary>Cómo se calcula</summary>Contamos las incidencias del envío,
        las órdenes sin documento y las diferencias del lote o inventario
        seleccionado. Al inicio se asumen un envío normal y el primer lote.
      </details>
      <a href="#reunion" className="link" onClick={onPilot}>
        Evaluar un reporte conjunto ↗
      </a>
    </Chapter>
  );
}

export function Pilot({ selected, onSelect }) {
  const area = areas.find((a) => a.id === selected);
  const next =
    "En una reunión de 30 minutos, elegir un caso real, acordar con el equipo cómo medirlo hoy y definir la meta del piloto.";
  const text = [
    "Universo · Propuesta de piloto remunerado",
    area.name,
    area.task,
    "Responsable sugerido",
    area.owner,
    "Indicador",
    area.metric,
    "Próximo paso",
    next,
  ].join("\n\n");
  return (
    <Chapter
      id="reunion"
      demo={
        <div className="panel pilot">
          <small>Propuesta de trabajo</small>
          <h3>Una primera iniciativa</h3>
          <label>
            Área del piloto
            <select value={selected} onChange={(e) => onSelect(e.target.value)}>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <div aria-live="polite" id="plan">
            <h3>{area.task}</h3>
            <p>
              <strong>Responsable sugerido</strong>
              <br />
              {area.owner}
            </p>
            <p>
              <strong>Indicador</strong>
              <br />
              {area.metric}
            </p>
          </div>
          <a
            className="btn"
            download={"universo-" + selected + ".txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
          >
            <Download size={18} />
            Descargar propuesta
          </a>
          <small>La descarga es local. No se envían datos.</small>
        </div>
      }
    >
      <div className="tag">07 / Próximo paso</div>
      <h2>
        Empecemos por <em>una prioridad.</em>
      </h2>
      <p>
        Elija un proceso para una primera etapa remunerada de diagnóstico o un
        piloto acotado.
      </p>
      <p>{next}</p>
    </Chapter>
  );
}
