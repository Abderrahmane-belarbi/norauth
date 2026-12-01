import { CircleAlert, CircleCheck, Info } from "lucide-react";
import type { ReactNode } from "react";

export type MessageStatus = "error" | "success" | "notice";

type MessageProps = {
  status: MessageStatus;
  message: ReactNode;
  className?: string;
};

const variants = {
  error: {
    className: "border-[#f1ded9] bg-[#fff4f2] text-[#a84e44]",
    icon: CircleAlert,
  },
  success: {
    className: "border-[#dfebe0] bg-[#f0f6f1] text-[#456d50]",
    icon: CircleCheck,
  },
  notice: {
    className: "border-blue-200 bg-blue-50 text-[#2F4A63]",
    icon: Info,
  },
} satisfies Record<MessageStatus, { className: string; icon: typeof Info }>;

export default function Message({
  status,
  message,
  className = "",
}: MessageProps) {
  const variant = variants[status];
  const Icon = variant.icon;

  return (
    <div
      className={`mb-4.5 flex gap-2.5 rounded-[9px] border px-3.5 py-3 text-xs leading-relaxed ${variant.className} ${className}`}
      role={status === "error" ? "alert" : "status"}
      aria-atomic="true"
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 wrap-break-word">{message}</div>
    </div>
  );
}
