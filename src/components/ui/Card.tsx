import { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export default function Card({ children, className = "", ...props }: CardProps) {
  return (
    <div
      className={`bg-surface border border-border rounded-md shadow-[0_1px_3px_rgba(28,25,23,0.06)] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
