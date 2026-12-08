"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

interface AuctionRow {
  id: string;
  title: string;
  status: string;
  market_price: number;
}

interface BidRow {
  id: string;
  auction_id: string;
  vendor_name: string;
  price: number;
}

interface ParticipationRow {
  auction_id: string;
  store_name: string;
  biz_number: string;
  boxes: number;
}

interface RequestRow {
  id: string;
  product_name: string;
  current_price: string;
  created_at: string;
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [isAuthed, setIsAuthed] = useState(false);

  const [auctions, setAuctions] = useState<AuctionRow[]>([]);
  const [bids, setBids] = useState<BidRow[]>([]);
  const [participations, setParticipations] = useState<ParticipationRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [statusMsg, setStatusMsg] = useState("");

  const fetchAdminData = useCallback(async () => {
    const [aRes, bRes, pRes, rRes] = await Promise.all([
      supabase.from("auctions").select("id, title, status, market_price").order("created_at", { ascending: true }),
      supabase.from("bids").select("id, auction_id, vendor_name, price").order("price", { ascending: true }),
      supabase.from("participations").select("auction_id, store_name, biz_number, boxes"),
      supabase.from("product_requests").select("*").order("created_at", { ascending: false }),
    ]);
    if (aRes.data) setAuctions(aRes.data);
    if (bRes.data) setBids(bRes.data);
    if (pRes.data) setParticipations(pRes.data);
    if (rRes.data) setRequests(rRes.data);
  }, []);

  useEffect(() => {
    if (isAuthed) fetchAdminData();
  }, [isAuthed, fetchAdminData]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "1513") setIsAuthed(true);
    else alert("관리자 비밀번호가 일치하지 않습니다.");
  };

  const handleAward = async (auctionId: string, title: string, bid: BidRow) => {
    await supabase.from("auctions").update({ status: "closed" }).eq("id", auctionId);
    await supabase.from("bids").update({ is_winner: true }).eq("id", bid.id);
    setStatusMsg(`[DB 낙찰 확정] "${title}" → ${bid.vendor_name} (${bid.price.toLocaleString()}원). 메인 화면에 즉시 공개되었습니다.`);
    fetchAdminData();
  };

  const handleCancel = async (auctionId: string, title: string) => {
    await supabase.from("auctions").update({ status: "cancelled" }).eq("id", auctionId);
    setStatusMsg(`[DB 유찰 처리] "${title}" 공구가 유찰(취소) 처리되었습니다.`);
    fetchAdminData();
  };

  const handleDownloadCSV = () => {
    const header = "공구ID,매장명,사업자번호,수량(박스)\n";
    const rows = participations.map((p) => `${p.auction_id},${p.store_name},${p.biz_number},${p.boxes}`).join("\n");
    const blob = new Blob(["\uFEFF" + header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "b2b_gonggu_participations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-extrabold text-lg text-slate-900">사장님공구 ADMIN (DB 연동)</Link>
          <Link href="/" className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg">← 메인으로</Link>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {!isAuthed ? (
          <div className="max-w-sm mx-auto bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mt-10">
            <h1 className="text-lg font-extrabold text-slate-900 mb-2">관리자 전용 (비공개 입찰실)</h1>
            <form onSubmit={handleLogin} className="space-y-3">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="관리자 비밀번호 (초기: 1513)"
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm"
              />
              <button type="submit" className="w-full bg-slate-900 text-white font-bold py-2.5 rounded-xl text-sm">접속하기</button>
            </form>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">대표자 전용 관리자 대시보드</h1>
                <p className="text-sm text-slate-500">실제 Supabase DB 입찰 현황, 낙찰/유찰 처리 및 참여자 CSV 추출</p>
              </div>
              <button onClick={handleDownloadCSV} className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl">
                실제 참여자 CSV 다운로드 ({participations.length}건)
              </button>
            </div>

            {statusMsg && (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 text-sm font-bold p-4 rounded-xl">{statusMsg}</div>
            )}

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-4">품목명</th>
                      <th className="p-4">입찰 건수</th>
                      <th className="p-4">현재 최저가 (실명)</th>
                      <th className="p-4 text-right">처리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auctions.map((item) => {
                      const itemBids = bids.filter((b) => b.auction_id === item.id);
                      const lowest = itemBids[0];
                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-4 font-bold text-slate-900">{item.title}</td>
                          <td className="p-4 text-slate-600">{itemBids.length}건</td>
                          <td className="p-4 font-extrabold text-blue-600">
                            {lowest ? `${lowest.price.toLocaleString()}원 (${lowest.vendor_name})` : "입찰 대기 중"}
                          </td>
                          <td className="p-4 text-right space-x-2">
                            {item.status === "closed" ? (
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-3 py-1.5 rounded-lg">낙찰 완료</span>
                            ) : item.status === "cancelled" ? (
                              <span className="text-xs font-bold text-slate-500 bg-slate-200 px-3 py-1.5 rounded-lg">유찰됨</span>
                            ) : (
                              <>
                                {lowest && (
                                  <button
                                    onClick={() => handleAward(item.id, item.title, lowest)}
                                    className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 py-2 rounded-lg"
                                  >
                                    최저가 낙찰
                                  </button>
                                )}
                                <button
                                  onClick={() => handleCancel(item.id, item.title)}
                                  className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-3 py-2 rounded-lg"
                                >
                                  유찰
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 소상공인 신규 품목 개설 요청 목록 */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">접수된 신규 품목 개설 요청 ({requests.length}건)</h2>
              {requests.length === 0 ? (
                <p className="text-xs text-slate-400">아직 접수된 요청이 없습니다.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-sm">
                  {requests.map((req) => (
                    <li key={req.id} className="py-2.5 flex justify-between items-center">
                      <span className="font-bold text-slate-800">{req.product_name}</span>
                      <span className="text-xs text-slate-500">현재 단가: {req.current_price}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </main>
    </>
  );
}
