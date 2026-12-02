import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function Field({
  label,
  id,
  type = "text",
  placeholder,
  value,
  onChange,
  autoComplete,
  required = true,
  disabled = false,
  size = "sm",
}: {
  label: string;
  id: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  size?: "sm" | "md";
}) {
  const [visible, setVisible] = useState(false);
  const secret = type === "password";
  return (
    <label className="flex flex-col gap-2" htmlFor={id}>
      <span
        className={`leading-[1.5] font-[650] text-[#38423d] ${size === "md" ? "text-[12px]" : "text-[11px]"}`}
      >
        {label}
      </span>
      <span
        className={`relative flex items-center rounded-lg border border-[#e5e9e6] bg-white transition-[border-color,box-shadow] duration-160 focus-within:border-[#6b8c78] focus-within:shadow-[0_0_0_3px_rgba(75,118,99,0.1)] ${size === "md" ? "h-12" : "h-[47px]"}`}
      >
        <input
          className={`h-full w-full border-0 bg-transparent py-0 text-[#28322d] outline-0 placeholder:text-[#aab1ad] ${size === "md" ? "min-w-0 px-3.5 text-[14px]!" : "px-[13px] text-[12px]!"}`}
          id={id}
          name={id}
          type={secret && visible ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
        />
        {secret && (
          <button
            type="button"
            className="mr-1 grid place-items-center border-0 bg-transparent p-1.75 text-[#909a94]"
            disabled={disabled}
            aria-label={visible ? "Hide password" : "Show password"}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </span>
    </label>
  );
}
