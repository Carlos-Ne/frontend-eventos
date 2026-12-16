// Estrutura comum a todas as telas: fonte, cores e o "provedor" do carrinho.
import type { Metadata } from "next";
import { ReactNode, Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ProvedorCarrinho } from "@/components/layout/ProvedorCarrinho";
import { Carregando } from "@/components/ui/Avisos";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

export const metadata: Metadata = {
  title: "Eventos • Casa São Domingos Sávio",
  description: "Bazar beneficente e apadrinhamento escolar. Educação, fé e oportunidades para um futuro melhor.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${plusJakartaSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ProvedorCarrinho>
          {/* Com "cacheComponents" (modelo do professor), telas que leem a URL
              (useParams/useSearchParams) precisam de um <Suspense> em volta. */}
          <Suspense fallback={<Carregando />}>{children}</Suspense>
        </ProvedorCarrinho>
      </body>
    </html>
  );
}
