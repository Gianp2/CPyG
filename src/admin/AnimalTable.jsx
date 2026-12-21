import { Edit3, Trash2, PawPrint, CheckCircle2, HeartHandshake, Images } from "lucide-react";
import { getAnimalImages } from "../utils/animalImages";
import { isAvailable } from "../utils/animalStatus";
import { formatDate } from "../lib/utils";

function AnimalIdentity({ animal }) {
  const photos = getAnimalImages(animal);
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#EEF2E9] text-brand-primary sm:h-14 sm:w-14">
        {photos[0] ? <img src={photos[0]} alt={`Foto de ${animal.nombre}`} loading="lazy" className="h-full w-full object-cover" /> : <PawPrint size={21} />}
        {photos.length > 1 && <span className="absolute bottom-1 right-1 flex items-center gap-0.5 rounded-md bg-brand-dark/85 px-1 py-0.5 text-[9px] text-white"><Images size={10} />{photos.length}</span>}
      </div>
      <div className="min-w-0">
        <p className="break-words text-[15px] font-semibold leading-tight text-brand-dark">{animal.nombre || "Sin nombre"}</p>
        <p className="mt-1 text-xs text-[#738176]">{[animal.tamaño, animal.edad, animal.sexo].filter(Boolean).join(" · ") || "Sin detalles"}</p>
      </div>
    </div>
  );
}

function Status({ animal }) {
  const active = isAvailable(animal);
  return <span className={`inline-flex whitespace-nowrap items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${active ? "bg-[#EAF1E6] text-[#3E7042]" : "bg-[#F0F3F6] text-[#526579]"}`}><span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[#588157]" : "bg-[#71849A]"}`} />{active ? "En adopción" : "Adoptado"}</span>;
}

function Actions({ animal, onEdit, onDelete, onStatus, busyId }) {
  const busy = !!busyId;
  const adopted = !isAvailable(animal);
  return (
    <div className="flex flex-wrap items-center justify-start gap-1.5 lg:justify-end">
      <button type="button" disabled={busy} onClick={() => onEdit(animal)} aria-label={`Editar a ${animal.nombre}`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-brand-border px-2.5 text-xs font-medium text-brand-dark hover:bg-brand-light/30 disabled:opacity-50"><Edit3 size={15} /> Editar</button>
      <button type="button" disabled={busy} onClick={() => onStatus(animal)} aria-label={adopted ? `Volver a publicar a ${animal.nombre}` : `Marcar a ${animal.nombre} como adoptado`} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-[#D9E5D5] bg-[#F0F5ED] px-2.5 text-xs font-medium text-[#426A45] hover:border-brand-primary disabled:opacity-50">{adopted ? <HeartHandshake size={15} /> : <CheckCircle2 size={15} />}{adopted ? "Publicar" : "Marcar adoptado"}</button>
      <button type="button" disabled={busy} onClick={() => onDelete(animal)} aria-label={`Eliminar a ${animal.nombre}`} title="Eliminar ficha" className="flex min-h-10 w-10 items-center justify-center rounded-lg text-[#B45555] hover:bg-red-50 disabled:opacity-50"><Trash2 size={17} /></button>
    </div>
  );
}

export default function AnimalTable({ animals, onEdit, onDelete, onStatus, busyId }) {
  const handlers = { onEdit, onDelete, onStatus, busyId };
  return (
    <>
      <div className="divide-y divide-brand-border/60 lg:hidden">
        {animals.map((animal) => (
          <article key={animal.id} className="px-4 py-4 sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <AnimalIdentity animal={animal} />
              <Status animal={animal} />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[#78877A]">{formatDate(animal.fechaCreacion) || "Sin fecha"}</p>
              <Actions animal={animal} {...handlers} />
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left">
          <thead className="bg-[#F7F8F4] text-xs font-semibold text-[#6E7E70]">
            <tr><th scope="col" className="px-5 py-3">Animal</th><th scope="col" className="px-3 py-3">Estado</th><th scope="col" className="px-3 py-3">Fecha de alta</th><th scope="col" className="px-5 py-3 text-right">Acciones</th></tr>
          </thead>
          <tbody className="divide-y divide-brand-border/60">
            {animals.map((animal) => (
              <tr key={animal.id} className="hover:bg-[#FAFBF8]">
                <td className="px-5 py-3.5"><AnimalIdentity animal={animal} /></td>
                <td className="px-3 py-3.5"><Status animal={animal} /></td>
                <td className="px-3 py-3.5 text-xs text-[#78877A]">{formatDate(animal.fechaCreacion) || "Sin fecha"}</td>
                <td className="px-5 py-3.5"><Actions animal={animal} {...handlers} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
