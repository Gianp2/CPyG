const CLOUD_NAME = "dam2bx2ab";
const UPLOAD_PRESET = "proyecto_animales";
const MAX_BYTES = 9 * 1024 * 1024;
const TARGET_BYTES = 2 * 1024 * 1024;

export function isSupportedPhoto(file) {
  return !!file?.size && (/^image\/(jpe?g|png|webp|gif|heic|heif|avif|bmp|tiff|x-ms-bmp|x-png)$/i.test(file.type || "") || /\.(jpe?g|png|webp|gif|heic|heif|avif|bmp|tiff?)$/i.test(file.name || ""));
}
async function decodePhoto(file) {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
    } catch { /* Alternativa para Safari y formatos especiales. */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("Formato no compatible."));
      img.src = url;
    });
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (error) {
    URL.revokeObjectURL(url);
    throw error;
  }
}
const toJpeg = (canvas, quality) => new Promise((resolve, reject) => {
  canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("No se pudo optimizar la foto.")), "image/jpeg", quality);
});
export async function preparePhoto(file) {
  if (!isSupportedPhoto(file)) throw new Error("Seleccioná una foto válida (JPG, PNG, WebP o HEIC).");
  const heic = /heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
  if (file.size <= TARGET_BYTES && !heic) return file;
  if (/gif/i.test(file.type) || /\.gif$/i.test(file.name)) {
    if (file.size <= MAX_BYTES) return file;
    throw new Error("El GIF es demasiado grande. Elegí una foto más liviana.");
  }
  let decoded;
  try {
    decoded = await decodePhoto(file);
    if (!decoded.width || !decoded.height) throw new Error("Foto inválida.");
    const ratio = Math.min(1, 1920 / Math.max(decoded.width, decoded.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(decoded.width * ratio));
    canvas.height = Math.max(1, Math.round(decoded.height * ratio));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("No se pudo procesar la foto.");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(decoded.source, 0, 0, canvas.width, canvas.height);
    let blob = await toJpeg(canvas, 0.86);
    if (blob.size > TARGET_BYTES) blob = await toJpeg(canvas, 0.72);
    if (blob.size > MAX_BYTES) throw new Error("Foto demasiado pesada.");
    if (!heic && file.size <= MAX_BYTES && blob.size >= file.size) return file;
    return new File([blob], (file.name || "foto").replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    if (file.size <= MAX_BYTES) return file;
    throw new Error("Esta foto es demasiado grande o no se puede optimizar. Convertila a JPG o elegí una imagen más liviana.");
  } finally {
    decoded?.close();
  }
}
export async function uploadImageToCloudinary(file) {
  const prepared = await preparePhoto(file);
  const formData = new FormData();
  formData.append("file", prepared);
  formData.append("upload_preset", UPLOAD_PRESET);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 75000);
  try {
    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: "POST", body: formData, signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const detail = data?.error?.message;
      if (response.status === 413 || /too large|file size|maximum.*size/i.test(detail || "")) throw new Error("La foto supera el tamaño permitido. Elegí una imagen más liviana.");
      if (response.status === 429) throw new Error("El servicio de fotos está ocupado. Esperá un momento y volvé a intentar.");
      if (/invalid image|unsupported.*format|format.*(not allowed|unsupported)/i.test(detail || "")) throw new Error("El formato de esta foto no es compatible. Probá convertirla a JPG.");
      throw new Error(detail ? `No se pudo subir la foto: ${detail}` : `El servicio de fotos respondió con un error (${response.status}).`);
    }
    if (typeof data.secure_url !== "string" || !data.secure_url.startsWith("https://")) throw new Error("El servicio no devolvió una dirección válida para la foto.");
    return data.secure_url;
  } catch (error) {
    if (error?.name === "AbortError") throw new Error("La subida demoró demasiado. Revisá tu conexión y volvé a intentar.");
    if (error instanceof TypeError) throw new Error("No pudimos conectarnos al servicio de fotos. Revisá tu conexión y volvé a intentar.");
    throw error;
  } finally { clearTimeout(timeout); }
}
