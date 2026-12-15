import { Providers } from "./providers";
import "./globals.css";

export const metadata = {
  title: "ASGN.IN — Assign. Track. Done.",
  description: "Modern task management and team collaboration platform for Indian SMEs",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <body className="min-h-full font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
