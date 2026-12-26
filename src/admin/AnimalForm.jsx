import { useState, useRef, useEffect } from "react";
import { animalService } from "../services/animalService";
import { isSupportedPhoto } from "../services/imageService";
import { Save, AlertCircle, Star, RefreshCw, X, Plus, Eye, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { getAnimalImages, MAX_ANIMAL_IMAGES } from "../utils/animalImages";
import { normalizeAnimalStatus } from "../utils/animalStatus";

function PhotoPreview({ photo, index }) {
  const [preview, setPreview] = useState(photo.url || "");
  const [previewFailed, setPreviewFailed] = useState(false);
  useEffect(() => {
    setPreviewFailed(false);
    if (!photo.file) { setPreview(photo.url || ""); return; }
    const url = URL.createObjectURL(photo.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo.file, photo.url]);
  return preview && !previewFailed ? <img src={preview} alt={`Foto ${index + 1}`} onError={() => setPreviewFailed(true)} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center px-2 text-center text-xs text-brand-dark/75">{photo.file ? "Foto seleccionada · vista previa no disponible" : "Vista previa no disponible"}</div>;
}

const initialForm = (animal) => ({
  nombre: String(animal?.nombre ?? ""),
  edad: String(animal?.edad ?? ""),
  tamaño: animal?.tamaño || "Mediano",
  descripcion: String(animal?.descripcion ?? ""),
  estado: normalizeAnimalStatus(animal?.estado),
  sexo: animal?.sexo || "",
});
const existingPhotos = (animal) => getAnimalImages(animal).map((url) => ({ id: `existing:${url}`, url }));

export default function AnimalForm({ editingAnimal, onSuccess, onCancel, onBusyChange }) {
  const [formData, setFormData] = useState(() => initialForm(editingAnimal));
  const [photos, setPhotos] = useState(() => existingPhotos(editingAnimal));
  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [progress, setProgress] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const savingRef = useRef(false);
  const previewRef = useRef(null);
  useEffect(() => { if (showPreview) previewRef.current?.scrollIntoView({ block: "start", behavior: "auto" }); }, [showPreview]);
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceIdRef = useRef(null);
  const nextIdRef = useRef(0);

  useEffect(() => {
    setFormData(initialForm(editingAnimal));
    setPhotos(existingPhotos(editingAnimal));
    setSaveError("");
    setProgress("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (replaceInputRef.current) replaceInputRef.current.value = "";
  }, [editingAnimal]);

  const makePhoto = (file) => ({ id: `new:${nextIdRef.current++}`, file });

  const addPhotos = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || loading) return;
    if (files.some((file) => !isSupportedPhoto(file))) return toast.error("Seleccioná únicamente imágenes.");
    if (files.length + photos.length > MAX_ANIMAL_IMAGES) {
      return toast.warning(`Podés agregar hasta ${MAX_ANIMAL_IMAGES - photos.length} ${MAX_ANIMAL_IMAGES - photos.length === 1 ? "foto" : "fotos"} más.`);
    }
    const additions = files.map(makePhoto);
    setPhotos((current) => [...current, ...additions].slice(0, MAX_ANIMAL_IMAGES));
  };

  const replacePhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || loading) return;
    if (!isSupportedPhoto(file)) return toast.error("Seleccioná una imagen.");
    const id = replaceIdRef.current;
    setPhotos((current) => current.map((photo) => photo.id === id ? { id, file } : photo));
  };

  const makePrimary = (id) => {
    setPhotos((current) => {
      const selected = current.find((photo) => photo.id === id);
      return selected ? [selected, ...current.filter((photo) => photo.id !== id)] : current;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (savingRef.current) return;
    if (!formData.nombre.trim() || (!editingAnimal && (!formData.edad.trim() || !formData.descripcion.trim()))) {
      return toast.warning(editingAnimal ? "Completá el nombre del animal." : "Completá el nombre, la edad y la descripción.");
    }
    if (!photos.length) {
      return toast.warning("Atención", {
        description: "Es obligatorio subir una foto del animal.",
        icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      });
    }

    setSaveError("");
    savingRef.current = true;
    setLoading(true);
    onBusyChange?.(true);
    try {
      const dataToSend = { ...formData, nombre: formData.nombre.trim(), edad: formData.edad.trim(), descripcion: formData.descripcion.trim() };
      const entries = photos.map(({ file, url }) => file ? { file } : { url });
      const newCount = entries.filter(entry => entry.file).length;
      let uploaded = 0;
      setProgress(newCount ? `Subiendo foto 1 de ${newCount}…` : "Guardando ficha…");
      const onPhotoResolved = (index, url) => {
        const id = photos[index].id;
        setPhotos(current => current.map(photo => photo.id === id ? { id, url } : photo));
        uploaded++;
        setProgress(uploaded < newCount ? `Subiendo foto ${uploaded + 1} de ${newCount}…` : "Guardando ficha…");
      };

      if (editingAnimal) {
        await animalService.update(editingAnimal.id, dataToSend, entries, onPhotoResolved);
        toast.success("¡Cambios guardados con éxito!");
      } else {
        await animalService.create(dataToSend, entries, onPhotoResolved);
        toast.success("¡Ficha creada correctamente!");
        
        // Resetear formulario
        setFormData({
          nombre: "",
          edad: "",
          tamaño: "Mediano",
          descripcion: "",
          estado: "disponible",
          sexo: "",
        });
        setPhotos([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
      onSuccess?.();
    } catch (error) {
      const message = error?.code === "permission-denied" || error?.code === "unauthenticated"
        ? "No tenés permiso para guardar. Volvé a iniciar sesión e intentá nuevamente."
        : error?.code === "unavailable"
        ? "La base de datos no está disponible. Revisá tu conexión y volvé a intentar."
        : error?.message || "No se pudieron guardar los cambios.";
      setSaveError(message);
      toast.error(message);
    } finally {
      savingRef.current = false;
      setLoading(false);
      setProgress("");
      onBusyChange?.(false);
    }
  };

  const inputClasses =
    "w-full min-h-11 rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-brand-dark outline-none transition-colors placeholder:text-[#9AA49A] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15";

  return (
    <form onSubmit={handleSubmit} lang="es-AR" className="text-brand-dark" aria-busy={loading}>
      <div className="space-y-6 p-4 sm:p-6">
      {/* Galería de fotos */}
      <fieldset disabled={loading} className="min-w-0 space-y-3">
        <legend className="text-sm font-semibold text-brand-dark">Fotos del animal</legend>
        <div className="flex items-center justify-between gap-2 text-xs text-[#6E7E70]">
          <span>La primera foto será la portada. Guardá los cambios para publicar las fotos nuevas.</span>
          <span className="shrink-0 font-semibold text-brand-primary">{photos.length}/{MAX_ANIMAL_IMAGES}</span>
        </div>
        <input type="file" hidden ref={fileInputRef} onChange={addPhotos} accept="image/*" multiple />
        <input type="file" hidden ref={replaceInputRef} onChange={replacePhoto} accept="image/*" />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          {photos.map((photo, index) => (
            <div key={photo.id} className="min-w-0 overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm">
              <div className="relative aspect-[4/3] overflow-hidden bg-brand-light/50">
                <PhotoPreview photo={photo} index={index} />
                <span className="absolute left-2 top-2 rounded-full bg-[#344E41]/90 px-2 py-1 text-[10px] font-semibold text-white">
                  {index === 0 ? "Portada" : `Foto ${index + 1}`}
                </span>
              </div>
              <div className="flex items-center justify-evenly gap-1 border-t border-brand-border p-1.5">
                <button type="button" disabled={index === 0} onClick={() => makePrimary(photo.id)} title="Usar como portada" aria-label={`Usar foto ${index + 1} como portada`} className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-primary hover:bg-brand-light/50 disabled:opacity-40">
                  <Star size={17} fill={index === 0 ? "currentColor" : "none"} />
                </button>
                <button type="button" title="Cambiar foto" aria-label={`Cambiar foto ${index + 1}`} onClick={() => { replaceIdRef.current = photo.id; replaceInputRef.current?.click(); }} className="flex h-9 w-9 items-center justify-center rounded-xl text-brand-dark hover:bg-brand-light/50">
                  <RefreshCw size={17} />
                </button>
                <button type="button" title="Quitar foto" aria-label={`Quitar foto ${index + 1}`} onClick={() => setPhotos((current) => current.filter((item) => item.id !== photo.id))} className="flex h-9 w-9 items-center justify-center rounded-xl text-red-600 hover:bg-red-50">
                  <X size={18} />
                </button>
              </div>
            </div>
          ))}
          {photos.length < MAX_ANIMAL_IMAGES && (
            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex min-h-[130px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-secondary/70 bg-brand-light/20 px-2 py-5 text-center text-brand-primary transition-colors hover:border-brand-primary hover:bg-brand-light/40">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm"><Plus size={21} /></span>
              <span className="text-xs font-semibold">Agregar fotos</span>
              <span className="text-[10px] text-slate-500">Hasta {MAX_ANIMAL_IMAGES - photos.length} más</span>
            </button>
          )}
        </div>
      </fieldset>

      <fieldset disabled={loading} className="space-y-4 min-w-0">
        <legend className="mb-3 text-sm font-semibold">Información del animal</legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <label className="block space-y-1.5 text-sm font-medium">
            Nombre
            <input type="text" required maxLength={80} placeholder="Ej.: Luna" className={inputClasses} value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Edad
            <input type="text" required={!editingAnimal} maxLength={60} placeholder="Ej.: 2 años" className={inputClasses} value={formData.edad} onChange={(e) => setFormData({ ...formData, edad: e.target.value })} />
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Tamaño
            <select className={inputClasses} value={formData.tamaño} onChange={(e) => setFormData({ ...formData, tamaño: e.target.value })}>
              {["Pequeño", "Mediano", "Grande"].map(value => <option key={value}>{value}</option>)}
              {!["Pequeño", "Mediano", "Grande"].includes(formData.tamaño) && <option>{formData.tamaño}</option>}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm font-medium">
            Sexo
            <select className={inputClasses} value={formData.sexo} onChange={(e) => setFormData({ ...formData, sexo: e.target.value })}>
              <option value="">Sin especificar</option>
              <option value="Macho">Macho</option><option value="Hembra">Hembra</option>
              {formData.sexo && !["Macho", "Hembra"].includes(formData.sexo) && <option>{formData.sexo}</option>}
            </select>
          </label>
        </div>
        <label className="block space-y-1.5 text-sm font-medium">
          Estado de adopción
          <select className={inputClasses} value={formData.estado} onChange={(e) => setFormData({ ...formData, estado: e.target.value })}>
            <option value="disponible">En adopción (visible en la web)</option>
            <option value="adoptado">Adoptado (no visible en la web)</option>
          </select>
        </label>
        <label className="block space-y-1.5 text-sm font-medium">
          Descripción
          <textarea required={!editingAnimal} rows={4} maxLength={Math.max(500, String(editingAnimal?.descripcion ?? "").length)} spellCheck lang="es-AR" placeholder="Contá cómo es el animal, qué cuidados necesita y cómo se lleva con otros animales…" className={`${inputClasses} resize-y`} value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} />
          <span className="flex justify-between gap-2 text-xs font-normal text-[#758478]"><span>Revisá las sugerencias del corrector del teclado.</span><span className="shrink-0 tabular-nums">{formData.descripcion.length}/{Math.max(500, String(editingAnimal?.descripcion ?? "").length)}</span></span>
        </label>
      </fieldset>

      {showPreview && (
        <div ref={previewRef} className="rounded-2xl border border-brand-border bg-[#F1F4ED] p-4">
          <h3 className="mb-3 font-sans text-sm font-semibold">Vista previa de la ficha</h3>
          <article className="mx-auto max-w-xs overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm">
            <div className="relative aspect-[4/3] bg-[#E8EEE5]">
              {photos.length > 0 && <PhotoPreview photo={photos[0]} index={0} />}
              {formData.edad && <span className="absolute bottom-3 left-3 rounded-full bg-brand-dark/90 px-3 py-1 text-xs font-medium text-white">{formData.edad}</span>}
            </div>
            <div className="space-y-2 p-4">
              <h4 className="break-words text-xl font-semibold">{formData.nombre || "Nombre del animal"}</h4>
              <p className="whitespace-pre-line break-words text-sm text-[#657369]">{formData.descripcion || "Descripción del animal"}</p>
              <p className="text-xs font-medium text-brand-primary">{[formData.sexo, formData.tamaño].filter(Boolean).join(" · ")}</p>
            </div>
          </article>
        </div>
      )}
      </div>
      <footer className="sticky bottom-0 z-10 border-t border-brand-border bg-[#FDFEFC]/95 p-4 backdrop-blur-md sm:px-6">
        {saveError && <p role="alert" className="mb-3 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
        {loading && <p role="status" className="mb-3 text-center text-xs font-medium text-brand-primary">{progress || "Preparando fotos…"} No cierres esta ventana.</p>}
        <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
          <button type="button" disabled={loading} onClick={() => setShowPreview((value) => !value)} aria-expanded={showPreview} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand-border bg-white px-3 text-sm font-semibold hover:bg-brand-light/30 disabled:opacity-50"><Eye size={17} />{showPreview ? "Ocultar vista" : "Vista previa"}</button>
          <button type="button" disabled={loading} onClick={onCancel} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border bg-white px-3 text-sm font-semibold hover:bg-brand-light/30 disabled:opacity-50">Cancelar</button>
          <button type="submit" disabled={loading} className="col-span-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-dark px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary disabled:opacity-60">
            {loading ? <><LoaderCircle size={19} className="animate-spin" /> {progress || "Guardando…"}</> : <><Save size={18} />{editingAnimal ? "Guardar cambios" : "Crear ficha"}</>}
          </button>
        </div>
      </footer>
    </form>
  );
}
