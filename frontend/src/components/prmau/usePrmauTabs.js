import { useCallback, useRef, useState } from "react";

/**
 * Controla la navegacion horizontal por pestanas con scroll suave en los
 * formularios PRMAU, replicando el comportamiento de SirohForm.
 */
export function usePrmauTabs(initialTab) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const bodyRef = useRef(null);
  const sectionRefs = useRef({});

  const setSectionRef = useCallback((el) => {
    if (el?.id) sectionRefs.current[el.id] = el;
  }, []);

  const goToTab = useCallback((key) => {
    setActiveTab(key);
    const view = sectionRefs.current[key];
    if (view && bodyRef.current) {
      bodyRef.current.scrollTo({ left: view.offsetLeft, behavior: "smooth" });
    }
  }, []);

  return { activeTab, bodyRef, setSectionRef, goToTab };
}
