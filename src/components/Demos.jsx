import { useRef, useState, useEffect } from "react";
import { RotateCcw } from "lucide-react";
const post = (url, data) =>
  fetch("/api/" + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    keepalive: true,
  });
export const track = (event) => post("event", { event }).catch(() => {});

function Row({ label, children }) {
  return (
    <div className="row">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}
function Bar({ value }) {
  return (
    <div className="bar">
      <span style={{ width: value + "%" }} />
    </div>
  );
}
function Tabs({ id, labels, value, onChange }) {
  return (
    <div className="tabs" id={id}>
      {labels.map((label, i) => (
        <button
          key={label}
          aria-pressed={value === i}
          onClick={() => onChange(i)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
export function Network({ reduced }) {
  const [market, setMarket] = useState(0);
  const host = useRef(null),
    globe = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        import("../graphics/globe")
          .then(({ init }) => {
            if (cancelled) return;
            globe.current = init(host.current, reduced);
            globe.current.select(Number(host.current.dataset.market));
          })
          .catch(() => setFailed(true));
      },
      { rootMargin: "450px" },
    );
    obs.observe(host.current);
    return () => {
      cancelled = true;
      obs.disconnect();
      globe.current?.dispose();
      globe.current = null;
    };
  }, [reduced]);
  useEffect(() => globe.current?.select(market), [market]);
  return (
    <section id="neosur" className="split">
      <div>
        <div className="tag">02 / Neosur · Aviación internacional</div>
        <h2>
          Una llegada, <em>dos conexiones.</em>
        </h2>
        <p>
          El vuelo llega a Viru Viru a las 09:15. ¿Cuánto tiempo queda para
          conectar con São Paulo o Buenos Aires?
        </p>
        <Tabs
          id="markets"
          labels={["São Paulo", "Buenos Aires"]}
          value={market}
          onChange={setMarket}
        />
        <div id="scenario" aria-live="polite">
          <Row label="Conexión en Viru Viru">
            {market ? "09:15 – 11:15 · 120 min" : "09:15 – 10:30 · 75 min"}
          </Row>
          <Bar value={market ? 100 : 62.5} />
          <Row label="Frecuencia semanal">{market ? 3 : 5} vuelos</Row>
          <Row label="Aeropuerto + asistencia por escala">
            {market ? "USD 980 + 650" : "USD 850 + 500"}
          </Row>
          <Row label="Costo semanal de escalas">
            {market ? "USD 4.890" : "USD 6.750"}
          </Row>
          <small>
            {market
              ? "Menos vuelos reducen el gasto semanal pese al mayor costo por escala."
              : "Una salida más temprana acorta la conexión. La frecuencia eleva el gasto semanal."}{" "}
            Faltan demanda local y en conexión, estacionalidad, cupos y tarifas
            verificadas.
          </small>
        </div>
        <a className="link" href="#reunion">
          Conversar sobre la red ↗
        </a>
      </div>
      <figure>
        <div id="globe" ref={host} data-market={market}>
          {failed ? "VVI ✈ GRU / EZE" : null}
        </div>
        <figcaption>
          VVI · Viru Viru → {market ? "EZE · Buenos Aires" : "GRU · São Paulo"}
          <br />
          Mapa ilustrativo. Los destinos son hipotéticos.
        </figcaption>
      </figure>
    </section>
  );
}

const fares = [
  ["08:10 → 09:15", 435],
  ["16:20 → 17:25", 490],
];
const extras = [
  ["Maleta de 23 kg", 95],
  ["Asiento de ventana", 35],
];
export function Passenger() {
  const [fare, setFare] = useState(0),
    [chosen, setChosen] = useState([]);
  const [step, setStep] = useState(0),
    [error, setError] = useState(false);
  const started = useRef(false);
  const total = chosen.reduce((sum, i) => sum + extras[i][1], fares[fare][1]);
  function start() {
    if (!started.current) {
      started.current = true;
      track("demo_start");
    }
  }
  function reset() {
    setStep(0);
    setError(false);
    setFare(0);
    setChosen([]);
    started.current = false;
  }
  function choice([label, n], i, type) {
    const radio = type === "radio";
    const checked = radio ? fare === i : chosen.includes(i);
    return (
      <label key={label} className="choice">
        <input
          type={type}
          name={type}
          checked={checked}
          onChange={() => {
            start();
            if (radio) setFare(i);
            else
              setChosen(
                checked ? chosen.filter((k) => k !== i) : [...chosen, i],
              );
          }}
        />
        {label}
        <strong>Bs {n}</strong>
      </label>
    );
  }
  return (
    <div className="phone panel">
      <div className="row">
        <b>✈ &nbsp; Cruzair</b>
        <button id="reset" aria-label="Reiniciar demo" onClick={reset}>
          <RotateCcw />
        </button>
      </div>
      <small>Demo con datos ilustrativos</small>
      <div id="ticket" aria-live="polite">
        {step === 0 ? (
          <>
            <h3>Santa Cruz → La Paz</h3>Valeria Rojas · Pasajera fundadora
            <hr />
            Vuelo · Incluye equipaje de mano de 8 kg
            {fares.map((x, i) => choice(x, i, "radio"))}
            <br />
            Servicios opcionales
            {extras.map((x, i) => choice(x, i, "checkbox"))}
            <button
              className="btn"
              id="review"
              onClick={() => {
                start();
                setStep(1);
              }}
            >
              Ver resumen · Bs {total}
            </button>
          </>
        ) : step === 1 ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!e.currentTarget.elements.accept.checked) {
                setError(true);
                e.currentTarget.elements.accept.focus();
                return;
              }
              track("demo_complete");
              setStep(2);
            }}
          >
            <h3>Resumen del viaje</h3>VVI → LPB · {fares[fare][0]}
            <Row label="Tarifa con equipaje de mano">Bs {fares[fare][1]}</Row>
            {chosen.map((i) => (
              <Row key={i} label={extras[i][0]}>
                Bs {extras[i][1]}
              </Row>
            ))}
            <hr />
            <Row label="Total">Bs {total}</Row>
            <button
              type="button"
              id="edit"
              onClick={() => {
                setStep(0);
                setError(false);
              }}
            >
              Modificar selección
            </button>
            <label className="choice">
              <input
                type="checkbox"
                id="accept"
                name="accept"
                onChange={() => setError(false)}
              />
              Revisé el total de la simulación
            </label>
            <div id="error" role="alert">
              {error && "Revise el total y marque la casilla para continuar."}
            </div>
            <button className="btn" id="confirm">
              Confirmar simulación
            </button>
          </form>
        ) : (
          <>
            <hr />
            <h3>Simulación completa</h3>
            <Row label="Total ilustrativo">Bs {total}</Row>No se realizó ningún
            cobro ni reserva.
            <a className="btn" href="#reunion">
              Agendar 30 minutos ↗
            </a>
            <button id="again" onClick={reset}>
              Volver a empezar
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Cargo() {
  const [guide, setGuide] = useState(null),
    [mode, setMode] = useState(0);
  const [dest, setDest] = useState("La Paz"),
    [values, setValues] = useState([45, 80, 60, 50]);
  const volume = Math.ceil(values.slice(1).reduce((v, x) => v * x, 1) / 6000);
  const rate = dest === "La Paz" ? 7 : 5;
  const price = Math.max(volume, values[0]) * rate;
  const valid = values.every(
    (v, i) => Number.isInteger(+v) && v >= 1 && v <= (i ? 300 : 5000),
  );
  function field(label, i) {
    return (
      <label key={i}>
        {label}
        <input
          type="number"
          required
          min="1"
          max={i ? 300 : 5000}
          value={values[i]}
          onChange={(e) =>
            setValues(values.map((v, j) => (i === j ? e.target.value : v)))
          }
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
                setGuide(Math.floor(10000 + Math.random() * 90000));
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
                {valid ? (
                  <>
                    <br />
                    <small>
                      Se cobra el mayor peso entre el real y el volumétrico (
                      {volume} kg, cm³ ÷ 6.000).
                    </small>
                    <Row label="Recojo + entrega">Bs 40 + 55</Row>
                    <Row label={"Flete · Bs " + rate + "/kg"}>Bs {price}</Row>
                    <Row label="Total estimado">Bs {95 + price}</Row>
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
          <>
            <h3>Guía VVI-{guide}</h3>Santa Cruz → {dest}
            <Tabs
              id="cases"
              labels={["Normal", "Demora", "Sin documento"]}
              value={mode}
              onChange={setMode}
            />
            <div id="events" aria-live="polite">
              {[
                "Recojo",
                "Recepción en Viru Viru",
                "Salida",
                "Revisión documental",
                "Entrega",
              ].map((step, j) => (
                <Row
                  key={step}
                  label={
                    <>
                      {step}
                      <br />
                      <small>
                        {
                          [
                            "Transportista",
                            "Almacén",
                            "Aerolínea",
                            "Agente de carga",
                            "Distribuidor",
                          ][j]
                        }
                      </small>
                    </>
                  }
                >
                  {j > [4, 2, 3][mode]
                    ? "Pendiente de confirmación"
                    : j === 2 && mode === 1
                      ? "Demora · 12:05"
                      : j === 3 && mode === 2
                        ? "Falta factura · 14:20"
                        : ["08:30", "09:10", "12:00", "14:20", "16:15"][j]}
                </Row>
              ))}
              {
                [
                  "Entrega completada.",
                  "La aerolínea debe informar la nueva hora de salida.",
                  "El agente debe solicitar la factura al remitente.",
                ][mode]
              }
            </div>
            <button
              className="btn"
              onClick={() => {
                setGuide(null);
                setMode(0);
              }}
            >
              Nueva cotización
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export function Batches() {
  const [i, setBatch] = useState(0),
    [season, setSeason] = useState(10);
  const volume = i ? 18 : 25,
    freight = i ? 1440 : 1000;
  const cost = 350 + freight / volume + season;
  return (
    <div className="panel">
      <small>Datos y supuestos ilustrativos</small>
      <Tabs
        id="batches"
        labels={["Lote 01", "Lote 02", "Combustible"]}
        value={i}
        onChange={(v) => {
          setBatch(v);
          setSeason(v ? 60 : 10);
        }}
      />
      <div id="batch" aria-live="polite">
        {i === 2 ? (
          <>
            <h3>Inventario en plataforma</h3>Ejemplo futuro por validar con el
            operador.
            <Row label="Saldo inicial">12.000 L</Row>
            <Row label="Entregas registradas">3.500 L</Row>
            <Bar value={71} />
            <Row label="Saldo esperado">8.500 L</Row>
            <Row label="Medición final">8.480 L</Row>Revisar diferencia de 20 L
            con el comprobante de entrega.
          </>
        ) : (
          <>
            <h3>{i ? "Cooperativa Sur" : "Finca Norte"}</h3>
            {i
              ? "Cotoca · Evidencia pendiente"
              : "Montero · Origen documentado"}
            <Row label="Volumen esperado / recibido">
              {i ? "20 / 18 t" : "25 / 25 t"}
            </Row>
            <Row label="Humedad estimada">{i ? "22 %" : "16 %"}</Row>
            <Row label="Transporte">Bs {freight}</Row>
            <label>
              Recargo de temporada · Bs/t{" "}
              <input
                id="season"
                type="range"
                min="0"
                max="100"
                step="5"
                value={season}
                onChange={(e) => setSeason(+e.target.value)}
              />
            </label>
            <Row label="Costo en planta">Bs {cost}/t</Row>
            <Bar value={cost / 5.3} />
            Base 350 + flete {freight / volume} + temporada {season} Bs/t
            <hr />
            {i
              ? "10 dic · Recojo → 11 dic · Recepción. Falta certificado de origen."
              : "8 dic · Recojo → 9 dic · Recepción y verificación de guía y certificado de origen."}
          </>
        )}
      </div>
    </div>
  );
}
