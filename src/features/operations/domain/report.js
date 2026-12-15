import { orders } from "./orders.js";

// Independent end-of-day example. Interactive receipts do not alter this report.
export const pending = [
  { name: "Carga", items: ["Agente de carga · Solicitar factura"] },
  {
    name: "Mantenimiento",
    items: orders.map(({ code, team, document }) =>
      [code, team, document].join(" · "),
    ),
  },
  {
    name: "Agroenergía",
    items: ["Recepción · Solicitar certificado de origen"],
  },
];
export const count = pending.reduce((sum, area) => sum + area.items.length, 0);
