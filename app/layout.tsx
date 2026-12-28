import type { Metadata } from "next";
import "./globals.css";
import FooterLegal from "./components/FooterLegal";

export const metadata: Metadata = {
  title: "사장님공구 | 소상공인 필수 소모품 B2B 공동구매 · 역경매",
  description: "1주일 뒤 쓸 정기 소모품, 뭉쳐서 온라인 평균가보다 더 싸게! 스펙 미달 시 48시간 내 무료 반품 보장.",
  openGraph: {
    title: "사장님공구 | 소상공인 필수 소모품 B2B 공동구매",
    description: "카페·배달매장 필수 소모품, 뭉쳐서 도매 최저가 역경매로 온라인가보다 저렴하게 구매하세요.",
    type: "website",
    locale: "ko_KR",
    siteName: "사장님공구",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body className="bg-slate-50 text-slate-900 antialiased min-h-screen flex flex-col justify-between">
        <div className="flex-1">{children}</div>
        <FooterLegal />
      </body>
    </html>
  );
}
