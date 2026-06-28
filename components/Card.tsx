import { clsx } from "clsx";
import type { HTMLAttributes } from "react";

type CardProps = HTMLAttributes<HTMLDivElement> & {
  as?: "div" | "article" | "section";
};

export const Card = ({ as: Component = "div", className, children, ...props }: CardProps) => {
  return (
    <Component
      className={clsx(
        "rounded-[32px] border border-white/10 bg-[#0f121c] shadow-[0_26px_90px_-44px_rgba(0,0,0,0.75)] transition duration-300",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
};
