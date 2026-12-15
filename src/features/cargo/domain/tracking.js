const events = [
  ["Recojo", "Transportista", "08:30"],
  ["Recepción en Viru Viru", "Almacén", "09:10"],
  ["Salida", "Aerolínea", "12:00"],
  ["Revisión documental", "Agente de carga", "14:20"],
  ["Entrega", "Distribuidor", "16:15"],
];
export const scenarios = [
  { label: "Normal", message: "Entrega completada." },
  {
    label: "Demora",
    stop: 2,
    status: "Demora · 12:05",
    message: "La aerolínea debe informar la nueva hora de salida.",
  },
  {
    label: "Sin documento",
    stop: 3,
    status: "Falta factura · 14:20",
    message: "El agente debe solicitar la factura al remitente.",
  },
];
export function track({ stop = events.length, status }) {
  return events.map(([step, owner, time], i) => ({
    step,
    owner,
    status: i > stop ? "Pendiente de confirmación" : i === stop ? status : time,
  }));
}
