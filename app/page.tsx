"use client";

import { useState, useEffect } from "react";
import { INITIAL_AUCTIONS, INITIAL_BIDS, AuctionItem, BidRecord } from "../lib/data";

export default function HomePage() {
  const [category, setCategory] = useState<string>("전체");
  const [selectedItem, setSelectedItem] = useState<AuctionItem | null>(null);
  const [historyItem, setHistoryItem] = useState<AuctionItem | null>(null);

  const [boxes, setBoxes] = useState<number>(3);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeNoReturn, setAgreeNoReturn] = useState(false);
  const [agreeBilling, setAgreeBilling] = useState(false);
  const [joinDone, setJoinDone] = useState(false);

  const [bids, setBids] = useState<BidRecord[]>(INITIAL_BIDS);
  const [closedIds, setClosedIds] = useState<string[]>(["pos-paper-79"]);

  const [reqProduct, setReqProduct] = useState("");
  const [reqPrice, setReqPrice] = useState("");
  const [reqSent, setReqSent] = useState(false);

  useEffect(() => {
    const savedBids = localStorage.getItem("b2b_bids");
    const savedClosed = localStorage.getItem("b2b_closed");
    if (savedBids) setBids(JSON.parse(savedBids));
    if (savedClosed) setClosedIds(JSON.parse(savedClosed));
  }, []);

  const filtered = category === "전체"
    ? INITIAL_AUCTIONS
    : INITIAL_AUCTIONS.filter((item) => item.category === category);

  const openModal = (item: AuctionItem) => {
    setSelectedItem(item);
    setBoxes(item.moq);
    setJoinDone(false);
    setAgreePrivacy(false);
    setAgreeNoReturn(false);
    setAgreeBilling(false);
  };

  const canSubmit = agreePrivacy && agreeNoReturn && agreeBilling;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setJoinDone(true);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqProduct.trim()) return;
    setReqSent(true);
    setReqProduct("");
    setReqPrice("");
  };

  return (
    <div className="space-y-8">
      {/* 히어로 배너 */}
      <section className="bg-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <span className="inline-block bg-blue-600/20 text-blue-300 text-xs font-semibold px-3 py-1 rounded-full mb-3">
          매달 나가는 고정비, 뭉쳐서 깎으세요
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
          소상공인 필수 소모품,<br className="sm:hidden" /> 단체 역경매로 최대 28% 절감
        </h1>
        <p className="text-slate-300 text-sm sm:text-base">
          진행 중엔 도매상 입찰을 100% 비공개로 유지하고, 낙찰 즉시 전체 입찰 내역을 투명하게 공개합니다.
        </p>
      </section>

      {/* 업종별 필터 탭 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["전체", "카페", "배달음식점", "매장공통"].map((tab) => (
              <button
                key={tab}
                onClick={() => setCategory(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition whitespace-nowrap ${
                  category === tab
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs text-slate-500 font-medium">총 {filtered.length}건</span>
        </div>

        {/* 공구 리스트 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const isClosed = closedIds.includes(item.id);
            const itemBids = bids.filter((b) => b.auctionId === item.id).sort((a, b) => a.price - b.price);
            const winningPrice = itemBids[0]?.price ?? item.targetPrice;
            const displayPrice = isClosed ? winningPrice : item.targetPrice;
            const percent = isClosed ? 100 : Math.min(100, Math.round((item.currentBoxes / item.targetBoxes) * 100));
            const discount = Math.round(((item.marketPrice - displayPrice) / item.marketPrice) * 100);

            return (
              <div key={item.id} className={`bg-white border rounded-2xl p-5 flex flex-col justify-between shadow-sm transition ${isClosed ? "border-emerald-300 bg-emerald-50/20" : "border-slate-200 hover:border-blue-500"}`}>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md">
                      {item.category} · {item.region}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${isClosed ? "bg-emerald-100 text-emerald-800" : "bg-orange-50 text-orange-600"}`}>
                      {isClosed ? "낙찰 완료" : item.deadline}
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-1 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 mb-4">{item.spec} · 최소 {item.moq}박스</p>

                  <div className="bg-slate-50 rounded-xl p-3.5 mb-4 space-y-1.5">
                    <div className="flex justify-between text-xs text-slate-500">
                      <span>시중 도매 평균가</span>
                      <span className="line-through">{item.marketPrice.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className={`text-xs font-bold ${isClosed ? "text-emerald-700" : "text-blue-700"}`}>
                        {isClosed ? "최종 낙찰 단가" : "공동구매 목표가"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                          -{discount}%
                        </span>
                        <span className="text-lg font-extrabold text-slate-900">
                          {displayPrice.toLocaleString()}원
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-blue-700">{item.storeCount}개 매장 참여</span>
                      <span className="text-slate-700">{item.currentBoxes} / {item.targetBoxes}박스 ({percent}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${isClosed ? "bg-emerald-500" : "bg-blue-600"}`} style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>

                {isClosed ? (
                  <button
                    onClick={() => setHistoryItem(item)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold py-3 rounded-xl transition"
                  >
                    전체 입찰 내역 투명 공개 ({itemBids.length}건)
                  </button>
                ) : (
                  <button
                    onClick={() => openModal(item)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold py-3 rounded-xl transition"
                  >
                    공동구매 참여하기 (무료)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 신규 소모품 공구 요청 섹션 */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-extrabold text-slate-900 mb-1">원하시는 소모품이 없나요?</h2>
        <p className="text-xs sm:text-sm text-slate-500 mb-4">
          매장에서 매달 쓰시는 품목과 현재 단가를 남겨주시면, 수요를 모아 다음 주 역경매를 열어드립니다.
        </p>
        <form onSubmit={handleRequestSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={reqProduct}
            onChange={(e) => setReqProduct(e.target.value)}
            placeholder="품목명 (예: 니트릴 장갑 100매)"
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
          />
          <input
            type="text"
            value={reqPrice}
            onChange={(e) => setReqPrice(e.target.value)}
            placeholder="현재 구매 단가 (예: 박스당 45,000원)"
            className="border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
          />
          <button type="submit" className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold py-2.5 rounded-xl transition">
            공구 개설 요청하기
          </button>
        </form>
        {reqSent && (
          <p className="text-xs font-bold text-emerald-600 mt-3">
            ✓ 요청이 접수되었습니다! 동일 품목 요청이 모이면 알림으로 안내해 드립니다.
          </p>
        )}
      </section>

      {/* 1. 참여 모달 (사업자번호·배송지 입력 제거 -> 로그인 계정 자동 연동 표시) */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            {joinDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">참여 및 자동결제 예약 완료</h3>
                <p className="text-sm text-slate-600">
                  {selectedItem.title} ({boxes}박스) 신청이 완료되었습니다.<br />
                  낙찰 확정 시 전체 입찰 내역과 함께 알림톡으로 안내됩니다.
                </p>
                <button onClick={() => setSelectedItem(null)} className="bg-slate-900 text-white text-sm font-bold px-6 py-3 rounded-xl">
                  닫기
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-blue-600">{selectedItem.region}</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{selectedItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                {/* 로그인 계정 자동 연동 안내 */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">로그인된 사업자 정보로 자동 접수</p>
                    <p className="mt-0.5">사업자번호 및 매장 배송지는 회원 정보에서 자동 연동됩니다.</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded shrink-0">인증됨</span>
                </div>

                {/* 수량 및 연간 절감액 계산기 */}
                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">주문 수량 (최소 {selectedItem.moq}박스)</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setBoxes(Math.max(selectedItem.moq, boxes - 1))} className="w-8 h-8 bg-white rounded-lg border font-bold">-</button>
                      <span className="w-12 text-center font-extrabold">{boxes}박스</span>
                      <button type="button" onClick={() => setBoxes(boxes + 1)} className="w-8 h-8 bg-white rounded-lg border font-bold">+</button>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 pt-2 border-t border-blue-200/60">
                    <span>이번 예상 결제액</span>
                    <span className="font-extrabold text-slate-900 text-sm">{(boxes * selectedItem.targetPrice).toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-emerald-700">
                    <span>매달 이용 시 연간 예상 절감액</span>
                    <span>약 {((selectedItem.marketPrice - selectedItem.targetPrice) * boxes * 12).toLocaleString()}원 절약</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreePrivacy} onChange={(e) => setAgreePrivacy(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 배송을 위한 낙찰 도매상 제3자 정보 제공 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeNoReturn} onChange={(e) => setAgreeNoReturn(e.target.checked)} className="mt-0.5" />
                    <span>[필수] B2B 대량 공동구매 특성상 <strong>단순 변심 반품 불가</strong> 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeBilling} onChange={(e) => setAgreeBilling(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 목표가 이하 낙찰 시 <strong>등록된 빌링키 즉시 자동결제</strong> 동의</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
                    canSubmit ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  원클릭 공구 참여 확정
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 2. 낙찰 완료 공구: 전체 입찰 내역 투명 공개 모달 */}
      {historyItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">낙찰 완료 · 전체 입찰 공개</span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">{historyItem.title}</h3>
              </div>
              <button onClick={() => setHistoryItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>

            <p className="text-xs text-slate-500">
              공정한 역경매를 위해 진행 중 비공개로 접수된 도매상 전체 입찰 내역을 공개합니다. (미낙찰 업체 상호는 영업비밀 보호를 위해 익명 처리)
            </p>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-100 text-slate-700 font-bold">
                  <tr>
                    <th className="p-3">순위</th>
                    <th className="p-3">입찰 도매상</th>
                    <th className="p-3">제안 단가</th>
                    <th className="p-3 text-right">결과</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bids
                    .filter((b) => b.auctionId === historyItem.id)
                    .sort((a, b) => a.price - b.price)
                    .map((bid, idx) => (
                      <tr key={idx} className={idx === 0 ? "bg-emerald-50/70 font-bold" : ""}>
                        <td className="p-3">{idx + 1}위</td>
                        <td className="p-3">{idx === 0 ? `낙찰 도매상 (최저가)` : `참여 도매상 ${String.fromCharCode(65 + idx)}`}</td>
                        <td className="p-3 font-extrabold text-slate-900">{bid.price.toLocaleString()}원</td>
                        <td className="p-3 text-right">
                          {idx === 0 ? (
                            <span className="bg-emerald-600 text-white text-xs px-2 py-0.5 rounded font-bold">최종 낙찰</span>
                          ) : (
                            <span className="text-slate-400 text-xs">미낙찰</span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <button onClick={() => setHistoryItem(null)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
