import type { Metadata } from "next";
import "./globals.css";
import AutoReload from "@/components/AutoReload";

export const metadata: Metadata = {
  title: "Concours déguisement 2G2F",
  description: "Visualisez les images de votre Google Drive partagé",
  keywords: ["galerie", "images", "google drive", "diaporama"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className="antialiased min-h-screen bg-gray-50 dark:bg-gray-900">
        <main className="container mx-auto px-4 py-8">
          {children}
        </main>
        <AutoReload />
      </body>
    </html>
  );
}
