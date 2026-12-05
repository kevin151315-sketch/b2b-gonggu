"use client";

import { useState, useEffect } from "react";
import { INITIAL_AUCTIONS, INITIAL_BIDS, BidRecord } from "../../lib/data";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);

  const [bids, setBids] = useState<BidRecord[]>(INITIAL_BIDS);
  const [closedIds, setClosedIds] = useState<string[]>(["pos-paper-79"]);

  const [newAuctionId, setNewAuctionId] = useState(INITIAL_AUCTIONS[0].id);
  const [newVendor, setNewVendor] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    const savedBids = localStorage.getItem("b2b_bids");
    const savedClosed = localStorage.getItem("b2b_closed");
    if (savedBids) setBids(JSON.parse(savedBids));
    if (savedClosed) setClosedIds(JSON.parse(savedClosed));
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "1513") {
      setIsAuthed(true);
    } else {
      alert("관리자 비밀번호가 일치하지 않습니다.");
    }
  };

  const handleAddBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVendor.trim() || !Number(newPrice)) return;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const updated = [...bids, { auctionId: newAuctionId, vendorName: newVendor, price: Number(newPrice), timestamp: timeStr }];
    setBids(updated);
    localStorage.setItem("b2b_bids", JSON.stringify(updated));
    setNewVendor("");
    setNewPrice("");
  };

  const handleAward = (auctionId: string, title: string, vendor: string, price: number) => {
    const updatedClosed = Array.from(new Set([...closedIds, auctionId]));
    setClosedIds(updatedClosed);
    localStorage.setItem("b2b_closed", JSON.stringify(updatedClosed));
    setStatusMsg(`[낙찰 확정 및 전체 공개 완료] "${title}" → ${vendor} (${price.toLocaleString()}원). 이제 메인 화면에서 전체 입찰 내역이 공개됩니다.`);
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

  if (!isAuthed) {
    return (
      <div className="max-w-sm mx-auto bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mt-10">
        <h1 className="text-lg font-extrabold text-slate-900 mb-2">관리자 전용 (비공개 입찰실)</h1>
        <p className="text-xs text-slate-500 mb-4">진행 중인 도매상 입찰가는 대표자만 열람할 수 있습니다.</p>
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="관리자 비밀번호 입력 (초기: 1513)"
            className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
          />
          <button type="submit" className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-xl text-sm">
            접속하기
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">대표자 전용 관리자 대시보드</h1>
          <p className="text-sm text-slate-500">비공개 입찰가 등록 → 최저가 낙찰 확정 시 메인에 전체 입찰 내역 공개</p>
        </div>
        <button onClick={handleDownloadCSV} className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl">
          참여자 배송지 CSV 다운로드
        </button>
      </div>

      {statusMsg && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 text-sm font-bold p-4 rounded-xl">{statusMsg}</div>
      )}

      {/* 비공개 도매상 입찰가 등록 */}
      <form onSubmit={handleAddBid} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-900">도매상 비공개 입찰가 등록 (대표자 전용)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select value={newAuctionId} onChange={(e) => setNewAuctionId(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2 text-sm">
            {INITIAL_AUCTIONS.map((a) => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </select>
          <input type="text" value={newVendor} onChange={(e) => setNewVendor(e.target.value)} placeholder="도매상 상호명" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="제안 단가 (원)" className="border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          <button type="submit" className="bg-blue-600 text-white font-bold rounded-xl py-2 text-sm">입찰가 기록</button>
        </div>
      </form>

      {/* 품목별 최저가 현황 및 낙찰 */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-4">품목명</th>
                <th className="p-4">누적 입찰</th>
                <th className="p-4">현재 비공개 최저가 (업체명)</th>
                <th className="p-4 text-right">낙찰 및 공개</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {INITIAL_AUCTIONS.map((item) => {
                const isClosed = closedIds.includes(item.id);
                const itemBids = bids.filter((b) => b.auctionId === item.id).sort((a, b) => a.price - b.price);
                const lowest = itemBids[0];
                return (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="p-4 font-bold text-slate-900">{item.title}</td>
                    <td className="p-4 text-slate-600">{itemBids.length}건</td>
                    <td className="p-4 font-extrabold text-blue-600">
                      {lowest ? `${lowest.price.toLocaleString()}원 (${lowest.vendorName})` : "입찰 대기 중"}
                    </td>
                    <td className="p-4 text-right">
                      {isClosed ? (
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg">낙찰 및 공개 완료</span>
                      ) : lowest ? (
                        <button
                          onClick={() => handleAward(item.id, item.title, lowest.vendorName, lowest.price)}
                          className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg"
                        >
                          최저가 낙찰 확정
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
