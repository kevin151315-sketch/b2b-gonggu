"use client";

import { useState } from "react";
import { INITIAL_AUCTIONS, AuctionItem } from "../lib/data";

export default function HomePage() {
  const [category, setCategory] = useState<string>("전체");
  const [selectedItem, setSelectedItem] = useState<AuctionItem | null>(null);
  const [boxes, setBoxes] = useState<number>(3);
  const [bizNumber, setBizNumber] = useState("");
  const [address, setAddress] = useState("");
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeNoReturn, setAgreeNoReturn] = useState(false);
  const [agreeBilling, setAgreeBilling] = useState(false);
  const [joinDone, setJoinDone] = useState(false);

  const [reqProduct, setReqProduct] = useState("");
  const [reqPrice, setReqPrice] = useState("");
  const [reqSent, setReqSent] = useState(false);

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

  const cleanBiz = bizNumber.replace(/[^0-9]/g, "");
  const isBizValid = cleanBiz.length === 10;
  const canSubmit = isBizValid && address.trim().length > 5 && agreePrivacy && agreeNoReturn && agreeBilling;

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
          도매상 간 철저한 비공개 역경매로 최저가를 끌어냅니다. 목표가 이하 낙찰 시에만 자동 결제됩니다.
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
          <span className="text-xs text-slate-500 font-medium">진행 중 {filtered.length}건</span>
        </div>

        {/* 공구 리스트 카드 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const percent = Math.min(100, Math.round((item.currentBoxes / item.targetBoxes) * 100));
            const discount = Math.round(((item.marketPrice - item.targetPrice) / item.marketPrice) * 100);

            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-blue-500 transition">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-bold bg-blue-50 text-blue-700 px-2.5 py-1 rounded-md">
                      {item.category} · {item.region}
                    </span>
                    <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2.5 py-1 rounded-md">
                      {item.deadline}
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
                      <span className="text-xs font-bold text-blue-700">공동구매 목표가</span>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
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

                <button
                  onClick={() => openModal(item)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold py-3 rounded-xl transition"
                >
                  공동구매 참여하기 (무료)
                </button>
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
            placeholder="품목명 (예: 니트릴 장갑 100매, 1회용 앞치마)"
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

      {/* 참여 모달 (페이지 이동 없이 즉시 실행 -> 404 원천 차단) */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            {joinDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">참여 및 자동결제 예약 완료</h3>
                <p className="text-sm text-slate-600">
                  {selectedItem.title} ({boxes}박스) 신청이 완료되었습니다.<br />
                  최저가 낙찰 확정 시 등록된 빌링키로 자동 결제됩니다.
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

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">사업자등록번호 (숫자 10자리)</label>
                  <input
                    type="text"
                    value={bizNumber}
                    onChange={(e) => setBizNumber(e.target.value)}
                    placeholder="예: 1234567890"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                  />
                  {bizNumber && !isBizValid && <p className="text-xs text-red-600 mt-1">숫자 10자리를 입력해 주세요.</p>}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">매장 배송지 주소</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="예: 경남 창원시 의창구 OO로 123"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreePrivacy} onChange={(e) => setAgreePrivacy(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 개인정보 수집 및 배송을 위한 도매상 제3자 제공 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeNoReturn} onChange={(e) => setAgreeNoReturn(e.target.checked)} className="mt-0.5" />
                    <span>[필수] B2B 대량 공동구매 특성상 <strong>단순 변심 반품 불가</strong> 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeBilling} onChange={(e) => setAgreeBilling(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 목표가 이하 낙찰 시 <strong>빌링키 즉시 자동결제</strong> 및 미결제 시 3개월 제한 동의</span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className={`w-full py-3 rounded-xl font-extrabold text-sm transition ${
                    canSubmit ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  빌링키 등록 및 공구 참여 확정
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
