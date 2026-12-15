import { useRef, useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";
export function JourneyControls() {
  const bar = useRef(null);
  const [up, setUp] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    function update() {
      const y = Math.max(0, scrollY);
      const total = document.documentElement.scrollHeight - innerHeight;
      bar.current.style.transform =
        "scaleX(" + Math.min(1, y / Math.max(total, 1)) + ")";
      if (last !== y) setUp(y > 0 && y < last);
      last = y;
    }
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, []);
  return (
    <>
      <div ref={bar} className="progress" aria-hidden="true" />
      {up && (
        <a href="#inicio" className="to-top">
          <ArrowUp size={17} />
          Subir arriba
        </a>
      )}
    </>
  );
}
