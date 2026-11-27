import type { Metadata } from "next";
import { Saira } from "next/font/google";
import "./globals.css";
import { DemoProvider } from "@/lib/store";
import { DemoBar } from "@/components/DemoBar";
import { ruta } from "@/lib/ruta";

// Saira: la tipografía de la web oficial de la Expo
const saira = Saira({ variable: "--font-saira", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "Demo · Charlas técnicas · Expo Agroindustrial Oberá 2027",
  description: "Demo guiada del sistema de inscripción a charlas técnicas (datos ficticios).",
  robots: { index: false, follow: false },
  icons: { icon: ruta("/marca/logo-circulo.png") },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${saira.variable} antialiased`}>
        <DemoProvider>
          <DemoBar />
          {children}
        </DemoProvider>
      </body>
    </html>
  );
}
