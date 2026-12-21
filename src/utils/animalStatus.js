export const ANIMAL_STATES = ["disponible", "adoptado"];

export function normalizeAnimalStatus(value) {
  const status = String(value ?? "").trim().toLocaleLowerCase("es-AR");
  return status === "adoptado" || status === "adoptada" ? "adoptado" : "disponible";
}

export const isAvailable = (animal) => normalizeAnimalStatus(animal?.estado) === "disponible";

export function normalizeSearch(value) {
  return String(value ?? "").trim().toLocaleLowerCase("es-AR").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function sortAnimalsByDate(animals) {
  const millis = (date) => {
    if (!date) return 0;
    if (typeof date.toMillis === "function") return date.toMillis();
    if (typeof date.seconds === "number") return date.seconds * 1000;
    const value = new Date(date).getTime();
    return Number.isFinite(value) ? value : 0;
  };
  return [...animals].sort((a, b) => millis(b.fechaCreacion) - millis(a.fechaCreacion));
}
