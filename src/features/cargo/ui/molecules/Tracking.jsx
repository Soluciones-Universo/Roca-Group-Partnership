import { Row } from "../../../../shared/ui/molecules/Row";
import { Tabs } from "../../../../shared/ui/molecules/Tabs";
import { track, scenarios } from "../../domain/tracking";
export function Tracking({ guide, dest, mode, setMode, restart }) {
  const scenario = scenarios[mode];
  return (
    <>
      <h3>Guía VVI-{guide}</h3>Santa Cruz → {dest}
      <Tabs
        id="cases"
        labels={scenarios.map((s) => s.label)}
        value={mode}
        onChange={setMode}
      />
      <div id="events" aria-live="polite">
        {track(scenario).map(({ step, owner, status }) => (
          <Row
            key={step}
            label={
              <>
                {step}
                <br />
                <small>{owner}</small>
              </>
            }
          >
            {status}
          </Row>
        ))}
        {scenario.message}
      </div>
      <button className="btn" onClick={restart}>
        Nueva cotización
      </button>
    </>
  );
}
