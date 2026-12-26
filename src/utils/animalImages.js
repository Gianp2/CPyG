export const MAX_ANIMAL_IMAGES = 3;

// Compatibilidad con fichas que solo tienen una imagen.
export function getAnimalImages(animal) {
  const gallery = Array.isArray(animal?.imagenesURL)
    ? animal.imagenesURL.filter((url) => typeof url === "string" && url.trim())
    : [];
  if (gallery.length) return [...new Set(gallery)].slice(0, MAX_ANIMAL_IMAGES);
  const legacy = [animal?.imagenURL, animal?.imagen, animal?.foto]
    .find((url) => typeof url === "string" && url.trim());
  return legacy ? [legacy] : [];
}

export async function resolveAnimalImages(entries, upload, onResolved) {
  if (!Array.isArray(entries) || entries.length < 1 || entries.length > MAX_ANIMAL_IMAGES) {
    throw new Error("Seleccioná entre una y tres fotos.");
  }
  const urls = [];
  for (const [index, entry] of entries.entries()) {
    let url;
    try {
      url = entry?.file ? await upload(entry.file) : entry?.url;
      if (typeof url !== "string" || !url.trim()) throw new Error("No se recibió una dirección válida.");
    } catch (error) {
      throw new Error(`Foto ${index + 1}: ${error?.message || "No se pudo cargar. Volvé a intentarlo."}`);
    }
    urls.push(url.trim());
    if (entry?.file) onResolved?.(index, url.trim());
  }
  return [...new Set(urls)];
}
