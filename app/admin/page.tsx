"use client";

import { useState } from "react";
import { INITIAL_AUCTIONS } from "../../lib/data";

export default function AdminPage() {
  const [statusMsg, setStatusMsg] = useState("");

  const handleAward = (title: string, price: number) => {
    setStatusMsg(`[낙찰 확정 완료] "${title}" 최종 단가 ${price.toLocaleString()}원으로 낙찰 확정 및 참여 매장 일괄 자동결제(빌링키) 트리거가 발송되었습니다.`);
  };

  const handleDownloadCSV = () => {
    const csv = "상호명,사업자번호,품목,수량(박스),배송지\n카페A,123-45-67890,16oz 컵 세트,5,경남 창원시 의창구 101\n카페B,234-56-78901,16oz 컵 세트,10,경남 창원시 성산구 202";
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "b2b_gonggu_delivery_list.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">관리자 대시보드</h1>
          <p className="text-sm text-slate-500">공동구매 마감, 최저가 낙찰 확정 및 도매상 전달용 배송지 추출</p>
        </div>
        <button
          onClick={handleDownloadCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition"
        >
          참여자 배송지 CSV 다운로드
        </button>
      </div>

      {statusMsg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 text-sm font-semibold p-4 rounded-xl">
          {statusMsg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-4">품목명</th>
                <th className="p-4">참여/수량</th>
                <th className="p-4">현재 최저 입찰가</th>
                <th className="p-4 text-right">낙찰 처리</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INITIAL_AUCTIONS.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="p-4 font-bold text-slate-900">{item.title}</td>
                  <td className="p-4 text-slate-600">{item.storeCount}곳 / {item.currentBoxes}박스</td>
                  <td className="p-4 font-extrabold text-blue-600">{item.lowestBid.toLocaleString()}원</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleAward(item.title, item.lowestBid)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg transition"
                    >
                      최저가 낙찰 확정
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
