"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { supabase } from "../../lib/supabase";

interface AuctionRow {
  id: string;
  category: string;
  title: string;
  status: string;
  market_price: number;
  target_price: number;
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

  // 새 공구 등록 폼 상태
  const [showNewForm, setShowNewForm] = useState(false);
  const [newCategory, setNewCategory] = useState("카페");
  const [newTitle, setNewTitle] = useState("");
  const [newSpec, setNewSpec] = useState("");
  const [newQuality, setNewQuality] = useState("");
  const [newMoq, setNewMoq] = useState(3);
  const [newMarketPrice, setNewMarketPrice] = useState("");
  const [newTargetPrice, setNewTargetPrice] = useState("");
  const [newTargetBoxes, setNewTargetBoxes] = useState(500);
  const [newDeadline, setNewDeadline] = useState("이번 주 금요일 18:00 마감");

  const fetchAdminData = useCallback(async () => {
    const [aRes, bRes, pRes, rRes] = await Promise.all([
      supabase.from("auctions").select("id, category, title, status, market_price, target_price").order("created_at", { ascending: false }),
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

  const handleCreateAuction = async (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, "0")}.${String(today.getDate()).padStart(2, "0")}`;
    const newId = `item-${Date.now()}`;

    const { error } = await supabase.from("auctions").insert({
      id: newId,
      category: newCategory,
      title: newTitle,
      spec: newSpec,
      quality_standard: newQuality,
      moq: Number(newMoq),
      market_price: Number(newMarketPrice),
      market_price_date: dateStr,
      target_price: Number(newTargetPrice),
      target_boxes: Number(newTargetBoxes),
      deadline: newDeadline,
      status: "open",
    });

    if (error) {
      alert("공구 등록 실패: " + error.message);
      return;
    }

    setStatusMsg(`[신규 공구 등록 완료] "${newTitle}" 품목이 메인 화면에 즉시 오픈되었습니다.`);
    setShowNewForm(false);
    setNewTitle("");
    setNewSpec("");
    setNewQuality("");
    setNewMarketPrice("");
    setNewTargetPrice("");
    fetchAdminData();
  };

  const handleAward = async (auctionId: string, title: string, bid: BidRow) => {
    await supabase.from("auctions").update({ status: "closed" }).eq("id", auctionId);
    await supabase.from("bids").update({ is_winner: true }).eq("id", bid.id);
    setStatusMsg(`[DB 낙찰 확정] "${title}" → ${bid.vendor_name} (${bid.price.toLocaleString()}원)`);
    fetchAdminData();
  };

  const handleCancel = async (auctionId: string, title: string) => {
    await supabase.from("auctions").update({ status: "cancelled" }).eq("id", auctionId);
    setStatusMsg(`[DB 유찰 처리] "${title}" 공구가 유찰(취소) 처리되었습니다.`);
    fetchAdminData();
  };

  const handleDelete = async (auctionId: string, title: string) => {
    if (!confirm(`"${title}" 공구를 DB에서 완전히 삭제할까요?`)) return;
    const { error } = await supabase.from("auctions").delete().eq("id", auctionId);
    if (error) {
      alert("삭제 실패: " + error.message);
      return;
    }
    setStatusMsg(`[삭제 완료] "${title}" 공구가 삭제되었습니다.`);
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
          <Link href="/" className="font-extrabold text-lg text-slate-900">사장님공구 ADMIN</Link>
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
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-900">대표자 전용 관리자 대시보드</h1>
                <p className="text-sm text-slate-500">새 공구 등록, 입찰 확인, 낙찰/유찰 처리 및 참여자 CSV 추출</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowNewForm(!showNewForm)}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl"
                >
                  {showNewForm ? "등록 창 닫기" : "+ 새 공구 등록"}
                </button>
                <button onClick={handleDownloadCSV} className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-2.5 rounded-xl">
                  참여자 CSV ({participations.length}건)
                </button>
              </div>
            </div>

            {statusMsg && (
              <div className="bg-blue-50 border border-blue-200 text-blue-900 text-sm font-bold p-4 rounded-xl">{statusMsg}</div>
            )}

            {/* 새 공구 등록 폼 */}
            {showNewForm && (
              <form onSubmit={handleCreateAuction} className="bg-white border-2 border-blue-500 rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="text-base font-extrabold text-slate-900">새 공동구매 품목 등록</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">카테고리</label>
                    <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2">
                      <option value="카페">카페</option>
                      <option value="배달음식점">배달음식점</option>
                      <option value="매장공통">매장공통</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">품목명</label>
                    <input type="text" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="예: 14oz 투명 PET 컵 + 뚜껑" className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">규격 / 박스당 수량</label>
                    <input type="text" required value={newSpec} onChange={(e) => setNewSpec(e.target.value)} placeholder="예: 1박스 = 1,000개입 (92파이)" className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">필수 품질 기준 (반품 기준)</label>
                    <input type="text" required value={newQuality} onChange={(e) => setNewQuality(e.target.value)} placeholder="예: 개당 중량 11.5g 이상 · 국내산" className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">쿠팡·네이버 온라인 평균가 (원)</label>
                    <input type="number" required value={newMarketPrice} onChange={(e) => setNewMarketPrice(e.target.value)} placeholder="예: 65000" className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">공구 목표가 (원)</label>
                    <input type="number" required value={newTargetPrice} onChange={(e) => setNewTargetPrice(e.target.value)} placeholder="예: 47000" className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">최소 주문 수량 (MOQ / 박스)</label>
                    <input type="number" required value={newMoq} onChange={(e) => setNewMoq(Number(e.target.value))} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">목표 총 수량 (박스)</label>
                    <input type="number" required value={newTargetBoxes} onChange={(e) => setNewTargetBoxes(Number(e.target.value))} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-600 mb-1">마감 기한 문구</label>
                    <input type="text" required value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm">
                  DB에 새 공구 즉시 오픈하기
                </button>
              </form>
            )}

            {/* 공구 목록 테이블 */}
            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-4">품목명</th>
                      <th className="p-4">입찰</th>
                      <th className="p-4">최저가 (실명)</th>
                      <th className="p-4 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auctions.map((item) => {
                      const itemBids = bids.filter((b) => b.auction_id === item.id);
                      const lowest = itemBids[0];
                      return (
                        <tr key={item.id} className="hover:bg-slate-50">
                          <td className="p-4 font-bold text-slate-900">
                            <span className="text-xs text-slate-400 mr-1.5">[{item.category}]</span>
                            {item.title}
                          </td>
                          <td className="p-4 text-slate-600">{itemBids.length}건</td>
                          <td className="p-4 font-extrabold text-blue-600">
                            {lowest ? `${lowest.price.toLocaleString()}원 (${lowest.vendor_name})` : "입찰 대기"}
                          </td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            {item.status === "closed" ? (
                              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1.5 rounded-lg">낙찰 완료</span>
                            ) : item.status === "cancelled" ? (
                              <span className="text-xs font-bold text-slate-500 bg-slate-200 px-2.5 py-1.5 rounded-lg">유찰됨</span>
                            ) : (
                              <>
                                {lowest && (
                                  <button onClick={() => handleAward(item.id, item.title, lowest)} className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-2.5 py-1.5 rounded-lg">
                                    낙찰
                                  </button>
                                )}
                                <button onClick={() => handleCancel(item.id, item.title)} className="bg-orange-50 hover:bg-orange-100 text-orange-600 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                                  유찰
                                </button>
                              </>
                            )}
                            <button onClick={() => handleDelete(item.id, item.title)} className="bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold px-2.5 py-1.5 rounded-lg">
                              삭제
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 신규 품목 개설 요청 목록 */}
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
