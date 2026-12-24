export default function AnimalSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-full flex-col rounded-[24px] border border-[#E3E8DF] bg-white p-2 shadow-sm motion-safe:animate-pulse">
      <div className="aspect-square w-full rounded-[18px] bg-[#E8EEE4]" />
      <div className="space-y-3 px-3 pb-3 pt-4 sm:px-4 sm:pb-4">
        <div className="h-7 w-2/3 rounded-lg bg-[#E8EEE4]" />
        <div className="h-4 w-3/4 rounded-lg bg-[#EEF2E9]" />
        <div className="space-y-2"><div className="h-3 w-full rounded bg-[#EEF2E9]" /><div className="h-3 w-4/5 rounded bg-[#EEF2E9]" /></div>
        <div className="h-12 rounded-[14px] bg-[#EDF2E9]" />
      </div>
    </div>
  );
}
