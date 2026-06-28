import type { TextareaHTMLAttributes } from "react";

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
};

export const TextArea = ({ label, className, ...props }: TextAreaProps) => {
  return (
    <label className="block text-sm text-slate-200">
      {label && <span className="mb-2 block text-xs uppercase tracking-[0.24em] text-slate-400">{label}</span>}
      <textarea
        className={`w-full rounded-3xl border border-white/10 bg-[#0d111a] px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 focus:border-violet-400/40 focus:ring-2 focus:ring-violet-400/20 ${className ?? ""}`}
        rows={5}
        {...props}
      />
    </label>
  );
};
