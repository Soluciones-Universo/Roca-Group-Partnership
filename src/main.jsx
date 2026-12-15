import { createCargoStore } from "./features/cargo/application/cargo";
import { nextGuide } from "./features/cargo/adapters/demoGuide";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { journeyStore } from "./features/journey/application/journey";
if (location.hash === "#explorar") journeyStore.getState().openExplorer(true);
const cargoStore = createCargoStore({ nextGuide });
createRoot(document.getElementById("root")).render(
  <App cargoStore={cargoStore} />,
);
