import { useState, useRef, useEffect } from "react";
import { animalService } from "../services/animalService";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import { Save, Trash2, AlertCircle, Star, RefreshCw, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { getAnimalImages, MAX_ANIMAL_IMAGES } from "../utils/animalImages";

function PhotoPreview({ photo, index }) {
  const [preview, setPreview] = useState(photo.url || "");
  useEffect(() => {
    if (!photo.file) { setPreview(photo.url || ""); return; }
    const url = URL.createObjectURL(photo.file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo.file, photo.url]);
  return preview ? <img src={preview} alt={`Foto ${index + 1}`} className="h-full w-full object-cover" /> : null;
}

const initialForm = (animal) => ({
  nombre: animal?.nombre || "",
  edad: animal?.edad || "",
  tamaño: animal?.tamaño || "Mediano",
  descripcion: animal?.descripcion || "",
  estado: animal?.estado || "disponible",
});
const existingPhotos = (animal) => getAnimalImages(animal).map((url) => ({ id: `existing:${url}`, url }));

export default function AnimalForm({ editingAnimal, onSuccess }) {
  const [formData, setFormData] = useState(() => initialForm(editingAnimal));
  const [photos, setPhotos] = useState(() => existingPhotos(editingAnimal));
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const replaceIdRef = useRef(null);
  const nextIdRef = useRef(0);

  useEffect(() => {
    setFormData(initialForm(editingAnimal));
    setPhotos(existingPhotos(editingAnimal));
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (replaceInputRef.current) replaceInputRef.current.value = "";
  }, [editingAnimal]);

  const makePhoto = (file) => ({ id: `new:${nextIdRef.current++}`, file });
  const isImage = (file) => file.type.startsWith("image/") || (!file.type && /\.(jpe?g|png|webp|gif|heic|heif|avif)$/i.test(file.name));

  const addPhotos = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || loading) return;
    if (files.some((file) => !isImage(file))) return toast.error("Seleccioná únicamente imágenes.");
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
    if (!isImage(file)) return toast.error("Seleccioná una imagen.");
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
    if (!photos.length) {
      return toast.warning("Atención", {
        description: "Es obligatorio subir una foto del animal.",
        icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      });
    }

    setLoading(true);
    try {
      const dataToSend = { ...formData };
      const entries = photos.map(({ file, url }) => file ? { file } : { url });

      if (editingAnimal) {
        await animalService.update(editingAnimal.id, dataToSend, entries);
        toast.success("¡Cambios guardados con éxito!");
      } else {
        await animalService.create(dataToSend, entries);
        toast.success("¡Ficha creada correctamente!");
        
        // Resetear formulario
        setFormData({
          nombre: "",
          edad: "",
          tamaño: "Mediano",
          descripcion: "",
          estado: "disponible",
        });
        setPhotos([]);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
      onSuccess?.();
    } catch (error) {
      toast.error(error.message || "Error inesperado");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    if (!editingAnimal) return;
    toast.custom((t) => (
      <div className="bg-white border border-slate-200 p-6 rounded-[2rem] shadow-2xl flex flex-col gap-4 min-w-[320px]">
        <div className="flex items-start gap-4">
          <div className="bg-red-100 p-3 rounded-2xl">
            <Trash2 className="w-6 h-6 text-red-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-black text-slate-900 text-lg">¿Borrar a {editingAnimal.nombre}?</h3>
            <p className="text-slate-500 text-sm leading-relaxed">Esta acción eliminará permanentemente la ficha.</p>
          </div>
        </div>
        <div className="flex gap-3 mt-2">
          <button 
            onClick={() => { toast.dismiss(t); confirmDeletion(); }} 
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-colors"
          >
            Sí, eliminar
          </button>
          <button 
            onClick={() => toast.dismiss(t)} 
            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-3 rounded-xl transition-colors"
          >
            No, volver
          </button>
        </div>
      </div>
    ), { duration: 6000 });
  };

  const confirmDeletion = async () => {
    setLoading(true);
    try {
      await animalService.delete(editingAnimal.id);
      toast.success("El animal fue eliminado de la lista.");
      onSuccess?.();
    } catch (error) {
      toast.error(error.message || "Error al eliminar");
    } finally {
      setLoading(false);
    }
  };

  const inputClasses =
    "w-full px-4 md:px-6 py-3 md:py-4 bg-white/80 backdrop-blur-md rounded-2xl border border-brand-accent/30 outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10 transition-all placeholder:text-slate-400 text-slate-900 shadow-sm";

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Galería de fotos */}
      <fieldset disabled={loading} className="space-y-3 min-w-0">
        <legend className="text-xs font-black uppercase tracking-widest text-slate-500">Fotos del animal</legend>
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>La primera foto será la portada.</span>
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

      {/* Nombre y Edad */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-4">Nombre</label>
          <input 
            type="text" 
            required 
            placeholder="Ej.: Luna" 
            className={inputClasses} 
            value={formData.nombre} 
            onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} 
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-4">Edad</label>
          <input 
            type="text" 
            required 
            placeholder="Ej.: 2 años" 
            className={inputClasses} 
            value={formData.edad} 
            onChange={(e) => setFormData({ ...formData, edad: e.target.value })} 
          />
        </div>
      </div>

      {/* Tamaño */}
      <div className="flex justify-center">
        <div className="w-full max-w-md space-y-2">
          <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-4">Tamaño</label>
          <select 
            className={inputClasses} 
            value={formData.tamaño} 
            onChange={(e) => setFormData({ ...formData, tamaño: e.target.value })}
          >
            <option value="Pequeño">Pequeño</option>
            <option value="Mediano">Mediano</option>
            <option value="Grande">Grande</option>
          </select>
        </div>
      </div>

      {/* Descripción */}
      <div className="space-y-2">
        <label className="text-xs font-black uppercase tracking-widest text-slate-400 pl-4">Personalidad</label>
        <textarea 
          required 
          rows="4" 
          maxLength={500} 
          placeholder="Contá cómo es el animal…" 
          className={`${inputClasses} resize-none`} 
          value={formData.descripcion} 
          onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} 
        />
      </div>

      {/* Botones */}
      <div className="flex flex-col gap-4">
        <Button 
          type="submit" 
          disabled={loading} 
          className="w-full py-5 text-lg font-black flex justify-center items-center gap-3 rounded-2xl"
        >
          {loading ? <><Loader /><span>Guardando fotos…</span></> : <><Save className="w-5 h-5" /> {editingAnimal ? "Guardar cambios" : "Crear ficha"}</>}
        </Button>
        
        {editingAnimal && (
          <Button 
            type="button" 
            onClick={handleDelete} 
            disabled={loading} 
            className="w-full py-5 text-lg font-black flex justify-center items-center gap-3 rounded-2xl bg-red-50/50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors shadow-none"
          >
            <Trash2 className="w-5 h-5" /> Eliminar animal
          </Button>
        )}
      </div>
    </form>
  );
}