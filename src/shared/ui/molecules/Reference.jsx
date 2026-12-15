import { Info } from "./Info";
export function Reference({ href, children }) {
  return (
    <Info className="reference" title="Referencia del mercado">
      {children}{" "}
      <a href={href} target="_blank" rel="noreferrer">
        Fuente ↗
      </a>
      <small>Ejemplo independiente, sin vínculo comercial con Universo.</small>
    </Info>
  );
}
