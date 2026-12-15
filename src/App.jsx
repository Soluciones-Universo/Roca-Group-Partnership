import Lenis from "lenis";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import { ArrowUpRight, Play, Menu, ArrowDown } from "lucide-react";
import { Passenger, Cargo, Batches, Network, track } from "./components/Demos";
import Booking from "./components/Booking";
import Aircraft from "./components/Aircraft";

function Hero() {
  const [sound, setSound] = useState(false);
  const [open, setOpen] = useState(false);
  const audio = useRef(null);
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", escape);
    return () => {
      audio.current?.close();
      window.removeEventListener("keydown", escape);
    };
  }, []);
  async function toggleSound() {
    let ctx = audio.current;
    if (!ctx) {
      ctx = new AudioContext();
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 6, ctx.sampleRate);
      let last = 0;
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++)
        data[i] = last = (last + 0.013 * (Math.random() - 0.5)) / 1.015;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
      for (const f of [110, 164.81, 220.25, 329.4]) {
        const o = ctx.createOscillator(),
          g = ctx.createGain();
        o.frequency.value = f;
        g.gain.value = 0.012;
        o.connect(g).connect(ctx.destination);
        o.start();
      }
    } else if (ctx.state === "running") await ctx.suspend();
    else await ctx.resume();

    audio.current = ctx;
    setSound(ctx.state === "running");
  }
  return (
    <section id="inicio">
      <header>
        <a className="logo" href="#inicio">
          <svg
            width="47"
            height="38"
            viewBox="0 0 50 40"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0 32 30 3h13L14 32zM20 32l12-12 8 12z" />
            <path fill="#c0bbae" d="m35 17 8-8 7 23z" />
          </svg>
          Altura
        </a>
        <nav
          id="nav"
          className={open ? "open" : ""}
          onClick={() => setOpen(false)}
        >
          <a href="#cruzair">Cruzair</a>
          <a href="#neosur">Neosur</a>
          <a href="#logistica">Logística</a>
          <a href="#agroenergia">Agroenergía</a>
        </nav>
        <a href="#reunion" className="outline">
          Agendar reunión <ArrowUpRight />
        </a>
        <button
          id="menu"
          aria-label="Menú"
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>
      </header>
      <div className="hero">
        <h1>
          De Bolivia <span>al mundo.</span>
        </h1>
        <p>
          Todo empieza con una ruta. <span>De Santa Cruz a La Paz.</span>
        </p>
        <div className="actions">
          <a className="btn" href="#reunion">
            Agendar 30 minutos <ArrowUpRight />
          </a>
          <a className="play" href="#cruzair">
            <span>
              <Play size={12} fill="currentColor" />
            </span>
            Explorar la demo
          </a>
        </div>
      </div>
      <a className="scroll" href="#historia">
        <ArrowDown /> Deslizar para explorar
      </a>
      <button
        id="audio"
        aria-pressed={sound}
        onClick={toggleSound}
        aria-label="Sonido ambiente"
      >
        <span className="wave">▏▎▍▎▏</span> Sonido {sound ? "on" : "off"}
      </button>
    </section>
  );
}
function App() {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (reduced) return;
    const scroll = new Lenis({
      autoRaf: true,
      lerp: 0.105,

      stopInertiaOnNavigate: true,
    });
    // An anchor must not also trigger a native jump during the dolly.
    function navigate(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      scroll.scrollTo(target, {
        onComplete() {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        },
      });
    }
    document.addEventListener("click", navigate);
    return () => {
      document.removeEventListener("click", navigate);
      scroll.destroy();
    };
  }, [reduced]);
  return (
    <>
      <Aircraft reduced={reduced} />
      <main
        onClick={(event) => {
          if (event.target.closest('a[href="#reunion"]'))
            track("booking_click");
        }}
      >
        <Hero />
        <section id="historia">
          <div className="tag">Santa Cruz · Bolivia</div>
          <h2>
            El primer vuelo empieza <em>en tierra.</em>
          </h2>
          <div className="story">
            <article>
              <h3>AeroSur</h3>Durante años, sus vuelos unieron ciudades
              bolivianas con destinos internacionales.
            </article>
            <article>
              <h3>Cruzair</h3>Hoy,{" "}
              <a href="https://flycruzair.com/origen">ORIGEN ↗</a> invita a
              2.027 personas a convertirse en pasajeros fundadores.
            </article>
            <article>
              <h3>Neosur</h3>La siguiente escala podría ser Viru Viru, como
              punto de conexión entre ciudades de distintos países.
            </article>
          </div>
          <p className="note">
            Los proyectos y las rutas anunciadas están sujetos a cambios.
          </p>
        </section>
        <section id="cruzair" className="split">
          <div>
            <div className="tag">01 / Cruzair · Aviación nacional</div>
            <h2>
              De ORIGEN <em>al primer pasaje.</em>
            </h2>
            <p>
              Elija un horario, agregue equipaje o un asiento de ventana y vea
              cómo cambia el total.
            </p>
            <details>
              <summary>¿Qué mediremos en el piloto?</summary>Cuántas personas
              completan la compra, cuánto tardan, si identifican el total y en
              qué paso abandonan. Compararemos los resultados con una línea base
              acordada y observaremos qué extras eligen.
            </details>
            <a href="#reunion" className="btn">
              Agendar 30 minutos ↗
            </a>
          </div>
          <Passenger />
        </section>
        <Network reduced={reduced} />
        <section className="split" id="logistica">
          <div>
            <div className="tag">03 / Logística · Carga general B2B</div>
            <h2>
              Una guía para seguir <em>cada envío.</em>
            </h2>
            <p>
              Cotice un envío desde Viru Viru y siga la carga de mano en mano.
              Si falta una factura, vea quién puede resolverlo.
            </p>
            <details>
              <summary>Del ejemplo a la operación</summary>Validaremos un
              corredor de carga general con un operador autorizado. El servicio
              courier tiene otro procedimiento. Mediremos el tiempo de
              cotización, los eventos con hora y responsable y la rapidez para
              detectar incidentes.
            </details>
            <a className="link" href="#reunion">
              Revisar el corredor ↗
            </a>
          </div>
          <Cargo />
        </section>
        <section className="split" id="agroenergia">
          <div>
            <div className="tag">04 / Agroenergía</div>
            <h2>
              ¿Cuánto cuesta entregar <em>una tonelada?</em>
            </h2>
            <p>
              El costo de la biomasa cambia con la distancia y la temporada.
              Compare dos lotes y revise qué documentos respaldan su origen.
            </p>
            <details>
              <summary>Alcance de los datos</summary>Mediremos el origen
              documentado, las diferencias de volumen y el tiempo para
              reconstruir cada historial. La viabilidad industrial, la
              aprobación de combustibles, la elegibilidad CORSIA y las
              reducciones de emisiones requieren verificaciones independientes.
            </details>
            <a className="link" href="#reunion">
              Evaluar la trazabilidad ↗
            </a>
          </div>
          <Batches />
        </section>
        <section className="split" id="reunion">
          <div>
            <div className="tag">Piloto Cruzair · 30 minutos</div>
            <h2>
              Volvamos a <em>la primera ruta.</em>
            </h2>
            <p>
              ¿En qué momento duda un pasajero antes de confirmar? En 30 minutos
              podemos elegir un paso para probar y acordar con los equipos
              comercial y técnico quién evaluará el resultado.
            </p>
            <details>
              <summary>Una ruta, un flujo y dos extras</summary>Entregaremos un
              prototipo navegable con datos ficticios y un informe de pruebas
              móviles. Definiremos muestra, línea base, métricas y criterios de
              avance. Integrar reservas y pagos QR o con tarjeta dependerá del
              proveedor, la conciliación y el acceso autorizado a datos.
            </details>
          </div>
          <Booking />
        </section>
      </main>
      <footer>
        Altura · Ingeniería de software &nbsp; / &nbsp; Santa Cruz, Bolivia{" "}
        <a href="#inicio">Volver arriba ↑</a>
      </footer>
    </>
  );
}
track("page_view");
createRoot(document.getElementById("root")).render(<App />);
