import { useState, useEffect } from "react";
const date = (s) => new Date(s + ":00-04:00");
const fmt = (s) =>
  date(s).toLocaleString("es-BO", {
    timeZone: "America/La_Paz",
    dateStyle: "long",
    timeStyle: "short",
  });
const stamp = (t) =>
  new Date(t).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
function Receipt({ confirmed, time }) {
  const start = +date(time);
  const dates = stamp(start) + "/" + stamp(start + 1800000);
  return (
    <div role="status">
      <h3>{confirmed ? "Reunión confirmada" : "Solicitud recibida"}</h3>
      {!confirmed && "Horario propuesto pendiente de confirmación · "}
      {fmt(time)} · Bolivia (UTC−4)
      <hr />
      Revisaremos la demo, la ruta, el responsable y la próxima decisión.
      {confirmed && (
        <>
          <br />
          <a
            target="_blank"
            rel="noopener"
            href={
              "https://calendar.google.com/calendar/render?action=TEMPLATE&text=Piloto+Cruzair&dates=" +
              dates
            }
          >
            Añadir a Google Calendar ↗
          </a>
        </>
      )}
    </div>
  );
}
export default function Booking() {
  const [slots, setSlots] = useState(null),
    [slot, setSlot] = useState("");
  const [loadingError, setLoadingError] = useState(false),
    [status, setStatus] = useState("");
  const [sending, setSending] = useState(false),
    [receipt, setReceipt] = useState(null);
  async function load(signal) {
    setLoadingError(false);
    setSlots(null);
    try {
      const response = await fetch("/api/slots", { signal });
      if (!response.ok) throw Error();
      const list = await response.json();
      setSlots(list);
      setSlot(list[0] || "other");
    } catch {
      if (!signal?.aborted) setLoadingError(true);
    }
  }
  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, []);
  async function book(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setStatus("Guardando…");
    try {
      const r = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (r.status === 409) {
        setStatus("Ese horario ya no está disponible. Elija otro.");
        await load();
        return;
      }
      if (!r.ok) throw Error();
      const { confirmed } = await r.json();
      setReceipt({ confirmed, time: confirmed ? data.slot : data.preferred });
    } catch {
      setStatus("No se pudo guardar. Revise los datos y vuelva a intentar.");
    } finally {
      setSending(false);
    }
  }
  const request = slot === "other";
  return (
    <div className="panel" id="booking">
      {receipt ? (
        <Receipt {...receipt} />
      ) : (
        <>
          <h3>Agendar una conversación</h3>
          <small>Videollamada · Hora de Bolivia (UTC−4)</small>
          <form id="meeting" onSubmit={book}>
            <label>
              Horario
              <select
                required
                name="slot"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                disabled={!slots || sending}
              >
                {!slots ? (
                  <option value="">
                    {loadingError ? "Sin conexión" : "Consultando…"}
                  </option>
                ) : (
                  <>
                    {slots.map((s) => (
                      <option key={s} value={s}>
                        {fmt(s)}
                      </option>
                    ))}
                    <option value="other">
                      {slots.length
                        ? "Solicitar otro horario"
                        : "Sin cupos · Proponer horario"}
                    </option>
                  </>
                )}
              </select>
            </label>
            {request && (
              <label id="alternative">
                Horario propuesto
                <input
                  name="preferred"
                  type="datetime-local"
                  required
                  min={new Date(Date.now() - 14400000 + 60000)
                    .toISOString()
                    .slice(0, 16)}
                />
              </label>
            )}
            <label>
              Nombre
              <input
                name="name"
                autoComplete="name"
                required
                maxLength="90"
                pattern={String.raw`.*\S.*`}
              />
            </label>
            <label>
              Correo de trabajo
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                maxLength="180"
              />
            </label>
            <label>
              Pregunta opcional
              <input name="question" maxLength="400" />
            </label>
            <button className="btn" disabled={!slots || sending}>
              {request ? "Solicitar horario ↗" : "Agendar 30 minutos ↗"}
            </button>
          </form>
          <div role="status" id="status">
            {loadingError ? (
              <>
                No se pudo consultar la agenda.{" "}
                <button onClick={() => load()}>Reintentar</button>
              </>
            ) : (
              status
            )}
          </div>
        </>
      )}
    </div>
  );
}
