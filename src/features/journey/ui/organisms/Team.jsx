import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Portrait } from "../molecules/Portrait";
export function Team({ active, onChange }) {
  return (
    <Chapter
      id="reunion"
      demoLabel="Equipo"
      summaryLabel="Pilares"
      closing={<Summary />}
      active={active}
      onChange={onChange}
      demo={
        <div className="panel team">
          <small>Universo · Equipo de proyecto</small>
          <div className="portraits">
            <div aria-hidden="true" className="shadows">
              {Array.from({ length: 9 }, (_, i) => (
                <span className="silhouette" key={i} />
              ))}
            </div>
            {["Alejandro", "Carlos", "Fernando"].map((name) => (
              <Portrait key={name} name={name} />
            ))}
          </div>
          <h3>De tres a doce personas</h3>
          <p>
            Los tres lideramos el trabajo y podemos formar un equipo de hasta 12
            personas según las necesidades del proyecto.
          </p>
        </div>
      }
    >
      <div className="tag">07 / Próximo paso</div>
      <h2>
        Amamos <em>la aviación.</em>
      </h2>
      <dl className="pillars">
        <dt>Software de calidad</dt>
        <dd>
          Probamos cada cambio con casos reales antes de ponerlo en operación.
        </dd>
        <dt>Experiencia</dt>
        <dd>
          Integramos el software nuevo con los sistemas que el equipo ya conoce.
        </dd>
        <dt>Cercanía con el producto</dt>
        <dd>
          Trabajamos junto a quienes usan el producto y lo ajustamos con ellos.
        </dd>
      </dl>
      <p>
        En una reunión de 30 minutos podemos elegir un proceso y acordar cómo
        medir el resultado de un primer piloto.
      </p>
    </Chapter>
  );
}

function Summary() {
  const label = "Descargar sumario en PDF";
  return __TEAM_FILES__.includes("sumario.pdf") ? (
    <a className="btn summary-download" href="/sumario.pdf" download>
      {label}
    </a>
  ) : (
    <button disabled className="btn summary-download">
      {label} · Próximamente
    </button>
  );
}
