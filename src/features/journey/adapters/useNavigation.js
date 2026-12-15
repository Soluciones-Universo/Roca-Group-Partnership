import Lenis from "lenis";
import { useState, useEffect } from "react";
export function useNavigation() {
  const [reduced, setReduced] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    query.addEventListener("change", update);
    if (location.hash)
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const scroll = reduced
      ? null
      : new Lenis({
          autoRaf: true,
          lerp: 0.105,

          stopInertiaOnNavigate: true,
        });
    // An anchor must not also trigger a native jump during the dolly.
    function navigate(event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target.closest('a[href^="#"]');
      const target = link && document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      const focusTarget = () => {
        if (!target.matches("button")) target.tabIndex = -1;
        target.focus({ preventScroll: true });
      };
      if (scroll) scroll.scrollTo(target, { onComplete: focusTarget });
      else {
        target.scrollIntoView({ behavior: "instant" });
        focusTarget();
      }
    }
    document.addEventListener("click", navigate);
    return () => {
      document.removeEventListener("click", navigate);
      scroll?.destroy();
    };
  }, [reduced]);
  return reduced;
}
