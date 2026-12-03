import { Fingerprint } from "lucide-react";

export function Brand({ className = "" }: { className?: string }) {
  return (
    <div
      className={`inline-flex w-max items-center gap-2.5 text-[20px] font-bold tracking-[-0.7px] ${className}`}
      aria-label="norauth home"
    >
      <span className="grid h-[34px] w-[34px] place-items-center rounded-[11px] bg-[#263a30] text-[#e3eee7]">
        <Fingerprint size={20} strokeWidth={2.2} />
      </span>
      <span>
        norauth<span className="text-[#75917e]">.</span>
      </span>
    </div>
  );
}
