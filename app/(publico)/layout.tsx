import { PublicFooter, PublicHeader } from "@/components/PublicHeader";
import { BandejaSeleccion } from "@/components/BandejaSeleccion";

export default function LayoutPublico({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicHeader />
      {children}
      <PublicFooter />
      <BandejaSeleccion />
    </>
  );
}
