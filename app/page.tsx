import Link from "next/link";
import { INITIAL_AUCTIONS } from "../lib/data";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <span className="inline-block bg-blue-600/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-3">
          사업자 전용 · 무료 참여 · 직거래보다 최대 28% 저렴
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
          혼자 사면 비싼 매장 소모품,<br className="sm:hidden" /> 100곳이 뭉쳐 역경매로 내립니다.
        </h1>
        <p className="text-slate-300 text-sm sm:text-base">
          도매상들이 물량을 따내기 위해 블라인드로 단가를 낮춥니다. 희망가 이하로 낙찰될 때만 자동 결제됩니다.
        </p>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">이번 주 진행 중인 공동구매</h2>
          <span className="text-xs text-slate-500 font-medium">총 {INITIAL_AUCTIONS.length}건 모집 중</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {INITIAL_AUCTIONS.map((item) => {
            const percent = Math.min(100, Math.round((item.currentBoxes / item.targetBoxes) * 100));
            const discount = Math.round(((item.marketPrice - item.targetPrice) / item.marketPrice) * 100);

            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-blue-400 transition">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md">
                      {item.region}
                    </span>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-md">
                      {item.deadline}
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">{item.spec} · 최소 {item.moq}박스</p>

                  <div className="bg-slate-50 rounded-xl p-3 mb-4 space-y-1">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>시중 도매 평균가</span>
                      <span className="line-through">{item.marketPrice.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-blue-700">공동구매 목표가</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          -{discount}%
                        </span>
                        <span className="text-lg font-extrabold text-slate-900">
                          {item.targetPrice.toLocaleString()}원
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-blue-700">{item.storeCount}개 매장 참여 중</span>
                      <span className="text-slate-700">{item.currentBoxes} / {item.targetBoxes}박스 ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-blue-600 h-full rounded-full" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href={`/auction/${item.id}`}
                    className="text-center bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-2.5 rounded-xl transition"
                  >
                    소상공인 참여
                  </Link>
                  <Link
                    href={`/bid/${item.id}`}
                    className="text-center bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold py-2.5 rounded-xl transition"
                  >
                    도매상 입찰
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
