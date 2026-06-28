import type { InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
};

export const Input = ({ label, className, ...props }: InputProps) => {
  const inputClasses = [
    "w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label className="block text-sm text-slate-200">
      {label && <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">{label}</span>}
      <input className={inputClasses} {...props} />
    </label>
  );
};
