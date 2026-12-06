"use client";

import { useState, useEffect } from "react";
import { INITIAL_AUCTIONS, INITIAL_BIDS, AuctionItem, BidRecord } from "../lib/data";

type UserRole = "buyer" | "vendor";

export default function HomePage() {
  const [role, setRole] = useState<UserRole>("buyer");
  const [category, setCategory] = useState<string>("전체");

  // 공구/입찰 데이터 (실제 참여 시 매장 수와 박스 수 자동 반영)
  const [auctions, setAuctions] = useState<AuctionItem[]>(INITIAL_AUCTIONS);
  const [bids, setBids] = useState<BidRecord[]>(INITIAL_BIDS);
  const [closedIds, setClosedIds] = useState<string[]>(["pos-paper-79"]);

  // 모달 상태
  const [joinItem, setJoinItem] = useState<AuctionItem | null>(null);
  const [bidItem, setBidItem] = useState<AuctionItem | null>(null);
  const [historyItem, setHistoryItem] = useState<AuctionItem | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // 소상공인 참여 폼
  const [boxes, setBoxes] = useState<number>(3);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeNoReturn, setAgreeNoReturn] = useState(false);
  const [agreeBilling, setAgreeBilling] = useState(false);
  const [joinDone, setJoinDone] = useState(false);

  // 도매상 비공개 입찰 폼
  const [bidPrice, setBidPrice] = useState("");
  const [agreeVendorDisclosure, setAgreeVendorDisclosure] = useState(false);
  const [agreeQualityPenalty, setAgreeQualityPenalty] = useState(false);
  const [agreeEscrowFee, setAgreeEscrowFee] = useState(false);
  const [bidDone, setBidDone] = useState(false);

  // 품목 요청 폼
  const [reqProduct, setReqProduct] = useState("");
  const [reqPrice, setReqPrice] = useState("");
  const [reqSent, setReqSent] = useState(false);

  useEffect(() => {
    const savedAuctions = localStorage.getItem("b2b_auctions_v2");
    const savedBids = localStorage.getItem("b2b_bids_v2");
    const savedClosed = localStorage.getItem("b2b_closed_v2");
    if (savedAuctions) setAuctions(JSON.parse(savedAuctions));
    if (savedBids) setBids(JSON.parse(savedBids));
    if (savedClosed) setClosedIds(JSON.parse(savedClosed));
  }, []);

  // 실시간 자동 계산 1: 전체 참여 매장 수
  const totalParticipatingStores = auctions.reduce((sum, item) => sum + item.storeCount, 0);

  // 실시간 자동 계산 2: 실제 데이터 기반 평균 단가 절감률 (%)
  const avgDiscountRate = (() => {
    if (auctions.length === 0) return "0.0";
    const totalRate = auctions.reduce((sum, item) => {
      const isClosed = closedIds.includes(item.id);
      const itemBids = bids.filter((b) => b.auctionId === item.id).sort((a, b) => a.price - b.price);
      const appliedPrice = isClosed && itemBids[0] ? itemBids[0].price : item.targetPrice;
      const rate = ((item.marketPrice - appliedPrice) / item.marketPrice) * 100;
      return sum + rate;
    }, 0);
    return (totalRate / auctions.length).toFixed(1);
  })();

  const filtered = category === "전체"
    ? auctions
    : auctions.filter((item) => item.category === category);

  const openJoinModal = (item: AuctionItem) => {
    setJoinItem(item);
    setBoxes(item.moq);
    setJoinDone(false);
    setAgreePrivacy(false);
    setAgreeNoReturn(false);
    setAgreeBilling(false);
  };

  const openBidModal = (item: AuctionItem) => {
    setBidItem(item);
    setBidPrice("");
    setBidDone(false);
    setAgreeVendorDisclosure(false);
    setAgreeQualityPenalty(false);
    setAgreeEscrowFee(false);
  };

  const canJoinSubmit = agreePrivacy && agreeNoReturn && agreeBilling;
  const canBidSubmit = Number(bidPrice) > 0 && agreeVendorDisclosure && agreeQualityPenalty && agreeEscrowFee;

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinItem || !canJoinSubmit) return;

    // 실제 참여 시 매장 수(+1)와 누적 박스 수(+boxes) 자동 증가
    const updatedAuctions = auctions.map((a) =>
      a.id === joinItem.id
        ? { ...a, storeCount: a.storeCount + 1, currentBoxes: a.currentBoxes + boxes }
        : a
    );
    setAuctions(updatedAuctions);
    localStorage.setItem("b2b_auctions_v2", JSON.stringify(updatedAuctions));
    setJoinDone(true);
  };

  const handleVendorBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidItem || !canBidSubmit) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

    const newRecord: BidRecord = {
      auctionId: bidItem.id,
      vendorName: "(주)인증도매상",
      maskedName: "(주)인*도매상",
      bizNumber: "609-81-99887",
      phone: "055-299-0011",
      price: Number(bidPrice),
      timestamp: timeStr,
      deliveryRate: "99.5%",
      rating: "4.9",
      completedCount: 12,
    };

    const updated = [...bids, newRecord];
    setBids(updated);
    localStorage.setItem("b2b_bids_v2", JSON.stringify(updated));
    setBidDone(true);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqProduct.trim()) return;
    setReqSent(true);
    setReqProduct("");
    setReqPrice("");
  };

  return (
    <>
      {/* 상단 통합 네비게이션 바 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <a href="/" className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              사장님공구
            </a>
            <nav className="hidden md:flex items-center gap-1">
              <button
                onClick={() => setCategory("전체")}
                className="px-3 py-2 text-sm font-bold text-slate-900 rounded-lg hover:bg-slate-100 transition"
              >
                진행 중인 공구
              </button>
              <button
                onClick={() => { setReqSent(false); setShowRequestModal(true); }}
                className="px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition flex items-center gap-1"
              >
                <span>+ 원하는 품목 요청</span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => { setReqSent(false); setShowRequestModal(true); }}
              className="md:hidden text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg"
            >
              + 품목요청
            </button>

            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/80">
              <button
                onClick={() => setRole("buyer")}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  role === "buyer"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${role === "buyer" ? "bg-blue-600" : "bg-slate-300"}`} />
                <span className="hidden sm:inline">카페 OO (소상공인)</span>
                <span className="sm:hidden">소상공인</span>
              </button>
              <button
                onClick={() => setRole("vendor")}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  role === "vendor"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${role === "vendor" ? "bg-orange-500" : "bg-slate-300"}`} />
                <span className="hidden sm:inline">(주)인증도매상 (도매)</span>
                <span className="sm:hidden">도매상</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* 슬림 요약 배너 (실시간 자동 계산 지표 적용) */}
        <section className="bg-slate-900 text-white rounded-2xl px-6 py-5 sm:px-8 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${role === "buyer" ? "bg-blue-500/20 text-blue-300" : "bg-orange-500/20 text-orange-300"}`}>
                {role === "buyer" ? "소상공인 전용 · 무료 참여" : "승인 도매상 전용 · 블라인드 입찰"}
              </span>
              <span className="text-xs text-slate-400">
                {role === "buyer" ? "카페 OO님 환영합니다" : "(주)인증도매상님 환영합니다"}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {role === "buyer"
                ? "매장 필수 소모품, 뭉쳐서 역경매로 단가를 낮추세요"
                : "영업비 없이 확정된 대량 물량, 비공개 최저가로 낙찰받으세요"}
            </h1>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 border-slate-800 pt-3 md:pt-0 shrink-0">
            <div>
              <p className="text-[11px] text-slate-400">실시간 참여 매장</p>
              <p className="text-lg font-extrabold text-white">{totalParticipatingStores.toLocaleString()}곳</p>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <p className="text-[11px] text-slate-400">평균 단가 절감</p>
              <p className="text-lg font-extrabold text-emerald-400">{avgDiscountRate}%</p>
            </div>
          </div>
        </section>

        {/* 필터 바 */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex gap-1.5 overflow-x-auto">
            {["전체", "카페", "배달음식점", "매장공통"].map((tab) => (
              <button
                key={tab}
                onClick={() => setCategory(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${
                  category === tab
                    ? "bg-slate-900 text-white"
                    : "text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-400 shrink-0">총 {filtered.length}개 품목</span>
        </div>

        {/* 공구 카드 그리드 (지역 표기 제외) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => {
            const isClosed = closedIds.includes(item.id);
            const itemBids = bids.filter((b) => b.auctionId === item.id).sort((a, b) => a.price - b.price);
            const winningPrice = itemBids[0]?.price ?? item.targetPrice;
            const displayPrice = isClosed ? winningPrice : item.targetPrice;
            const percent = isClosed ? 100 : Math.min(100, Math.round((item.currentBoxes / item.targetBoxes) * 100));
            const discount = Math.round(((item.marketPrice - displayPrice) / item.marketPrice) * 100);

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl p-6 flex flex-col justify-between border transition-all duration-200 ${
                  isClosed
                    ? "border-slate-200 bg-slate-50/50"
                    : "border-slate-200/90 hover:border-blue-500 hover:shadow-md"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-500">{item.category}</span>
                    <span className={`font-bold px-2.5 py-0.5 rounded-full ${isClosed ? "bg-emerald-100 text-emerald-700" : "bg-orange-50 text-orange-600"}`}>
                      {isClosed ? "낙찰 완료" : item.deadline}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-base sm:text-lg text-slate-900 leading-snug mb-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500">{item.spec} · 최소 {item.moq}박스</p>
                    <p className="text-[11px] text-slate-600 mt-2 bg-slate-100/80 px-2.5 py-1.5 rounded-lg">
                      품질 보증: {item.qualityStandard}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                      <span>{isClosed ? "최종 낙찰가 (박스당)" : "목표 공동구매가 (박스당)"}</span>
                      <span className="line-through">시중가 {item.marketPrice.toLocaleString()}원</span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                        {displayPrice.toLocaleString()}<span className="text-sm font-bold ml-0.5">원</span>
                      </span>
                      <span className="text-sm font-extrabold text-blue-600">
                        {discount}% 절감
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${isClosed ? "bg-emerald-500" : "bg-blue-600"}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{item.storeCount}곳 참여 ({item.currentBoxes}/{item.targetBoxes}박스)</span>
                      {!isClosed && (
                        <span className="text-slate-500 font-medium">🔒 입찰 {itemBids.length}곳</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  {isClosed ? (
                    <button
                      onClick={() => setHistoryItem(item)}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold py-3 rounded-xl transition"
                    >
                      낙찰 결과 · 전체 입찰 내역 ({itemBids.length}건)
                    </button>
                  ) : role === "buyer" ? (
                    <button
                      onClick={() => openJoinModal(item)}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 rounded-xl transition"
                    >
                      공동구매 참여하기
                    </button>
                  ) : (
                    <button
                      onClick={() => openBidModal(item)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold py-3 rounded-xl transition"
                    >
                      비공개 입찰 신청하기
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* 모달 1: 상단 메뉴 '원하는 품목 요청' */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-extrabold text-slate-900">원하시는 소모품 개설 요청</h3>
              <button onClick={() => setShowRequestModal(false)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>
            {reqSent ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <p className="text-sm font-bold text-slate-800">품목 개설 요청이 접수되었습니다!</p>
                <p className="text-xs text-slate-500">동일 품목 수요가 모이면 다음 주 역경매로 오픈하고 알림을 드립니다.</p>
                <button onClick={() => setShowRequestModal(false)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">
                  확인
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <p className="text-xs text-slate-500 leading-relaxed">
                  매장에서 매달 쓰시는 소모품과 현재 구매 단가를 남겨주시면, 다른 사장님들의 수요를 모아 최저가 역경매를 열어드립니다.
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">요청 소모품명 및 규격</label>
                  <input
                    type="text"
                    value={reqProduct}
                    onChange={(e) => setReqProduct(e.target.value)}
                    placeholder="예: 니트릴 장갑 100매 (M사이즈)"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">현재 구매 중인 단가 (선택)</label>
                  <input
                    type="text"
                    value={reqPrice}
                    onChange={(e) => setReqPrice(e.target.value)}
                    placeholder="예: 박스당 45,000원"
                    className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 rounded-xl transition">
                  공구 개설 요청하기
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 2: 소상공인 참여 (지역 표기 제거) */}
      {joinItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            {joinDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">공동구매 참여 예약 완료</h3>
                <p className="text-sm text-slate-600">
                  {joinItem.title} ({boxes}박스) 신청이 완료되었습니다.<br />
                  실시간 참여 매장 수와 누적 수량에 즉시 반영되었습니다.
                </p>
                <button onClick={() => setJoinItem(null)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">
                  확인
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-blue-600">{joinItem.category}</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{joinItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setJoinItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">카페 OO (로그인 계정 자동 연동)</p>
                    <p className="mt-0.5">사업자번호·배송지·빌링키가 자동 적용됩니다.</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded shrink-0">인증됨</span>
                </div>

                <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-800">주문 수량 (최소 {joinItem.moq}박스)</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setBoxes(Math.max(joinItem.moq, boxes - 1))} className="w-8 h-8 bg-white rounded-lg border font-bold">-</button>
                      <span className="w-12 text-center font-extrabold">{boxes}박스</span>
                      <button type="button" onClick={() => setBoxes(boxes + 1)} className="w-8 h-8 bg-white rounded-lg border font-bold">+</button>
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 pt-2 border-t border-blue-200/60">
                    <span>이번 예상 결제액</span>
                    <span className="font-extrabold text-slate-900 text-sm">{(boxes * joinItem.targetPrice).toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-xs font-bold text-emerald-700">
                    <span>매달 이용 시 연간 예상 절감액</span>
                    <span>약 {((joinItem.marketPrice - joinItem.targetPrice) * boxes * 12).toLocaleString()}원 절약</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreePrivacy} onChange={(e) => setAgreePrivacy(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 배송을 위한 낙찰 도매상 제3자 정보 제공 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeNoReturn} onChange={(e) => setAgreeNoReturn(e.target.checked)} className="mt-0.5" />
                    <span>[필수] B2B 대량 공동구매 특성상 <strong>단순 변심 반품 불가</strong> 동의 (스펙 미달 불량 시 무료 반품)</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeBilling} onChange={(e) => setAgreeBilling(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 목표가 이하 낙찰 시 <strong>등록된 빌링키 즉시 자동결제</strong> 동의</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canJoinSubmit}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition ${
                    canJoinSubmit ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  원클릭 공구 참여 확정
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 3: 도매상 비공개 입찰 (지역 표기 제거) */}
      {bidItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            {bidDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">비공개 입찰 접수 완료</h3>
                <p className="text-sm text-slate-600">
                  제안하신 단가({Number(bidPrice).toLocaleString()}원)가 암호화되어 접수되었습니다.<br />
                  마감 전까지 타 업체에 절대 공개되지 않습니다.
                </p>
                <button onClick={() => setBidItem(null)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">
                  확인
                </button>
              </div>
            ) : (
              <form onSubmit={handleVendorBid} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-orange-600">도매상 비공개 입찰</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{bidItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setBidItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-1">
                  <p className="font-bold text-slate-800">취합 물량: {bidItem.currentBoxes}박스 ({bidItem.storeCount}개 매장)</p>
                  <p className="text-slate-600">필수 품질 기준: <strong>{bidItem.qualityStandard}</strong></p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    1박스당 제안 단가 (배송비·부가세 포함 / 원)
                  </label>
                  <input
                    type="number"
                    value={bidPrice}
                    onChange={(e) => setBidPrice(e.target.value)}
                    placeholder={`목표가 ${bidItem.targetPrice.toLocaleString()}원 이하 권장`}
                    className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-3.5 space-y-2.5 text-xs">
                  <p className="font-bold text-orange-900">입찰 필수 동의</p>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeVendorDisclosure} onChange={(e) => setAgreeVendorDisclosure(e.target.checked)} className="mt-0.5" />
                    <span>[필수] <strong>낙찰 시 당사의 사업자 정보(상호·사업자번호·연락처)가 참여 소상공인에게 공개</strong>됨에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeQualityPenalty} onChange={(e) => setAgreeQualityPenalty(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 명시된 <strong>품질 스펙 미달 상품 납품 시 전량 반품 및 왕복 배송비 부담</strong>에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeEscrowFee} onChange={(e) => setAgreeEscrowFee(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 낙찰 중개수수료 4% 차감 및 구매확정 후 PG사 에스크로 정산에 동의합니다.</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canBidSubmit}
                  className={`w-full py-3 rounded-xl font-bold text-sm transition ${
                    canBidSubmit ? "bg-orange-500 hover:bg-orange-600 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  비공개 최저가 입찰 제출
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 4: 낙찰 결과 및 3단계 차등 공개 */}
      {historyItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-xs font-bold text-emerald-700">낙찰 완료 · 투명 공개</span>
                <h3 className="text-lg font-extrabold text-slate-900">{historyItem.title}</h3>
              </div>
              <button onClick={() => setHistoryItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>

            {(() => {
              const sorted = bids.filter((b) => b.auctionId === historyItem.id).sort((a, b) => a.price - b.price);
              const winner = sorted[0];
              if (!winner) return null;
              return (
                <>
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-emerald-900 text-sm">최종 낙찰 공급사 (법적 고지)</span>
                      <span className="bg-emerald-600 text-white px-2.5 py-0.5 rounded-full font-bold">{winner.price.toLocaleString()}원</span>
                    </div>
                    <p className="text-slate-700"><strong>상호명:</strong> {winner.vendorName} ({winner.bizNumber})</p>
                    <p className="text-slate-700"><strong>고객센터:</strong> {winner.phone} · 세금계산서 발행 주체</p>
                    <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">정시배송 {winner.deliveryRate}</span>
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">평점 {winner.rating}</span>
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">누적 납품 {winner.completedCount}회</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-700">전체 비공개 입찰 내역 ({sorted.length}건)</p>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-2.5">순위</th>
                            <th className="p-2.5">도매상 (신뢰도)</th>
                            <th className="p-2.5">제안 단가</th>
                            <th className="p-2.5 text-right">입찰시각</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sorted.map((bid, idx) => (
                            <tr key={idx} className={idx === 0 ? "bg-emerald-50/40 font-bold" : ""}>
                              <td className="p-2.5">{idx === 0 ? "1위 (낙찰)" : `${idx + 1}위`}</td>
                              <td className="p-2.5">
                                <div>{idx === 0 ? bid.vendorName : bid.maskedName}</div>
                                <div className="text-[10px] text-slate-500">정시 {bid.deliveryRate} · ★{bid.rating}</div>
                              </td>
                              <td className="p-2.5 font-extrabold text-slate-900">{bid.price.toLocaleString()}원</td>
                              <td className="p-2.5 text-right text-slate-500">{bid.timestamp}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              );
            })()}

            <button onClick={() => setHistoryItem(null)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">
              확인
            </button>
          </div>
        </div>
      )}
    </>
  );
}
