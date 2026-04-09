import { ReactNode } from "react";
import { clsx } from "clsx";

export function Card({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return <section className={clsx("rounded-xl border border-slate-100 bg-card p-6 shadow-card dark:border-slate-700 dark:bg-slatecard", className)}>{children}</section>;
}
