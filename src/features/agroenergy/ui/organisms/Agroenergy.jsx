import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Info } from "../../../../shared/ui/molecules/Info";
import { Reference } from "../../../../shared/ui/molecules/Reference";
import { Batches } from "./Batches";
export function Agroenergy() {
  return (
    <Chapter id="agroenergia" demoLabel="Comparar lotes" demo={<Batches />}>
      <div className="tag">05 / Agroenergía</div>
      <h2>
        Del origen <em>a la entrega.</em>
      </h2>
      <p>
        El costo de la biomasa cambia con la distancia y la temporada. Compare
        dos lotes y revise qué documentos respaldan su origen.
      </p>
      <Info title="Alcance de los datos">
        Mediremos el origen documentado, las diferencias de volumen y el tiempo
        para reconstruir cada historial. La viabilidad industrial, la aprobación
        de combustibles, la elegibilidad CORSIA y las reducciones de emisiones
        requieren verificaciones independientes.
      </Info>
      <Reference href="https://www.solinftec.com/pt-br/cana-de-acucar-latam/">
        En el sector cañero, Solinftec ofrece herramientas de trazabilidad y
        logística de cosecha.
      </Reference>
    </Chapter>
  );
}
