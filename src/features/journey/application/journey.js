import { createStore } from "zustand/vanilla";
export const journeyStore = createStore((set) => ({
  exploring: false,
  team: false,
  activeAudio: null,
  openExplorer: (exploring) => set({ exploring }),
  openTeam: (team) => set({ team }),
  play: (activeAudio) => set({ activeAudio }),
  stop: (name) =>
    set((state) =>
      state.activeAudio === name ? { activeAudio: null } : state,
    ),
}));
