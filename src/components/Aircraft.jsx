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
    const assets = [
      "cruzair.webp",
      "cruzair-logo.webp",
      "cruzair-mark.png",
    ].map(async (name) => {
      const image = new Image();
      image.src = "/" + name;
      await image.decode();
      return image;
    });
    Promise.all([import("../graphics/flight"), ...assets])
      .then(([{ fly }, ...images]) => {
        if (!disposed) {
          cleanup = fly(host, ...images);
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
