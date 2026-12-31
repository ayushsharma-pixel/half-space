import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { exampleScenario } from "@/lib/scenario/example";
import { loadSavedScenario, saveScenario } from "@/lib/scenario/persistence";
import { validateScenario, type Scenario } from "@/lib/scenario/schema";

export interface ScenarioStoreValue {
  scenario: Scenario;
  setScenario: (next: Scenario) => void;
  resetToExample: () => void;
  loadNotice: string | null;
}

const ScenarioContext = createContext<ScenarioStoreValue | null>(null);

export function ScenarioStoreProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenarioState] = useState<Scenario>(
    () => loadSavedScenario() ?? exampleScenario,
  );
  const [loadNotice, setLoadNotice] = useState<string | null>(null);

  useEffect(() => {
    const saved = loadSavedScenario();
    if (saved) {
      const errors = validateScenario(saved);
      if (errors.length > 0) {
        setLoadNotice(
          `Invalid saved scenario — reset to example. (${errors.slice(0, 3).join("; ")})`,
        );
        setScenarioState(exampleScenario);
        saveScenario(exampleScenario);
      }
    }
  }, []);

  const setScenario = (next: Scenario) => {
    setScenarioState(next);
    saveScenario(next);
  };

  const resetToExample = () => {
    setScenarioState(exampleScenario);
    saveScenario(exampleScenario);
    setLoadNotice(null);
  };

  return (
    <ScenarioContext.Provider value={{ scenario, setScenario, resetToExample, loadNotice }}>
      {children}
    </ScenarioContext.Provider>
  );
}

export function useScenario(): ScenarioStoreValue {
  const ctx = useContext(ScenarioContext);
  const [scenario, setScenarioState] = useState<Scenario>(
    () => loadSavedScenario() ?? exampleScenario,
  );
  useEffect(() => {
    saveScenario(scenario);
  }, [scenario]);
  if (ctx) return ctx;
  return {
    scenario,
    setScenario: setScenarioState,
    resetToExample: () => setScenarioState(exampleScenario),
    loadNotice: null,
  };
}
