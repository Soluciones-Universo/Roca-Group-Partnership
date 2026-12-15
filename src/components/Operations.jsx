import { useState, useRef, useLayoutEffect } from "react";
import {
  Package,
  Wrench,
  Sprout,
  ChartNoAxesCombined,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import Chapter, { Info } from "./Chapter";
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
];

export function Explorer() {
  const [selected, select] = useState(null);
  const area = areas[selected];
  const back = useRef(null),
    trigger = useRef(null);
  useLayoutEffect(() => {
    (area ? back : trigger).current?.focus({ preventScroll: true });
  }, [area]);
  return (
    <div className="panel explorer">
      <small>Recorrido interactivo</small>
      <h3>¿Por dónde empezamos?</h3>
      <div
        className="slides"
        data-open={!!area}
        onKeyDown={(e) => {
          if (e.key === "Escape") select(null);
        }}
      >
        <div inert={!!area}>
          <p>Elija un área para ver qué medir y quién puede hacerlo.</p>
          {areas.map(({ name, icon: Icon }, i) => (
            <button
              key={name}
              onClick={(e) => {
                trigger.current = e.currentTarget;
                select(i);
              }}
            >
              <Icon />
              {name}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div inert={!area} aria-live="polite">
          {area && (
            <>
              <button ref={back} onClick={() => select(null)}>
                <ArrowLeft />
                Todas las áreas
              </button>
              <h3>{area.name}</h3>
              <strong>{area.task}</strong>
              <p>{area.owner}</p>
              <small>Indicador</small>
              <p>{area.metric}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function Reference({ href, children }) {
  return (
    <Info className="reference" title="Referencia del mercado">
      {children}{" "}
      <a href={href} target="_blank" rel="noreferrer">
        Fuente ↗
      </a>
      <small>Ejemplo independiente, sin vínculo comercial con Universo.</small>
    </Info>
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
export function Maintenance() {
  const [received, setReceived] = useState([false, false]);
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

export function Intelligence() {
  const [active, select] = useState(1);
  const pending = [
    ["Agente de carga · Solicitar factura"],
    orders.map((o) => o.code + " · " + o.team + " · " + o.document),
    ["Recepción · Solicitar certificado de origen"],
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

function Portrait({ name }) {
  const path = "equipo/" + name.toLowerCase() + ".webp";
  return (
    <div>
      {!__TEAM_FILES__.includes(path) ? (
        <span className="silhouette" />
      ) : (
        <img loading="lazy" alt="" src={"/" + path} />
      )}
      {name}
    </div>
  );
}
export function Team({ active, onChange }) {
  return (
    <Chapter
      id="reunion"
      closing={<Summary />}
      active={active}
      onChange={onChange}
      demo={
        <div className="panel team">
          <small>Universo · Equipo de proyecto</small>
          <div className="portraits">
            <div aria-hidden="true" className="shadows">
              {Array.from({ length: 9 }, (_, i) => (
                <span className="silhouette" key={i} />
              ))}
            </div>
            {["Alejandro", "Carlos", "Fernando"].map((name) => (
              <Portrait key={name} name={name} />
            ))}
          </div>
          <h3>De tres a doce personas</h3>
          <p>
            Los tres lideramos el trabajo y podemos formar un equipo de hasta 12
            personas según las necesidades del proyecto.
          </p>
        </div>
      }
    >
      <div className="tag">07 / Próximo paso</div>
      <h2>
        Amamos <em>la aviación.</em>
      </h2>
      <dl className="pillars">
        <dt>Software de calidad</dt>
        <dd>
          Probamos cada cambio con casos reales antes de ponerlo en operación.
        </dd>
        <dt>Experiencia</dt>
        <dd>
          Integramos el software nuevo con los sistemas que el equipo ya conoce.
        </dd>
        <dt>Cercanía con el producto</dt>
        <dd>
          Trabajamos junto a quienes usan el producto y lo ajustamos con ellos.
        </dd>
      </dl>
      <p>
        En una reunión de 30 minutos podemos elegir un proceso y acordar cómo
        medir el resultado de un primer piloto.
      </p>
    </Chapter>
  );
}

function Summary() {
  const label = "Descargar sumario en PDF";
  return __TEAM_FILES__.includes("sumario.pdf") ? (
    <a className="btn summary-download" href="/sumario.pdf" download>
      {label}
    </a>
  ) : (
    <button disabled className="btn summary-download">
      {label} · Próximamente
    </button>
  );
}
