import Lenis from "lenis";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Play,
  Pause,
  Menu,
  X,
  ArrowDown,
  ArrowUp,
} from "lucide-react";
import { Cargo, Batches, Network } from "./components/Demos";
import {
  Explorer,
  Reference,
  Maintenance,
  Intelligence,
  Team,
} from "./components/Operations";
import Chapter, { Info } from "./components/Chapter";
import Aircraft from "./components/Aircraft";

function StoryAudio({ name, src, active, setActive }) {
  const audio = useRef(null);
  const playing = active === name;
  useEffect(() => {
    if (!playing) audio.current?.pause();
  }, [playing]);
  async function toggle() {
    if (playing) {
      audio.current.pause();
    } else {
      try {
        await audio.current.play();
      } catch {
        setActive(null);
      }
    }
  }
  return (
    <>
      <button
        className={`story-play story-play--${name.toLowerCase()}`}
        type="button"
        aria-label={`${playing ? "Pausar" : "Reproducir"} audio de ${name}`}
        onClick={toggle}
      >
        {playing ? (
          <Pause size={14} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" />
        )}
      </button>
      <audio
        ref={audio}
        src={src}
        preload="none"
        onPlay={() => setActive(name)}
        onPause={() =>
          setActive((current) => (current === name ? null : current))
        }
        onEnded={() =>
          setActive((current) => (current === name ? null : current))
        }
      />
    </>
  );
}

