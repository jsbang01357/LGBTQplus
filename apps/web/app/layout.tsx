import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "gac-center-ai",
  description: "Gender-affirming care center MVP+ demo scaffold"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <a className="j-skip" href="#main">본문으로 건너뛰기</a>
        {children}
      </body>
    </html>
  );
}
