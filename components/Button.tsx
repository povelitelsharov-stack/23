import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

const buttonStyles = {
  primary:
    "inline-flex items-center justify-center rounded-2xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition duration-200 transform will-change-transform hover:-translate-y-0.5 hover:scale-[1.01] hover:bg-violet-400 focus:outline-none focus:ring-2 focus:ring-violet-400/50 active:scale-95",
  secondary:
    "inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-100 transition duration-200 transform will-change-transform hover:-translate-y-0.5 hover:scale-[1.01] hover:border-white/20 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/10 active:scale-95",
};

export const Button = ({ variant = "primary", className, ...props }: ButtonProps) => {
  const buttonClasses = [buttonStyles[variant], className].filter(Boolean).join(" ");
  return <button className={buttonClasses} {...props} />;
};
