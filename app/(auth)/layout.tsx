import type { ReactNode } from "react";
import Cabecera from "@/components/Cabecera";
import Pie from "@/components/Pie";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Cabecera />
      <div className="flex-1 bg-humo">{children}</div>
      <Pie />
    </>
  );
}
