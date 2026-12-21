import { useState, useCallback, useRef, useEffect } from "react";
import { animalService } from "../services/animalService";

export function useAnimals() {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    setError(null);
    try {
      const data = await animalService.getAll();
      if (id !== request.current) return;
      setAnimals(data || []);
    } catch (err) {
      if (id === request.current) setError(err?.message || "No se pudieron cargar los animales.");
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return () => { request.current++; };
  }, [refresh]);

  return { animals, loading, error, refresh };
}

export default useAnimals;
