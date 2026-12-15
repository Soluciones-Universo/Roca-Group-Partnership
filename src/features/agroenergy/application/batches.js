import { createStore } from "zustand/vanilla";
import { batches } from "../domain/batches.js";
export const batchStore = createStore((set) => ({
  index: 0,
  season: batches[0].season,
  setBatch: (index) => set({ index, season: batches[index]?.season ?? 0 }),
  setSeason: (season) => set({ season }),
}));
