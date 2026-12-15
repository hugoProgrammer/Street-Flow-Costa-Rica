import type { ReactNode } from "react";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";

export default function TiendaLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Cabecera />
      <div className="flex-1">{children}</div>
      <Pie />
    </>
  );
}
