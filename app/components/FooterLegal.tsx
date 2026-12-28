"use client";

import { useState } from "react";

// ★ 사업자번호·주소·오픈채팅 링크가 준비되면 여기만 수정 후 git push 하세요 ★
const BIZ_INFO = {
  serviceName: "사장님공구",
  companyName: "글로벌 우브로",
  ceoName: "이정우",
  bizNumber: "사업자번호 입력 예정",
  mailOrderNumber: "신고 진행 중",
  address: "경상남도 창원시 (사업장 주소 입력 예정)",
  csEmail: "kevin151315@gmail.com",
  kakaoChatUrl: "https://open.kakao.com/",
};

export default function FooterLegal() {
  const [modalType, setModalType] = useState<"terms" | "privacy" | null>(null);

  return (
    <>
      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-5 text-xs text-slate-500 leading-relaxed">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="font-extrabold text-sm text-slate-900">{BIZ_INFO.serviceName} B2B</span>
            <div className="flex items-center gap-4 font-bold text-slate-700">
              <button onClick={() => setModalType("terms")} className="hover:text-blue-600 underline underline-offset-4">이용약관</button>
              <button onClick={() => setModalType("privacy")} className="hover:text-blue-600 underline underline-offset-4">개인정보처리방침</button>
              <a href={BIZ_INFO.kakaoChatUrl} target="_blank" rel="noreferrer" className="hover:text-blue-600">1:1 문의 · 불량 증빙</a>
            </div>
          </div>

          <div className="space-y-1 text-[11px] text-slate-500">
            <p>
              <strong>상호명:</strong> {BIZ_INFO.companyName} | <strong>대표자:</strong> {BIZ_INFO.ceoName} |{" "}
              <strong>사업자등록번호:</strong> {BIZ_INFO.bizNumber} | <strong>통신판매업신고:</strong> {BIZ_INFO.mailOrderNumber}
            </p>
            <p>
              <strong>사업장 소재지:</strong> {BIZ_INFO.address} | <strong>고객센터 이메일:</strong> {BIZ_INFO.csEmail}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-1.5 text-[11px] text-slate-500">
            <p>
              <strong>[통신판매중개자 고지]</strong> 당사는 통신판매중개자이며 통신판매의 당사자가 아닙니다. 등록된 상품의 품질, 수량, 파손, 배송 지연 및 세금계산서 발행에 대한 법적 책임은 낙찰된 공급 도매상에 있습니다.
            </p>
            <p>
              <strong>[비교 가격 및 결제 안내]</strong> 표기된 온라인 평균가는 주요 오픈마켓 동일 규격 판매가를 기준일자에 자체 조사한 참고 가격입니다. 베타 기간 중 물품 대금은 낙찰 확정 시 안내되는 공급사 지정 계좌로 직접 입금되며, 공급사가 세금계산서를 발행합니다.
            </p>
          </div>

          <p className="text-[11px] text-slate-400">© {new Date().getFullYear()} {BIZ_INFO.companyName}. All rights reserved.</p>
        </div>
      </footer>

      <a
        href={BIZ_INFO.kakaoChatUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-40 bg-[#FEE500] hover:bg-[#F5DC00] text-[#191919] font-extrabold text-xs px-4 py-3 rounded-full shadow-lg border border-yellow-400/60 flex items-center gap-2 transition hover:scale-105"
      >
        <span>💬</span>
        <span>카톡 1:1 문의 · 불량접수</span>
      </a>

      {modalType && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="text-base font-extrabold text-slate-900">
                {modalType === "terms" ? "서비스 이용약관 (B2B 중개)" : "개인정보처리방침"}
              </h3>
              <button onClick={() => setModalType(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>
            <div className="overflow-y-auto text-xs text-slate-600 space-y-3 leading-relaxed pr-1">
              {modalType === "terms" ? (
                <>
                  <p><strong>제1조 (목적)</strong> 본 약관은 {BIZ_INFO.companyName}(이하 &quot;플랫폼&quot;)가 운영하는 {BIZ_INFO.serviceName} B2B 소모품 공동구매 및 역경매 중개 서비스의 이용 조건을 규정합니다.</p>
                  <p><strong>제2조 (통신판매중개자의 지위)</strong> 플랫폼은 구매 회원(소상공인)과 판매 회원(도매상) 간의 거래를 중개하는 시스템만 제공하며, 상품의 배송·품질·환불 및 세금계산서 발행의 직접적 책임은 낙찰된 판매 회원에게 있습니다.</p>
                  <p><strong>제3조 (B2B 거래 및 반품 기준)</strong> 사업자 간 거래(B2B)를 원칙으로 하며 단순 변심 반품은 불가합니다. 단, 수령 후 48시간 내 최대 1줄 개봉 상태에서 고지된 품질 기준 미달·파손을 사진 증빙 시 판매 회원 부담으로 무료 반품·교환됩니다.</p>
                  <p><strong>제4조 (도매상 승인 및 제재)</strong> 판매 회원은 사업자등록증 제출 및 플랫폼 승인 후 입찰 가능하며, 허위 입찰·스펙 미달 납품·연락 두절 시 영구 이용 정지됩니다.</p>
                </>
              ) : (
                <>
                  <p><strong>1. 수집 항목</strong> 이메일, 비밀번호, 상호명(매장명), 사업자등록번호, 연락처, 배송지 주소, 도매상 사업자등록증 사본.</p>
                  <p><strong>2. 이용 목적</strong> 회원 확인, 도매상 입찰 자격 심사, 낙찰 결과 안내, 물품 배송 및 세금계산서 발행 지원, 불량/반품 CS 처리.</p>
                  <p><strong>3. 제3자 제공</strong> 공구 낙찰 시 물품 배송 및 세금계산서 발행을 위해 참여 회원의 상호명·사업자번호·연락처·배송지가 해당 공구의 최종 낙찰 도매상에 제공됩니다.</p>
                  <p><strong>4. 보유 기간</strong> 회원 탈퇴 시 지체 없이 파기. 단, 전자상거래법 등 관계 법령에 따라 계약·결제·공급 기록은 5년간 보관합니다.</p>
                  <p><strong>5. 개인정보 보호책임자</strong> {BIZ_INFO.ceoName} ({BIZ_INFO.csEmail})</p>
                </>
              )}
            </div>
            <button onClick={() => setModalType(null)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">확인</button>
          </div>
        </div>
      )}
    </>
  );
}
