import { StoryAudio } from "../molecules/StoryAudio";
export function History() {
  return (
    <section id="historia">
      <div className="tag">Santa Cruz · Bolivia</div>
      <h2>
        El primer vuelo empieza <em>en tierra.</em>
      </h2>
      <div className="story">
        <article>
          <h3>AeroSur</h3>Durante años, sus vuelos unieron ciudades bolivianas
          con destinos internacionales.
        </article>
        <article>
          <h3>
            Cruzair{" "}
            <StoryAudio
              name="Cruzair"

              src="/ElevenLabs_2026-12-15T14_38_26_Liz - Warm & Friendly_pvc_sp113_s32_sb97_se49_b_m2.mp3"
            />
          </h3>
          Hoy, <a href="https://flycruzair.com/origen">ORIGEN ↗</a> ofrece la
          preinscripción para 2.027 plazas de fundador. La membresía requiere
          comprar un pasaje elegible.
        </article>
        <article>
          <h3>
            Neosur{" "}
            <StoryAudio
              name="Neosur"

              src="/ElevenLabs_2026-12-15T14_33_40_Eryn - Informative, Neutral and Measured_pvc_sp107_s50_sb75_se29_b_m2.mp3"
            />
          </h3>
          La siguiente escala podría ser Viru Viru, como punto de conexión entre
          ciudades de distintos países.
        </article>
      </div>
      <p className="note">
        Los proyectos y las rutas anunciadas están sujetos a cambios.
      </p>
    </section>
  );
}
