import { Row } from "../../../../shared/ui/molecules/Row";
import { Tracking } from "../molecules/Tracking";
import { quote, limits } from "../../domain/quote";
import { useStore } from "zustand";
export function Cargo({ store }) {
  const {
    dest,
    values,
    guide,
    setDest,
    setField,
    generate,
    mode,
    setMode,
    restart,
  } = useStore(store);
  const estimate = quote(dest, values);
  function field(label, i) {
    return (
      <label key={i}>
        {label}
        <input
          type="number"
          required
          min="1"
          max={limits[i]}
          value={values[i]}
          onChange={(e) => setField(i, e.target.value)}
        />
      </label>
    );
  }
  return (
    <div className="panel">
      <small>Simulación · Tarifas y tiempos ilustrativos</small>
      <div id="cargo">
        {!guide ? (
          <>
            <h3>Cotizar carga</h3>
            <form
              id="quote"
              onSubmit={(e) => {
                e.preventDefault();
                generate();
              }}
            >
              <label>
                Origen
                <select>
                  <option>Santa Cruz · Viru Viru</option>
                </select>
              </label>
              <label>
                Destino
                <select
                  id="dest"
                  value={dest}
                  onChange={(e) => setDest(e.target.value)}
                >
                  <option>La Paz</option>
                  <option>Cochabamba</option>
                </select>
              </label>
              {field("Peso (kg)", 0)}
              <div className="fields">
                {["Largo", "Ancho", "Alto"].map((v, i) =>
                  field(v + " (cm)", i + 1),
                )}
              </div>
              <div id="estimate" aria-live="polite">
                {estimate ? (
                  <>
                    <br />
                    <small>
                      Se cobra el mayor peso entre el real y el volumétrico (
                      {estimate.volume} kg, cm³ ÷ 6.000).
                    </small>
                    <Row label="Recojo + entrega">Bs 40 + 55</Row>
                    <Row label={"Flete · Bs " + estimate.rate + "/kg"}>
                      Bs {estimate.price}
                    </Row>
                    <Row label="Total estimado">Bs {estimate.total}</Row>
                  </>
                ) : (
                  "Revise el peso y las dimensiones."
                )}
              </div>
              <button className="btn" id="generate">
                Generar guía de prueba →
              </button>
            </form>
          </>
        ) : (
          <Tracking
            guide={guide}
            dest={dest}
            mode={mode}
            setMode={setMode}
            restart={restart}
          />
        )}
      </div>
    </div>
  );
}
