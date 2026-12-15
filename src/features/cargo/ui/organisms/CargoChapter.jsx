import { Chapter } from "../../../../shared/ui/templates/Chapter";
import { Info } from "../../../../shared/ui/molecules/Info";
import { Reference } from "../../../../shared/ui/molecules/Reference";
import { Cargo } from "./Cargo";
export function CargoChapter({ store }) {
  return (
    <Chapter
      id="logistica"
      demoLabel="Cotizar carga"
      demo={<Cargo store={store} />}
    >
      <div className="tag">03 / Logística · Carga general B2B</div>
      <h2>
        Una guía para seguir <em>cada envío.</em>
      </h2>
      <p>
        Cotice un envío desde Viru Viru y siga la carga de mano en mano. Si
        falta una factura, vea quién puede resolverlo.
      </p>
      <Info title="Del ejemplo a la operación">
        Validaremos un corredor de carga general con un operador autorizado. El
        servicio courier tiene otro procedimiento. Mediremos el tiempo de
        cotización, los eventos con hora y responsable y la rapidez para
        detectar incidentes.
      </Info>
      <Reference href="https://aircargoweek.com/avianca-cargo-and-gollog-expand-ibs-software-agreement-in-digital-drive/">
        Avianca Cargo renovó su acuerdo para gestionar operaciones de carga con
        iCargo.
      </Reference>
    </Chapter>
  );
}
