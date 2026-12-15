import { useStore } from "zustand";
import { Hero } from "./features/journey/ui/organisms/Hero";
import { History } from "./features/journey/ui/organisms/History";
import { Team } from "./features/journey/ui/organisms/Team";
import { JourneyControls } from "./features/journey/ui/organisms/JourneyControls";
import { Alliance } from "./features/operations/ui/organisms/Alliance";
import { Maintenance } from "./features/operations/ui/organisms/Maintenance";
import { Intelligence } from "./features/operations/ui/organisms/Intelligence";
import { Network } from "./features/flight/ui/organisms/Network";
import { Aircraft } from "./features/flight/ui/organisms/Aircraft";
import { CargoChapter } from "./features/cargo/ui/organisms/CargoChapter";
import { Agroenergy } from "./features/agroenergy/ui/organisms/Agroenergy";
import { journeyStore } from "./features/journey/application/journey";
import { useNavigation } from "./features/journey/adapters/useNavigation";
export function App({ cargoStore }) {
  const reduced = useNavigation();
  const exploring = useStore(journeyStore, (s) => s.exploring);
  const team = useStore(journeyStore, (s) => s.team);
  const { openTeam, openExplorer } = journeyStore.getState();
  return (
    <>
      <Aircraft reduced={reduced} />
      <main>
        <Hero openExplorer={openExplorer} openTeam={openTeam} />
        <History />
        <Alliance active={exploring} onChange={openExplorer} />
        <Network reduced={reduced} />
        <CargoChapter store={cargoStore} />
        <Maintenance />
        <Agroenergy />
        <Intelligence />
        <Team active={team} onChange={openTeam} />
      </main>
      <footer>
        Soluciones Informáticas Universo · Ingeniería de software &nbsp; /
        &nbsp; Santa Cruz, Bolivia
        <div className="final-flight" aria-hidden="true" />
      </footer>
      <JourneyControls />
    </>
  );
}
