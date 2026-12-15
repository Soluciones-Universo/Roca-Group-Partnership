import { useRef, useState, useEffect } from "react";
import { Play, Menu, X, ArrowDown, ArrowUpRight } from "lucide-react";
import { toggleAmbient } from "../../adapters/ambient";
export function Hero({ openExplorer, openTeam }) {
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
    const ctx = await toggleAmbient(audio.current);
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