function Hero({ openExplorer, openTeam }) {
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
          Universo
        </a>
        <button
          id="menu"
          aria-label="Menú"
          aria-controls="nav"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="nav"
          className={open ? "open" : ""}
          onClick={() => setOpen(false)}
        >
          <a href="#cruzair">Alianza</a>
          <a href="#neosur">Aviación</a>
          <a href="#logistica">Logística</a>
          <a href="#mantenimiento">Taller</a>
          <a href="#agroenergia">Agroenergía</a>
          <a href="#inteligencia">Dirección</a>
          <a className="mobile-next" href="#reunion">
            Próximo paso ↗
          </a>
        </nav>
        <a href="#reunion" className="outline">
          Próximo paso <ArrowUpRight />
        </a>
      </header>
      <div className="hero">
        <h1>
          De Bolivia <span>al mundo.</span>
        </h1>
        <p>Tecnología que acompaña una visión de largo plazo.</p>
        <div className="actions">
          <a className="btn" href="#reunion" onClick={() => openTeam(true)}>
            Equipo <ArrowUpRight />
          </a>
          <a
            className="play"
            href="#explorar"
            onClick={() => openExplorer(true)}
          >
            <span>
              <Play size={12} fill="currentColor" />
            </span>
            Explorar la demo
          </a>
        </div>
      </div>
      <a className="scroll" href="#historia">
        <ArrowDown />{" "}
        <span>
          Deslizar<span className="scroll-detail"> para explorar</span>
        </span>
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
function JourneyControls() {
  const bar = useRef(null);
  const [up, setUp] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    function update() {
      const y = Math.max(0, scrollY);
      const total = document.documentElement.scrollHeight - innerHeight;
      bar.current.style.transform =
        "scaleX(" + Math.min(1, y / Math.max(total, 1)) + ")";
      if (last !== y) setUp(y > 0 && y < last);
      last = y;
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <>
      <div ref={bar} className="progress" aria-hidden="true" />
      {up && (
        <a href="#inicio" className="to-top">
          <ArrowUp size={17} />
          Subir arriba
        </a>
      )}
    </>
  );
}

function App() {
  const [exploring, openExplorer] = useState(location.hash === "#explorar");
  const [team, openTeam] = useState(false);
  const [activeStoryAudio, setActiveStoryAudio] = useState(null);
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
    const scroll = reduced
      ? null
      : new Lenis({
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
      const focusTarget = () => {
        if (!target.matches("button")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };
      if (scroll) scroll.scrollTo(target, { onComplete: focusTarget });
      else {
        target.scrollIntoView({ behavior: "instant" });
        focusTarget();
      }
    }
    document.addEventListener("click", navigate);
    return () => {
      document.removeEventListener("click", navigate);
      scroll?.destroy();
    };
  }, [reduced]);
  return (
    <>
      <Aircraft reduced={reduced} />
      <main>
        <Hero openExplorer={openExplorer} openTeam={openTeam} />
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
              <h3>
                Cruzair{" "}
                <StoryAudio
                  name="Cruzair"
                  active={activeStoryAudio}
                  setActive={setActiveStoryAudio}
                  src="/ElevenLabs_2026-12-15T14_38_26_Liz - Warm & Friendly_pvc_sp113_s32_sb97_se49_b_m2.mp3"
                />
              </h3>
              Hoy, <a href="https://flycruzair.com/origen">ORIGEN ↗</a> ofrece
              la preinscripción para 2.027 plazas de fundador. La membresía
              requiere comprar un pasaje elegible.
            </article>
            <article>
              <h3>
                Neosur{" "}
                <StoryAudio
                  name="Neosur"
                  active={activeStoryAudio}
                  setActive={setActiveStoryAudio}
                  src="/ElevenLabs_2026-12-15T14_33_40_Eryn - Informative, Neutral and Measured_pvc_sp107_s50_sb75_se29_b_m2.mp3"
                />
              </h3>
              La siguiente escala podría ser Viru Viru, como punto de conexión
              entre ciudades de distintos países.
            </article>
          </div>
          <p className="note">
            Los proyectos y las rutas anunciadas están sujetos a cambios.
          </p>
        </section>
        <Chapter
          id="cruzair"
          demoId="explorar"
          active={exploring}
          onChange={openExplorer}
          demo={<Explorer />}
        >
          <div className="tag">01 / Alianza tecnológica</div>
          <h2>
            La tecnología detrás de <em>cada operación.</em>
          </h2>
          <p>
            Una guía de carga, una orden de taller y un lote de biomasa tienen
            algo en común. Cada entrega depende de que la información llegue a
            tiempo.
          </p>
          <p>
            Desde Universo proponemos conectar los sistemas que sus equipos ya
            utilizan y acompañar su crecimiento.
          </p>
          <Reference href="https://www.navitaire.com/news-norse-selects-navitaire.aspx">
            En 2022, Norse Atlantic eligió New Skies para sus reservas.
          </Reference>
        </Chapter>
        <Network reduced={reduced} />
        <Chapter id="logistica" demo={<Cargo />}>
          <div className="tag">03 / Logística · Carga general B2B</div>
          <h2>
            Una guía para seguir <em>cada envío.</em>
          </h2>
          <p>
            Cotice un envío desde Viru Viru y siga la carga de mano en mano. Si
            falta una factura, vea quién puede resolverlo.
          </p>
          <Info title="Del ejemplo a la operación">
            Validaremos un corredor de carga general con un operador autorizado.
            El servicio courier tiene otro procedimiento. Mediremos el tiempo de
            cotización, los eventos con hora y responsable y la rapidez para
            detectar incidentes.
          </Info>
          <Reference href="https://aircargoweek.com/avianca-cargo-and-gollog-expand-ibs-software-agreement-in-digital-drive/">
            Avianca Cargo renovó su acuerdo para gestionar operaciones de carga
            con iCargo.
          </Reference>
        </Chapter>
        <Maintenance />
        <Chapter id="agroenergia" demo={<Batches />}>
          <div className="tag">05 / Agroenergía</div>
          <h2>
            Del origen <em>a la entrega.</em>
          </h2>
          <p>
            El costo de la biomasa cambia con la distancia y la temporada.
            Compare dos lotes y revise qué documentos respaldan su origen.
          </p>
          <Info title="Alcance de los datos">
            Mediremos el origen documentado, las diferencias de volumen y el
            tiempo para reconstruir cada historial. La viabilidad industrial, la
            aprobación de combustibles, la elegibilidad CORSIA y las reducciones
            de emisiones requieren verificaciones independientes.
          </Info>
          <Reference href="https://www.solinftec.com/pt-br/cana-de-acucar-latam/">
            En el sector cañero, Solinftec ofrece herramientas de trazabilidad y
            logística de cosecha.
          </Reference>
        </Chapter>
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

createRoot(document.getElementById("root")).render(<App />);
