import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "사장님공구 | 소상공인 필수 소모품 B2B 공동구매 역경매",
  description: "매장 필수 소모품을 단체로 묶어 도매상 블라인드 역경매로 최저가에 공급받는 B2B 플랫폼",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col antialiased">
        <header className="sticky top-0 z-50 bg-slate-900 text-white border-b border-slate-800">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link href="/" className="font-extrabold text-lg tracking-tight flex items-center gap-2">
              <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded font-bold">B2B</span>
              사장님공구
            </Link>
            <nav className="flex items-center gap-3 text-xs sm:text-sm font-medium">
              <Link href="/" className="hover:text-blue-400 transition">진행중 공구</Link>
              <Link href="/bid/cup-16oz" className="hover:text-blue-400 transition">도매상 입찰실</Link>
              <Link href="/admin" className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition">관리자</Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 sm:py-8">
          {children}
        </main>

        <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-12">
          <div className="max-w-5xl mx-auto px-4 py-8 space-y-2 leading-relaxed">
            <p className="text-slate-200 font-semibold">사장님공구 B2B 소모품 공동구매 플랫폼</p>
            <p>
              [통신판매중개자 고지] 당사는 통신판매중개자이며 통신판매의 당사자가 아닙니다.
              따라서 등록된 상품의 품질, 수량, 파손, 배송 지연 및 하자 보수에 대한 법적 책임은 낙찰된 공급 도매상에 있습니다.
            </p>
            <p>
              [결제 및 정산 보호] 모든 거래 대금은 PG사 파트너(서브몰) 에스크로 시스템을 통해 안전하게 분리 보관되며,
              소상공인의 구매확정(또는 배송완료 5일 경과) 후 도매상에 정산됩니다.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
