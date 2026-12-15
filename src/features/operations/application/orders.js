import { createStore } from "zustand/vanilla";
import { orders } from "../domain/orders.js";
export const codes = orders.map((order) => order.code);
export const ordersStore = createStore((set) => ({
  index: 0,
  received: {},
  select: (index) => set({ index }),
  toggleReceipt: () =>
    set(({ index, received }) => {
      const code = codes[index];
      return { received: { ...received, [code]: !received[code] } };
    }),
}));
