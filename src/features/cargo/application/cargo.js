import { createStore } from "zustand/vanilla";
import { quote } from "../domain/quote.js";

// nextGuide is the outbound port for issuing a simulated waybill.
export function createCargoStore({ nextGuide }) {
  return createStore((set, get) => ({
    dest: "La Paz",
    values: [45, 80, 60, 50],
    mode: 0,
    guide: null,
    setDest: (dest) => set({ dest }),
    setField: (index, value) =>
      set(({ values }) => ({ values: values.with(index, value) })),
    setMode: (mode) => set({ mode }),
    generate() {
      const { dest, values, guide } = get();
      if (guide === null && quote(dest, values)) set({ guide: nextGuide() });
    },
    restart: () => set({ guide: null, mode: 0 }),
  }));
}
