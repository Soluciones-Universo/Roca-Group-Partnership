import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Reference } from "../../../../shared/ui/molecules/Reference";
import { Explorer } from "./Explorer";
export function Alliance({ active, onChange }) {
  return (
    <Chapter
      id="cruzair"
      demoLabel="Explorar áreas"
      demoId="explorar"
      active={active}
      onChange={onChange}
      demo={<Explorer />}
    >
      <div className="tag">01 / Alianza tecnológica</div>
      <h2>
        La tecnología detrás de <em>cada operación.</em>
      </h2>
      <p>
        Una guía de carga, una orden de taller y un lote de biomasa tienen algo
        en común. Cada entrega depende de que la información llegue a tiempo.
      </p>
      <p>
        Desde Universo proponemos conectar los sistemas que sus equipos ya
        utilizan y acompañar su crecimiento.
      </p>
      <Reference href="https://www.navitaire.com/news-norse-selects-navitaire.aspx">
        En 2022, Norse Atlantic eligió New Skies para sus reservas.
      </Reference>
    </Chapter>
  );
}
