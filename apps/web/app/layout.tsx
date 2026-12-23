import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "lgbtq",
  description: "Gender-affirming care knowledge base MVP+ demo"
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
