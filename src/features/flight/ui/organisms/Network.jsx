import { useState, useRef, useEffect } from "react";
import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Tabs } from "../../../../shared/ui/molecules/Tabs";
import { Bar } from "../../../../shared/ui/atoms/Bar";
import { Row } from "../../../../shared/ui/molecules/Row";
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
        import("../../adapters/globe")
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
    <Chapter
      id="neosur"
      demoLabel="Mapa de rutas"
      demo={
        <figure>
          <div id="globe" ref={host} data-market={market}>
            {failed ? "VVI ✈ GRU / EZE / MIA / MAD" : null}
          </div>
          <figcaption>
            VVI · Viru Viru →{" "}
            {market ? "EZE · Buenos Aires" : "GRU · São Paulo"}
            <br />
            El mapa también muestra rutas hipotéticas a Miami (MIA) y Madrid
            (MAD).
          </figcaption>
        </figure>
      }
    >
      <div className="tag">02 / Neosur · Aviación internacional</div>
      <h2>
        Cada conexión <em>cuenta.</em>
      </h2>
      <p>
        En esta simulación, el vuelo llega a Viru Viru a las 09:15. ¿Cuánto
        tiempo queda para conectar con São Paulo o Buenos Aires?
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
    </Chapter>
  );
}
