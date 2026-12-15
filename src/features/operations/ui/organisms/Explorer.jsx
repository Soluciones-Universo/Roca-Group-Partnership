import { useState, useLayoutEffect, useRef } from "react";
import {
  Package,
  Wrench,
  Sprout,
  ChartNoAxesCombined,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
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
