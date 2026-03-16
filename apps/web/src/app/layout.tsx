import type { Metadata } from "next";
import { Noto_Sans_KR } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import "./globals.css";

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Vivic | Low-Code Editor",
  description: "Modern Schema-Driven Low-Code Editor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning className={notoSansKR.variable}>
      <body className="font-sans antialiased text-[var(--text-primary)] bg-[var(--surface-bg)] transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
