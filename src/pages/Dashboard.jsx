import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, LogOut, Search, X, PawPrint, HeartHandshake, CheckCircle2, ExternalLink, RefreshCw, ChevronLeft, ChevronRight, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { useAnimals } from "../hooks/useAnimals";
import { authService } from "../services/authService";
import { animalService } from "../services/animalService";
import { isAvailable, normalizeAnimalStatus, normalizeSearch } from "../utils/animalStatus";
import Modal from "../components/ui/Modal";
import Loader from "../components/ui/Loader";
import AnimalForm from "../admin/AnimalForm";
import AnimalTable from "../admin/AnimalTable";
import LogoImg from "../img/logo.jpg";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = [
  { value: "all", label: "Todos los estados" },
  { value: "disponible", label: "En adopción" },
  { value: "adoptado", label: "Adoptados" },
];
const controlClass = "min-h-11 rounded-xl border border-brand-border bg-white px-3.5 text-sm text-brand-dark outline-none focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15";

export default function Dashboard() {
  const { animals, loading, error, refresh } = useAnimals();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [formBusy, setFormBusy] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("all");
  const [size, setSize] = useState("all");
  const [page, setPage] = useState(1);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const available = animals.filter(isAvailable).length;
  const stats = [
    { value: "all", label: "Total", count: animals.length, icon: PawPrint },
    { value: "disponible", label: "En adopción", count: available, icon: HeartHandshake },
    { value: "adoptado", label: "Adoptados", count: animals.length - available, icon: CheckCircle2 },
  ];

  const filteredAnimals = useMemo(() => {
    const term = normalizeSearch(searchTerm);
    return animals.filter((animal) =>
      normalizeSearch(animal.nombre).includes(term) &&
      (status === "all" || normalizeAnimalStatus(animal.estado) === status) &&
      (size === "all" || normalizeSearch(animal.tamaño) === normalizeSearch(size))
    );
  }, [animals, searchTerm, status, size]);
  const pageCount = Math.max(1, Math.ceil(filteredAnimals.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleAnimals = filteredAnimals.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = Boolean(searchTerm.trim() || status !== "all" || size !== "all");

  const selectStatus = (value) => { setStatus(value); setPage(1); };
  const clearFilters = () => { setSearchTerm(""); setStatus("all"); setSize("all"); setPage(1); };
  const openForm = (animal = null) => {
    setEditingAnimal(animal);
    setIsModalOpen(true);
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await authService.logout();
      toast.success("Sesión cerrada correctamente.");
      navigate("/", { replace: true });
    } catch {
      toast.error("No se pudo cerrar la sesión.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleDelete = async (animal) => {
    if (busyId) return;
    const result = await Swal.fire({
      title: `¿Eliminar la ficha de ${animal.nombre}?`,
      text: "Esta acción es permanente. Si encontró un hogar, podés marcarlo como adoptado sin perder su ficha.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Eliminar ficha",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#b91c1c",
      cancelButtonColor: "#66766b",
      reverseButtons: true,
    });
    if (!result.isConfirmed) return;
    setBusyId(animal.id);
    try {
      await animalService.delete(animal.id);
      toast.success("Ficha eliminada.");
      await refresh();
    } catch (error) {
      toast.error(error.message || "No se pudo eliminar la ficha.");
    } finally {
      setBusyId(null);
    }
  };

  const handleStatus = async (animal) => {
    if (busyId) return;
    const next = isAvailable(animal) ? "adoptado" : "disponible";
    setBusyId(animal.id);
    try {
      await animalService.updateStatus(animal.id, next);
      toast.success(next === "adoptado" ? "Marcado como adoptado." : "Ficha publicada nuevamente.");
      await refresh();
    } catch (error) {
      toast.error(error.message || "No se pudo cambiar el estado.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F5F6F0] text-brand-dark selection:bg-brand-light selection:text-brand-dark">
      <header className="sticky top-0 z-30 border-b border-brand-border/80 bg-[#F9F8F3]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-20">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <img src={LogoImg} alt="Logo de Como Perros y Gatos" className="h-11 w-11 shrink-0 rounded-xl object-contain mix-blend-multiply sm:h-12 sm:w-12" />
            <div className="min-w-0">
              <p className="truncate font-serif text-[16px] font-semibold leading-tight sm:text-xl">Como Perros &amp; Gatos</p>
              <p className="text-[11px] font-medium text-[#66796B] sm:text-xs">Administración</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
            <a href="/" target="_blank" rel="noopener noreferrer" title="Ver sitio web" aria-label="Ver sitio web" className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-border bg-white px-3 text-sm font-medium transition-colors hover:border-brand-primary hover:text-brand-primary">
              <ExternalLink size={17} /><span className="hidden sm:inline">Ver sitio web</span>
            </a>
            <button type="button" onClick={handleLogout} disabled={loggingOut} title="Cerrar sesión" aria-label="Cerrar sesión" className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-medium text-[#68776B] transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50">
              <LogOut size={18} /><span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-12 pt-7 sm:px-6 sm:pt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Animales</h1>
            <p className="mt-1 text-sm text-[#69796D]">Gestioná las fichas de adopción.</p>
          </div>
          <button type="button" onClick={() => openForm()} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-dark px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-primary sm:px-5">
            <Plus size={19} /> Nuevo animal
          </button>
        </div>

        <div className="mb-6 grid grid-cols-3 gap-2.5 sm:gap-4">
          {stats.map(({ value, label, count, icon: Icon }) => (
            <button key={value} type="button" onClick={() => selectStatus(value)} aria-pressed={status === value} className={`flex min-w-0 flex-col items-start gap-2 rounded-2xl border px-3 py-3 text-left shadow-sm transition-colors sm:flex-row sm:items-center sm:gap-4 sm:p-5 ${status === value ? "border-brand-primary/65 bg-[#EAF0E5]" : "border-brand-border bg-white hover:border-brand-secondary"}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F1F4EC] text-brand-primary sm:h-11 sm:w-11"><Icon size={20} strokeWidth={1.7} /></span>
              <span className="min-w-0">
                <span className="block text-[11px] font-medium leading-tight text-[#66776B] sm:text-sm">{label}</span>
                <span className="mt-1 block text-2xl font-semibold leading-none tabular-nums sm:text-3xl">{loading && animals.length === 0 ? "—" : error && animals.length === 0 ? "—" : count}</span>
              </span>
            </button>
          ))}
        </div>

        <section aria-label="Listado de animales" className="overflow-hidden rounded-3xl border border-brand-border bg-white shadow-[0_6px_30px_rgba(52,78,65,.045)]">
          <div className="border-b border-brand-border/70 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="font-sans text-base font-semibold sm:text-lg">Fichas de animales</h2>
              <button type="button" onClick={refresh} disabled={loading || !!busyId} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-brand-primary hover:bg-brand-light/30 disabled:opacity-50" aria-label="Actualizar listado">
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> <span className="hidden sm:inline">Actualizar</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-[minmax(0,1fr)_170px_150px]">
              <div className="relative col-span-2 lg:col-span-1">
                <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#809183]" />
                <input type="search" aria-label="Buscar animal por nombre" placeholder="Buscá por nombre…" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }} className={`${controlClass} w-full pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden`} />
                {searchTerm && <button type="button" aria-label="Limpiar búsqueda" onClick={() => { setSearchTerm(""); setPage(1); }} className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#69796D] hover:bg-brand-light"><X size={16} /></button>}
              </div>
              <select aria-label="Filtrar por estado" value={status} onChange={(e) => selectStatus(e.target.value)} className={`${controlClass} w-full`}>
                {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
              <select aria-label="Filtrar por tamaño" value={size} onChange={(e) => { setSize(e.target.value); setPage(1); }} className={`${controlClass} w-full`}>
                <option value="all">Todos los tamaños</option>
                {["Pequeño", "Mediano", "Grande"].map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
            {hasFilters && <button type="button" onClick={clearFilters} className="mt-3 text-xs font-semibold text-brand-primary hover:underline">Limpiar filtros</button>}
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center"><Loader /></div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 px-4 text-center">
              <AlertCircle size={28} className="text-amber-600" />
              <p className="font-medium">No se pudieron cargar las fichas.</p>
              <button onClick={refresh} type="button" className="rounded-xl bg-brand-dark px-4 py-2.5 text-sm font-semibold text-white">Reintentar</button>
            </div>
          ) : filteredAnimals.length ? (
            <>
              <AnimalTable animals={visibleAnimals} onEdit={openForm} onDelete={handleDelete} onStatus={handleStatus} busyId={busyId} />
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border/70 p-4 sm:p-5">
                <p className="text-xs text-[#69796D]">Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredAnimals.length)} de {filteredAnimals.length}</p>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Página anterior" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-brand-dark hover:bg-brand-light/30 disabled:opacity-40"><ChevronLeft size={18} /></button>
                  <span className="text-xs text-[#69796D] tabular-nums">{currentPage}/{pageCount}</span>
                  <button type="button" aria-label="Página siguiente" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border text-brand-dark hover:bg-brand-light/30 disabled:opacity-40"><ChevronRight size={18} /></button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="rounded-2xl bg-brand-light/40 p-4 text-brand-primary"><PawPrint size={26} /></div>
              <p className="font-semibold">{hasFilters ? "No encontramos animales con esos filtros." : "Todavía no hay fichas de animales."}</p>
              <button onClick={hasFilters ? clearFilters : () => openForm()} type="button" className="text-sm font-semibold text-brand-primary hover:underline">{hasFilters ? "Limpiar filtros" : "Crear la primera ficha"}</button>
            </div>
          )}
        </section>
        <p className="mt-7 text-center text-xs text-brand-dark/60">Desarrollado por <span className="font-semibold">G. Pasquinelli</span></p>
      </main>

      <Modal isOpen={isModalOpen} busy={formBusy} onClose={() => setIsModalOpen(false)} title={editingAnimal ? "Editar animal" : "Nuevo animal"}>
        <AnimalForm key={editingAnimal?.id || "new"} editingAnimal={editingAnimal} onBusyChange={setFormBusy} onCancel={() => setIsModalOpen(false)} onSuccess={() => { setIsModalOpen(false); refresh(); }} />
      </Modal>
    </div>
  );
}
