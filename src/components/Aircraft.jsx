import { useEffect, useRef } from "react";
export default function Aircraft({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    const host = ref.current;
    if (reduced) return;
    host.classList.remove("static");
    function fallback() {
      if (!disposed) host.classList.add("static");
    }
    let disposed = false,
      cleanup;
    const art = new Image();
    art.src = "/cruzair.webp";
    Promise.all([import("../graphics/flight"), art.decode()])
      .then(([{ fly }]) => {
        if (!disposed) {
          cleanup = fly(host, art);
          if (!cleanup) fallback();
        }
      })
      .catch((error) => {
        fallback();
        console.warn("Static flight fallback", error);
      });
    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [reduced]);
  return (
    <div
      ref={ref}
      className={reduced ? "aircraft static" : "aircraft"}
      aria-hidden="true"
    >
      <div className="deck" />
    </div>
  );
}
