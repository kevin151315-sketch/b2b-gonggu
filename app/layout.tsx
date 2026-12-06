import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "사장님공구 | 소상공인 필수 소모품 B2B 공동구매",
  description: "매장 필수 소모품을 단체로 묶어 도매 최저가로 공급받는 사업자 전용 플랫폼",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-[#F8FAFC] text-slate-900 min-h-screen flex flex-col antialiased selection:bg-blue-100">
        <div className="flex-1 flex flex-col">
          {children}
        </div>

        <footer className="bg-white text-slate-500 text-xs border-t border-slate-200 mt-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-2.5 leading-relaxed">
            <div className="flex justify-between items-center">
              <p className="text-slate-900 font-bold text-sm">사장님공구 B2B</p>
              <Link href="/admin" className="text-slate-400 hover:text-slate-700 font-medium transition">
                관리자 페이지
              </Link>
            </div>
            <p>
              [통신판매중개자 고지] 당사는 통신판매중개자이며 통신판매의 당사자가 아닙니다.
              등록된 상품의 품질, 수량, 파손, 배송 지연에 대한 법적 책임은 낙찰된 공급 도매상에 있습니다.
            </p>
            <p>
              [결제 및 정산 보호] 모든 거래 대금은 PG사 파트너 에스크로 시스템을 통해 분리 보관되며,
              소상공인의 구매확정(또는 배송완료 5일 경과) 후 도매상에 정산됩니다.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
