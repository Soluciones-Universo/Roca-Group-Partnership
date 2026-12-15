import { useStore } from "zustand";
import { Row } from "../../../../shared/ui/molecules/Row";
import { Tabs } from "../../../../shared/ui/molecules/Tabs";
import { Bar } from "../../../../shared/ui/atoms/Bar";
import { batchStore } from "../../application/batches";
import { batches, plantCost } from "../../domain/batches";
export function Batches() {
  const { index: i, season, setBatch, setSeason } = useStore(batchStore);
  const batch = batches[i];
  const cost = batch && plantCost(batch, season);
  return (
    <div className="panel">
      <small>Datos y supuestos ilustrativos</small>
      <Tabs
        id="batches"
        labels={["Lote 01", "Lote 02", "Combustible"]}
        value={i}
        onChange={setBatch}
      />
      <div id="batch" aria-live="polite">
        {!batch ? (
          <>
            <h3>Inventario en plataforma</h3>Ejemplo futuro por validar con el
            operador.
            <Row label="Saldo inicial">12.000 L</Row>
            <Row label="Entregas registradas">3.500 L</Row>
            <Bar value={71} />
            <Row label="Saldo esperado">8.500 L</Row>
            <Row label="Medición final">8.480 L</Row>Revisar diferencia de 20 L
            con el comprobante de entrega.
          </>
        ) : (
          <>
            <h3>{i ? "Cooperativa Sur" : "Finca Norte"}</h3>
            {i
              ? "Cotoca · Evidencia pendiente"
              : "Montero · Origen documentado"}
            <Row label="Volumen esperado / recibido">
              {i ? "20 / 18 t" : "25 / 25 t"}
            </Row>
            <Row label="Humedad estimada">{i ? "22 %" : "16 %"}</Row>
            <Row label="Transporte">Bs {batch.freight}</Row>
            <label>
              Recargo de temporada · Bs/t{" "}
              <input
                id="season"
                type="range"
                min="0"
                max="100"
                step="5"
                value={season}
                onChange={(e) => setSeason(+e.target.value)}
              />
            </label>
            <Row label="Costo en planta">Bs {cost}/t</Row>
            <Bar value={cost / 5.3} />
            Base 350 + flete {batch.freight / batch.volume} + temporada {season}{" "}
            Bs/t
            <hr />
            {i
              ? "10 dic · Recojo → 11 dic · Recepción. Falta certificado de origen."
              : "8 dic · Recojo → 9 dic · Recepción y verificación de guía y certificado de origen."}
          </>
        )}
      </div>
    </div>
  );
}
