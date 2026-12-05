"use client";

import { useState, useEffect } from "react";
import { INITIAL_AUCTIONS, INITIAL_BIDS, AuctionItem, BidRecord } from "../lib/data";

type UserRole = "buyer" | "vendor";

export default function HomePage() {
  // 이원화 로그인 상태 (기본: 소상공인 로그인 상태, 상단에서 도매상 로그인으로 즉시 전환 테스트 가능)
  const [role, setRole] = useState<UserRole>("buyer");
  const [category, setCategory] = useState<string>("전체");

  // 모달 상태
  const [joinItem, setJoinItem] = useState<AuctionItem | null>(null);
  const [bidItem, setBidItem] = useState<AuctionItem | null>(null);
  const [historyItem, setHistoryItem] = useState<AuctionItem | null>(null);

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

  // 공구/입찰 데이터
  const [bids, setBids] = useState<BidRecord[]>(INITIAL_BIDS);
  const [closedIds, setClosedIds] = useState<string[]>(["pos-paper-79"]);

  // 품목 요청
  const [reqProduct, setReqProduct] = useState("");
  const [reqPrice, setReqPrice] = useState("");
  const [reqSent, setReqSent] = useState(false);

  useEffect(() => {
    const savedBids = localStorage.getItem("b2b_bids_v2");
    const savedClosed = localStorage.getItem("b2b_closed_v2");
    if (savedBids) setBids(JSON.parse(savedBids));
    if (savedClosed) setClosedIds(JSON.parse(savedClosed));
  }, []);

  const filtered = category === "전체"
    ? INITIAL_AUCTIONS
    : INITIAL_AUCTIONS.filter((item) => item.category === category);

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
    if (!canJoinSubmit) return;
    setJoinDone(true);
  };

  const handleVendorBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidItem || !canBidSubmit) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

    const newRecord: BidRecord = {
      auctionId: bidItem.id,
      vendorName: "(주)인증도매상(로그인계정)",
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
    <div className="space-y-6">
      {/* 이원화 로그인 전환 바 */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 sm:p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm">
          <span className={`w-2.5 h-2.5 rounded-full ${role === "buyer" ? "bg-blue-600" : "bg-orange-500"}`} />
          <span className="font-bold text-slate-800">
            현재 로그인: {role === "buyer" ? "소상공인 회원 (카페 OO)" : "승인된 도매상 회원 ((주)인증도매상)"}
          </span>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setRole("buyer")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-extrabold transition ${
              role === "buyer" ? "bg-blue-600 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            소상공인 로그인
          </button>
          <button
            onClick={() => setRole("vendor")}
            className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-extrabold transition ${
              role === "vendor" ? "bg-orange-500 text-white shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            도매상 로그인
          </button>
        </div>
      </div>

      {/* 히어로 배너 */}
      <section className={`rounded-2xl p-6 sm:p-8 shadow-sm text-white transition ${role === "buyer" ? "bg-slate-900" : "bg-slate-800 border-2 border-orange-500/40"}`}>
        <span className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${role === "buyer" ? "bg-blue-600/20 text-blue-300" : "bg-orange-500/20 text-orange-300"}`}>
          {role === "buyer" ? "소상공인 전용 · 무료 참여 · 품질 스펙 보증" : "승인 도매상 전용 · 블라인드 역경매 입찰"}
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight mb-2">
          {role === "buyer" ? (
            <>소상공인 필수 소모품,<br className="sm:hidden" /> 단체 역경매로 최대 28% 절감</>
          ) : (
            <>영업비 0원으로 수백 박스 확정 물량,<br className="sm:hidden" /> 비공개 최저가로 낙찰받으세요</>
          )}
        </h1>
        <p className="text-slate-300 text-sm sm:text-base">
          {role === "buyer"
            ? "진행 중 입찰가는 100% 비공개로 담합을 막고, 낙찰 즉시 전체 입찰 내역과 낙찰 도매상 정보를 투명하게 공개합니다."
            : "타 도매상의 입찰가는 철저히 비공개됩니다. 낙찰 시에만 참여 소상공인에게 귀사의 사업자 정보가 공개됩니다."}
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
                  <p className="text-xs text-slate-500 mb-2">{item.spec} · 최소 {item.moq}박스</p>

                  {/* 품질 하향 평준화 방지: 물리적 스펙 배지 */}
                  <div className="text-[11px] font-semibold text-slate-700 bg-slate-100 rounded-lg px-2.5 py-1.5 mb-3">
                    🛡️ 품질 기준: {item.qualityStandard}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3.5 mb-3 space-y-1.5">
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

                  {/* 1단계 차등 공개: 진행 중엔 입찰 건수만 노출 */}
                  {!isClosed && (
                    <div className="text-xs font-bold text-indigo-700 bg-indigo-50 rounded-lg px-3 py-2 mb-3 flex items-center justify-between">
                      <span>🔒 비공개 역경매 진행 중</span>
                      <span>인증 도매상 {itemBids.length}곳 입찰</span>
                    </div>
                  )}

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

                {/* 역할별 버튼 자동 전환 */}
                {isClosed ? (
                  <button
                    onClick={() => setHistoryItem(item)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold py-3 rounded-xl transition"
                  >
                    낙찰 결과 & 전체 입찰 내역 보기 ({itemBids.length}건)
                  </button>
                ) : role === "buyer" ? (
                  <button
                    onClick={() => openJoinModal(item)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold py-3 rounded-xl transition"
                  >
                    공동구매 참여하기
                  </button>
                ) : (
                  <button
                    onClick={() => openBidModal(item)}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-extrabold py-3 rounded-xl transition"
                  >
                    비공개 입찰 신청하기
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 소상공인 전용: 신규 소모품 공구 요청 */}
      {role === "buyer" && (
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
      )}

      {/* 1. 소상공인 참여 모달 */}
      {joinItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            {joinDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">공동구매 참여 예약 완료</h3>
                <p className="text-sm text-slate-600">
                  {joinItem.title} ({boxes}박스) 신청이 완료되었습니다.<br />
                  낙찰 확정 시 최종 낙찰 도매상의 사업자 정보와 전체 입찰 내역이 공개됩니다.
                </p>
                <button onClick={() => setJoinItem(null)} className="bg-slate-900 text-white text-sm font-bold px-6 py-3 rounded-xl">
                  닫기
                </button>
              </div>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-blue-600">{joinItem.region}</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{joinItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setJoinItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-800">로그인된 사업자 정보 자동 연동</p>
                    <p className="mt-0.5">사업자번호·배송지·빌링키가 계정에서 자동 적용됩니다.</p>
                  </div>
                  <span className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded shrink-0">인증됨</span>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 space-y-2">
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
                    <span>[필수] B2B 대량 공동구매 특성상 <strong>단순 변심 반품 불가</strong> 동의 (단, 스펙 미달 불량 시 100% 무료 반품)</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeBilling} onChange={(e) => setAgreeBilling(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 목표가 이하 낙찰 시 <strong>등록된 빌링키 즉시 자동결제</strong> 동의</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canJoinSubmit}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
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

      {/* 2. 도매상 전용 비공개 입찰 신청 모달 */}
      {bidItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            {bidDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">비공개 입찰 접수 완료</h3>
                <p className="text-sm text-slate-600">
                  제안하신 단가({Number(bidPrice).toLocaleString()}원)가 암호화되어 접수되었습니다.<br />
                  마감 전까지 타 업체에 절대 공개되지 않습니다.
                </p>
                <button onClick={() => setBidItem(null)} className="bg-slate-900 text-white text-sm font-bold px-6 py-3 rounded-xl">
                  확인
                </button>
              </div>
            ) : (
              <form onSubmit={handleVendorBid} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-0.5 rounded">도매상 비공개 입찰</span>
                    <h3 className="text-lg font-extrabold text-slate-900 mt-1">{bidItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setBidItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-1">
                  <p className="font-bold text-slate-800">📦 현재 취합 물량: {bidItem.currentBoxes}박스 ({bidItem.region})</p>
                  <p className="text-slate-600">🛡️ 필수 품질 기준: <strong>{bidItem.qualityStandard}</strong></p>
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

                {/* 도매상 필수 법적·품질 동의 체크박스 */}
                <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-3.5 space-y-2.5 text-xs">
                  <p className="font-bold text-orange-900">입찰 필수 동의 (미동의 시 입찰 불가)</p>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeVendorDisclosure} onChange={(e) => setAgreeVendorDisclosure(e.target.checked)} className="mt-0.5" />
                    <span>[필수] <strong>낙찰 시 당사의 사업자 정보(상호·사업자번호·연락처)가 참여 소상공인에게 공개</strong>됨에 동의합니다. (미낙찰 시 익명 마스킹 처리)</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeQualityPenalty} onChange={(e) => setAgreeQualityPenalty(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 명시된 <strong>품질 스펙 미달 상품 납품 시 전량 반품 및 왕복 배송비 전액 부담</strong>에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeEscrowFee} onChange={(e) => setAgreeEscrowFee(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 낙찰 중개수수료 4% 차감 및 소상공인 구매확정 후 PG사 에스크로 정산에 동의합니다.</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canBidSubmit}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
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

      {/* 3. 낙찰 완료 공구: 3단계 차등 공개 모달 */}
      {historyItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">낙찰 완료 · 투명 공개</span>
                <h3 className="text-lg font-extrabold text-slate-900 mt-1">{historyItem.title}</h3>
              </div>
              <button onClick={() => setHistoryItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>

            {/* 3단계 공개: 최종 낙찰 도매상 사업자 정보 (전자상거래법 제20조 면책) */}
            {(() => {
              const sorted = bids.filter((b) => b.auctionId === historyItem.id).sort((a, b) => a.price - b.price);
              const winner = sorted[0];
              if (!winner) return null;
              return (
                <>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-emerald-900 text-sm">🏆 최종 낙찰 공급사 정보 (법적 고지)</span>
                      <span className="bg-emerald-600 text-white px-2 py-0.5 rounded font-bold">{winner.price.toLocaleString()}원</span>
                    </div>
                    <p className="text-slate-700"><strong>상호명:</strong> {winner.vendorName} (사업자번호: {winner.bizNumber})</p>
                    <p className="text-slate-700"><strong>고객센터:</strong> {winner.phone} · <strong>세금계산서 발행 주체</strong></p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">✓ 정시배송 {winner.deliveryRate}</span>
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">★ 평점 {winner.rating}</span>
                      <span className="bg-white border border-emerald-200 text-emerald-800 px-2 py-0.5 rounded font-semibold">누적 납품 {winner.completedCount}회</span>
                    </div>
                  </div>

                  {/* 2단계 공개: 전체 입찰 내역 (미낙찰 업체 마스킹 + 입찰 시각 + 신뢰도) */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-700">전체 비공개 입찰 내역 ({sorted.length}건)</p>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-100 text-slate-700 font-bold">
                          <tr>
                            <th className="p-2.5">순위</th>
                            <th className="p-2.5">도매상 (신뢰도)</th>
                            <th className="p-2.5">제안 단가</th>
                            <th className="p-2.5 text-right">입찰시각</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sorted.map((bid, idx) => (
                            <tr key={idx} className={idx === 0 ? "bg-emerald-50/50 font-bold" : ""}>
                              <td className="p-2.5">{idx === 0 ? "🏆 1위" : `${idx + 1}위`}</td>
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
    </div>
  );
}
