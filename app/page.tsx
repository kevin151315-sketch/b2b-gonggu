"use client";

import { useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

interface ProfileRow {
  id: string;
  email: string;
  role: "buyer" | "vendor" | "admin";
  company_name: string;
  biz_number: string;
  phone: string;
  address: string;
  is_approved: boolean;
}

interface AuctionRow {
  id: string;
  category: string;
  title: string;
  spec: string;
  quality_standard: string;
  moq: number;
  market_price: number;
  market_price_date: string;
  target_price: number;
  target_boxes: number;
  deadline: string;
  image_url?: string | null;
  status: string;
}

interface PublicStats {
  total_participations: number;
  part_stats: { auction_id: string; store_count: number; total_boxes: number }[];
  bid_counts: { auction_id: string; bid_count: number }[];
  closed_bids: {
    id: string;
    auction_id: string;
    vendor_name: string;
    masked_name: string;
    biz_number: string;
    phone: string;
    price: number;
    sample_image_url: string | null;
    is_winner: boolean;
    user_id: string | null;
  }[];
}

interface MyParticipation {
  id: string;
  auction_id: string;
  boxes: number;
  created_at: string;
}

interface MyBid {
  id: string;
  auction_id: string;
  price: number;
  is_winner: boolean;
  created_at: string;
}

function maskName(name: string) {
  const trimmed = name.trim();
  if (trimmed.length <= 2) return trimmed[0] + "*";
  return trimmed.slice(0, 2) + "*" + trimmed.slice(3);
}

export default function HomePage() {
  const [category, setCategory] = useState<string>("전체");
  const [loading, setLoading] = useState(true);

  // 로그인 및 회원 프로필 상태
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  // 공구 및 집계 데이터
  const [auctions, setAuctions] = useState<AuctionRow[]>([]);
  const [stats, setStats] = useState<PublicStats>({
    total_participations: 0,
    part_stats: [],
    bid_counts: [],
    closed_bids: [],
  });
  const [myParts, setMyParts] = useState<MyParticipation[]>([]);
  const [myBids, setMyBids] = useState<MyBid[]>([]);

  // 모달 상태
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [showMyPage, setShowMyPage] = useState(false);
  const [joinItem, setJoinItem] = useState<AuctionRow | null>(null);
  const [bidItem, setBidItem] = useState<AuctionRow | null>(null);
  const [historyItem, setHistoryItem] = useState<AuctionRow | null>(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // 로그인/회원가입 폼
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [signupRole, setSignupRole] = useState<"buyer" | "vendor">("buyer");
  const [signupCompany, setSignupCompany] = useState("");
  const [signupBizNum, setSignupBizNum] = useState("");
  const [signupPhone, setSignupPhone] = useState("");
  const [signupAddress, setSignupAddress] = useState("");`n  const [signupBizCertFile, setSignupBizCertFile] = useState<File | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // 소상공인 참여 폼
  const [boxes, setBoxes] = useState<number>(3);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [agreeNoReturn, setAgreeNoReturn] = useState(false);
  const [agreeBilling, setAgreeBilling] = useState(false);
  const [joinDone, setJoinDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // 도매상 입찰 폼
  const [bidPrice, setBidPrice] = useState("");
  const [agreeVendorDisclosure, setAgreeVendorDisclosure] = useState(false);
  const [agreeQualityPenalty, setAgreeQualityPenalty] = useState(false);
  const [agreeCert, setAgreeCert] = useState(false);
  const [agreeEscrowFee, setAgreeEscrowFee] = useState(false);
  const [bidDone, setBidDone] = useState(false);

  // 실물 샘플 사진 업로드
  const [uploadingImg, setUploadingImg] = useState(false);

  // 품목 요청 폼
  const [reqProduct, setReqProduct] = useState("");
  const [reqPrice, setReqPrice] = useState("");
  const [reqSent, setReqSent] = useState(false);

  const fetchUserData = useCallback(async (userId: string) => {
    const [profRes, pRes, bRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).single(),
      supabase.from("participations").select("id, auction_id, boxes, created_at").eq("user_id", userId).order("created_at", { ascending: false }),
      supabase.from("bids").select("id, auction_id, price, is_winner, created_at").eq("user_id", userId).order("created_at", { ascending: false }),
    ]);
    if (profRes.data) setProfile(profRes.data as ProfileRow);
    if (pRes.data) setMyParts(pRes.data);
    if (bRes.data) setMyBids(bRes.data);
  }, []);

  const fetchPublicData = useCallback(async () => {
    setLoading(true);
    const [aRes, sRes] = await Promise.all([
      supabase.from("auctions").select("*").order("created_at", { ascending: false }),
      supabase.rpc("get_public_auction_stats"),
    ]);
    if (aRes.data) setAuctions(aRes.data);
    if (sRes.data) setStats(sRes.data as PublicStats);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPublicData();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchUserData(session.user.id);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchUserData(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
        setMyParts([]);
        setMyBids([]);
      }
    });
    return () => subscription.unsubscribe();
  }, [fetchPublicData, fetchUserData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);

    if (authMode === "login") {
      const { error } = await supabase.auth.signInWithPassword({
        email: authEmail.trim(),
        password: authPassword,
      });
      setAuthLoading(false);
      if (error) return alert("로그인 실패: 이메일 또는 비밀번호를 확인하세요.");
      setShowAuthModal(false);
      setAuthPassword("");
    } else {
      const { data, error } = await supabase.auth.signUp({
        email: authEmail.trim(),
        password: authPassword,
      });
      if (error || !data.user) {
        setAuthLoading(false);
        return alert("회원가입 실패: " + (error?.message || "비밀번호는 6자 이상이어야 합니다."));
      }

      const isAdminEmail = authEmail.trim().toLowerCase() === "kevin151315@gmail.com";
      const { error: profErr } = await supabase.from("profiles").insert({
        id: data.user.id,
        email: authEmail.trim(),
        role: isAdminEmail ? "admin" : signupRole,
        company_name: signupCompany.trim(),
        biz_number: signupBizNum.trim(),
        phone: signupPhone.trim(),
        address: signupAddress.trim(),
        is_approved: isAdminEmail || signupRole === "buyer",
      });

      setAuthLoading(false);
      if (profErr) return alert("프로필 저장 실패: " + profErr.message);

      alert(
        signupRole === "vendor" && !isAdminEmail
          ? "도매상 회원가입이 완료되었습니다! 관리자 승인 후 비공개 입찰에 참여하실 수 있습니다."
          : "회원가입 및 로그인이 완료되었습니다!"
      );
      setShowAuthModal(false);
      setAuthPassword("");
      fetchUserData(data.user.id);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setShowMyPage(false);
  };

  const avgDiscountRate = (() => {
    if (auctions.length === 0) return "0.0";
    const totalRate = auctions.reduce((sum, item) => {
      const itemBids = stats.closed_bids.filter((b) => b.auction_id === item.id);
      const appliedPrice = item.status === "closed" && itemBids[0] ? itemBids[0].price : item.target_price;
      const rate = ((item.market_price - appliedPrice) / item.market_price) * 100;
      return sum + rate;
    }, 0);
    return (totalRate / auctions.length).toFixed(1);
  })();

  const filtered = category === "전체" ? auctions : auctions.filter((item) => item.category === category);

  const openJoinModal = (item: AuctionRow) => {
    if (!user || !profile) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }
    setJoinItem(item);
    setBoxes(item.moq);
    setJoinDone(false);
    setAgreePrivacy(false);
    setAgreeNoReturn(false);
    setAgreeBilling(false);
  };

  const openBidModal = (item: AuctionRow) => {
    if (!user || !profile) {
      setAuthMode("login");
      setShowAuthModal(true);
      return;
    }
    if (profile.role === "vendor" && !profile.is_approved) {
      alert("도매상 계정 승인 대기 중입니다. 관리자 승인 후 입찰 가능합니다.");
      return;
    }
    setBidItem(item);
    setBidPrice("");
    setBidDone(false);
    setAgreeVendorDisclosure(false);
    setAgreeQualityPenalty(false);
    setAgreeCert(false);
    setAgreeEscrowFee(false);
  };

  const maxAllowedBid = bidItem ? Math.floor(bidItem.market_price * 0.95) : 0;
  const numericBid = Number(bidPrice);
  const isBidUnderCeiling = numericBid > 0 && numericBid <= maxAllowedBid;

  const canJoinSubmit = agreePrivacy && agreeNoReturn && agreeBilling && !submitting;
  const canBidSubmit = isBidUnderCeiling && agreeVendorDisclosure && agreeQualityPenalty && agreeCert && agreeEscrowFee && !submitting;

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinItem || !user || !profile || !canJoinSubmit) return;
    setSubmitting(true);

    const { error } = await supabase.from("participations").insert({
      auction_id: joinItem.id,
      user_id: user.id,
      store_name: profile.company_name,
      biz_number: profile.biz_number,
      phone: profile.phone,
      address: profile.address,
      boxes,
    });

    setSubmitting(false);
    if (error) return alert("참여 저장 오류: " + error.message);
    setJoinDone(true);
    fetchPublicData();
    fetchUserData(user.id);
  };

  const handleCancelParticipation = async (partId: string) => {
    if (!user || !confirm("이 공동구매 참여를 취소할까요?")) return;
    const { error } = await supabase.from("participations").delete().eq("id", partId);
    if (error) return alert("취소 실패: " + error.message);
    fetchPublicData();
    fetchUserData(user.id);
  };

  const handleVendorBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidItem || !user || !profile || !canBidSubmit) return;
    setSubmitting(true);

    const { error } = await supabase.from("bids").insert({
      auction_id: bidItem.id,
      user_id: user.id,
      vendor_name: profile.company_name,
      masked_name: maskName(profile.company_name),
      biz_number: profile.biz_number,
      phone: profile.phone,
      price: numericBid,
    });

    setSubmitting(false);
    if (error) return alert("입찰 저장 오류: " + error.message);
    setBidDone(true);
    fetchPublicData();
    fetchUserData(user.id);
  };

  const handleSampleImageUpload = async (bidId: string, file: File) => {
    setUploadingImg(true);
    const fileExt = file.name.split(".").pop();
    const filePath = `samples/${bidId}_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage.from("b2b-files").upload(filePath, file);
    if (uploadError) {
      alert("사진 업로드 실패: " + uploadError.message);
      setUploadingImg(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("b2b-files").getPublicUrl(filePath);
    await supabase.from("bids").update({ sample_image_url: urlData.publicUrl }).eq("id", bidId);

    setUploadingImg(false);
    alert("실물 샘플 사진이 등록되었습니다!");
    fetchPublicData();
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqProduct.trim()) return;
    const { error } = await supabase.from("product_requests").insert({
      product_name: reqProduct.trim(),
      current_price: reqPrice.trim() || "미입력",
    });
    if (error) return alert("요청 저장 실패: " + error.message);
    setReqSent(true);
    setReqProduct("");
    setReqPrice("");
  };

  const isVendorMode = profile?.role === "vendor";

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <a href="/" className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              사장님공구
            </a>
            <nav className="hidden md:flex items-center gap-1">
              <button onClick={() => setCategory("전체")} className="px-3 py-2 text-sm font-bold text-slate-900 rounded-lg hover:bg-slate-100 transition">
                진행 중인 공구
              </button>
              <button onClick={() => { setReqSent(false); setShowRequestModal(true); }} className="px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition">
                + 원하는 품목 요청
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => { setReqSent(false); setShowRequestModal(true); }} className="md:hidden text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1.5 rounded-lg">
              + 품목요청
            </button>

            {user && profile ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowMyPage(true)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 transition"
                >
                  <span className={`w-2 h-2 rounded-full ${isVendorMode ? "bg-orange-500" : "bg-blue-600"}`} />
                  <span>{profile.company_name}</span>
                  <span className="text-slate-400 hidden sm:inline">({isVendorMode ? "도매상" : "소상공인"})</span>
                </button>
                <button onClick={handleLogout} className="text-xs font-semibold text-slate-500 hover:text-slate-800 px-2 py-1.5">
                  로그아웃
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setAuthMode("login"); setShowAuthModal(true); }}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
              >
                로그인 / 회원가입
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section className="bg-slate-900 text-white rounded-2xl px-6 py-5 sm:px-8 sm:py-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${isVendorMode ? "bg-orange-500/20 text-orange-300" : "bg-blue-500/20 text-blue-300"}`}>
                {isVendorMode ? "승인 도매상 전용 · 블라인드 역경매" : "소상공인 전용 · 실시간 공동구매"}
              </span>
              {isVendorMode && !profile?.is_approved && (
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300">승인 대기 중</span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {isVendorMode
                ? "영업비 없이 확정된 대량 물량, 비공개 최저가로 낙찰받으세요"
                : "1주일 뒤 쓸 정기 소모품, 뭉쳐서 온라인가보다 더 싸게"}
            </h1>
          </div>

          <div className="flex items-center gap-5 border-t md:border-t-0 border-slate-800 pt-3 md:pt-0 shrink-0">
            <div>
              <p className="text-[11px] text-slate-400">실시간 참여</p>
              <p className="text-lg font-extrabold text-white">{stats.total_participations}건</p>
            </div>
            <div className="w-px h-8 bg-slate-800" />
            <div>
              <p className="text-[11px] text-slate-400">온라인 대비 절감</p>
              <p className="text-lg font-extrabold text-emerald-400">{avgDiscountRate}%</p>
            </div>
          </div>
        </section>

        <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
          <div className="flex gap-1.5 overflow-x-auto">
            {["전체", "카페", "배달음식점", "매장공통"].map((tab) => (
              <button
                key={tab}
                onClick={() => setCategory(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold transition whitespace-nowrap ${
                  category === tab ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <span className="text-xs font-semibold text-slate-400 shrink-0">총 {filtered.length}개 품목</span>
        </div>

        {loading ? (
          <div className="text-center py-20 text-slate-400 text-sm font-bold">실시간 공동구매 데이터를 불러오는 중...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => {
              const isClosed = item.status === "closed";
              const isCancelled = item.status === "cancelled";
              const pStat = stats.part_stats.find((p) => p.auction_id === item.id);
              const currentBoxes = pStat ? Number(pStat.total_boxes) : 0;
              const storeCount = pStat ? Number(pStat.store_count) : 0;

              const bCountObj = stats.bid_counts.find((b) => b.auction_id === item.id);
              const bidCount = bCountObj ? Number(bCountObj.bid_count) : 0;

              const itemClosedBids = stats.closed_bids.filter((b) => b.auction_id === item.id);
              const winningBid = itemClosedBids[0];
              const displayPrice = isClosed && winningBid ? winningBid.price : item.target_price;
              const percent = isClosed ? 100 : Math.min(100, Math.round((currentBoxes / item.target_boxes) * 100));
              const discount = Math.round(((item.market_price - displayPrice) / item.market_price) * 100);

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl overflow-hidden flex flex-col justify-between border transition-all duration-200 ${
                    isClosed ? "border-slate-200 bg-slate-50/50" : "border-slate-200/90 hover:border-blue-500 hover:shadow-md"
                  }`}
                >
                  <div>
                    {item.image_url && (
                      <div className="w-full h-44 bg-slate-100 border-b border-slate-100 overflow-hidden">
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-500">{item.category}</span>
                        <span className={`font-bold px-2.5 py-0.5 rounded-full ${
                          isClosed ? "bg-emerald-100 text-emerald-700" : isCancelled ? "bg-slate-200 text-slate-600" : "bg-orange-50 text-orange-600"
                        }`}>
                          {isClosed ? "낙찰 완료" : isCancelled ? "유찰(취소)" : item.deadline}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-base sm:text-lg text-slate-900 leading-snug mb-1">{item.title}</h3>
                        <p className="text-xs text-slate-500">{item.spec} · 최소 {item.moq}박스</p>
                        <div className="mt-2 space-y-1">
                          <p className="text-[11px] text-slate-600 bg-slate-100/80 px-2.5 py-1.5 rounded-lg">
                            품질 기준: {item.quality_standard}
                          </p>
                          <p className="text-[11px] font-semibold text-blue-700 bg-blue-50/70 px-2.5 py-1.5 rounded-lg">
                            🛡️ 스펙 미달 무료반품 (수령 48시간 내 · 1줄 개봉 기준)
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                          <span>{item.market_price_date} 온라인 평균가 대비</span>
                          <span className="line-through">{item.market_price.toLocaleString()}원</span>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-2xl font-extrabold text-slate-900 tracking-tight">
                            {displayPrice.toLocaleString()}<span className="text-sm font-bold ml-0.5">원</span>
                          </span>
                          <span className="text-sm font-extrabold text-blue-600">{discount}% 저렴</span>
                        </div>
                      </div>

                      <div className="space-y-2 pt-1">
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all ${isClosed ? "bg-emerald-500" : "bg-blue-600"}`} style={{ width: `${percent}%` }} />
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-700">{storeCount}곳 참여 ({currentBoxes}/{item.target_boxes}박스)</span>
                          {!isClosed && !isCancelled && <span className="text-slate-500 font-medium">🔒 입찰 {bidCount}곳</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6">
                    {isClosed ? (
                      <button onClick={() => setHistoryItem(item)} className="w-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold py-3 rounded-xl transition">
                        낙찰 결과 · 실물 샘플 & 입찰 내역 ({itemClosedBids.length}건)
                      </button>
                    ) : isCancelled ? (
                      <button disabled className="w-full bg-slate-200 text-slate-500 text-sm font-bold py-3 rounded-xl cursor-not-allowed">
                        목표가 미달 자동 유찰
                      </button>
                    ) : isVendorMode ? (
                      <button onClick={() => openBidModal(item)} className="w-full bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold py-3 rounded-xl transition">
                        비공개 입찰 신청하기
                      </button>
                    ) : (
                      <button onClick={() => openJoinModal(item)} className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 rounded-xl transition">
                        공동구매 참여하기
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* 모달 0: 로그인 / 회원가입 */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 my-8">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-extrabold text-slate-900">
                {authMode === "login" ? "사장님공구 로그인" : "회원가입 (1회 입력으로 원클릭 참여)"}
              </h3>
              <button onClick={() => setShowAuthModal(false)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>

            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button type="button" onClick={() => setAuthMode("login")} className={`py-2 rounded-lg ${authMode === "login" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
                로그인
              </button>
              <button type="button" onClick={() => setAuthMode("signup")} className={`py-2 rounded-lg ${authMode === "signup" ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}>
                회원가입
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3 text-sm">
              {authMode === "signup" && (
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setSignupRole("buyer")}
                    className={`py-2.5 rounded-xl border ${signupRole === "buyer" ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 text-slate-500"}`}
                  >
                    소상공인 (구매자)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignupRole("vendor")}
                    className={`py-2.5 rounded-xl border ${signupRole === "vendor" ? "border-orange-500 bg-orange-50 text-orange-700" : "border-slate-200 text-slate-500"}`}
                  >
                    도매상 (공급사)
                  </button>
                </div>
              )}

              <input type="email" required value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="이메일 주소" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
              <input type="password" required minLength={6} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="비밀번호 (6자 이상)" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />

              {authMode === "signup" && (
                <>
                  <input type="text" required value={signupCompany} onChange={(e) => setSignupCompany(e.target.value)} placeholder={signupRole === "buyer" ? "매장명 (예: 창원 OO카페)" : "공급사 상호명 (예: (주)대한포장)"} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
                  <input type="text" required value={signupBizNum} onChange={(e) => setSignupBizNum(e.target.value)} placeholder="사업자등록번호 (예: 609-12-34567)" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
                  <input type="tel" required value={signupPhone} onChange={(e) => setSignupPhone(e.target.value)} placeholder="연락처 (예: 010-1234-5678)" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
                  {signupRole === "buyer" && (
                    <input type="text" required value={signupAddress} onChange={(e) => setSignupAddress(e.target.value)} placeholder="매장 배송지 주소" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
                  )}
                </>
              )}

              <button type="submit" disabled={authLoading} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl text-sm">
                {authLoading ? "처리 중..." : authMode === "login" ? "로그인하기" : "회원가입 완료"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 모달 0-2: 마이페이지 */}
      {showMyPage && profile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-xs font-bold text-blue-600">{isVendorMode ? "도매상 마이페이지" : "소상공인 마이페이지"}</span>
                <h3 className="text-lg font-extrabold text-slate-900">{profile.company_name}</h3>
              </div>
              <button onClick={() => setShowMyPage(false)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1 text-slate-700">
              <p><strong>이메일:</strong> {profile.email}</p>
              <p><strong>사업자번호:</strong> {profile.biz_number} · <strong>연락처:</strong> {profile.phone}</p>
              {profile.address && <p><strong>배송지:</strong> {profile.address}</p>}
              {isVendorMode && (
                <p><strong>승인 상태:</strong> {profile.is_approved ? "✅ 입찰 승인 완료" : "⏳ 관리자 승인 대기 중"}</p>
              )}
            </div>

            {!isVendorMode ? (
              <div className="space-y-2">
                <h4 className="text-sm font-extrabold text-slate-900">내 공동구매 참여 내역 ({myParts.length}건)</h4>
                {myParts.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">아직 참여한 공동구매가 없습니다.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                    {myParts.map((p) => {
                      const auc = auctions.find((a) => a.id === p.auction_id);
                      return (
                        <li key={p.id} className="p-3.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-slate-900">{auc?.title || p.auction_id}</p>
                            <p className="text-slate-500 mt-0.5">
                              신청 수량: <strong>{p.boxes}박스</strong> · 상태:{" "}
                              {auc?.status === "closed" ? "낙찰 완료" : auc?.status === "cancelled" ? "유찰됨" : "모집 중"}
                            </p>
                          </div>
                          {auc?.status === "open" && (
                            <button onClick={() => handleCancelParticipation(p.id)} className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-2.5 py-1.5 rounded-lg shrink-0">
                              참여 취소
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <h4 className="text-sm font-extrabold text-slate-900">내 비공개 입찰 내역 ({myBids.length}건)</h4>
                {myBids.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">아직 제출한 입찰이 없습니다.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                    {myBids.map((b) => {
                      const auc = auctions.find((a) => a.id === b.auction_id);
                      return (
                        <li key={b.id} className="p-3.5 flex items-center justify-between">
                          <div>
                            <p className="font-bold text-slate-900">{auc?.title || b.auction_id}</p>
                            <p className="text-slate-500 mt-0.5">제안 단가: <strong>{b.price.toLocaleString()}원</strong></p>
                          </div>
                          <span className={`font-bold px-2.5 py-1 rounded-lg ${b.is_winner ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                            {b.is_winner ? "🎉 낙찰" : auc?.status === "closed" ? "미낙찰" : "심사 중"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}

            <button onClick={() => setShowMyPage(false)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">닫기</button>
          </div>
        </div>
      )}

      {/* 모달 1: 원하는 품목 요청 */}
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
                <p className="text-sm font-bold text-slate-800">요청이 접수되었습니다!</p>
                <button onClick={() => setShowRequestModal(false)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">확인</button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-4">
                <p className="text-xs text-slate-500">입력하신 단가는 내부 수요 조사 참고용으로만 사용됩니다.</p>
                <input type="text" value={reqProduct} onChange={(e) => setReqProduct(e.target.value)} placeholder="요청 소모품명 및 규격 (예: 니트릴 장갑 M 100매)" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" required />
                <input type="text" value={reqPrice} onChange={(e) => setReqPrice(e.target.value)} placeholder="현재 구매 단가 (선택)" className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-sm" />
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3 rounded-xl">공구 개설 요청하기</button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 2: 소상공인 참여 (회원 정보 자동 연동) */}
      {joinItem && profile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            {joinDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">공동구매 참여 완료</h3>
                <p className="text-sm text-slate-600">{profile.company_name} ({boxes}박스) 신청이 접수되었습니다. 마이페이지에서 확인·취소할 수 있습니다.</p>
                <button onClick={() => setJoinItem(null)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">확인</button>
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

                {joinItem.image_url && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-2 space-y-1.5">
                    <img src={joinItem.image_url} alt={joinItem.title} className="w-full max-h-52 object-contain rounded-lg bg-white" />
                    <p className="text-[11px] text-center text-slate-500 font-medium">※ 규격 및 사이즈 참고용 대표 샘플 이미지</p>
                  </div>
                )}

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
                    <span className="font-extrabold text-slate-900 text-sm">{(boxes * joinItem.target_price).toLocaleString()}원</span>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 space-y-0.5">
                  <p><strong>참여 매장:</strong> {profile.company_name} ({profile.biz_number})</p>
                  <p><strong>배송지/연락처:</strong> {profile.address} / {profile.phone}</p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreePrivacy} onChange={(e) => setAgreePrivacy(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 배송 및 세금계산서 발행을 위한 낙찰 도매상 제3자 정보 제공 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeNoReturn} onChange={(e) => setAgreeNoReturn(e.target.checked)} className="mt-0.5" />
                    <span>[필수] B2B 단순 변심 반품 불가. <strong>수령 48시간 내 · 최대 1줄 개봉 상태의 수치/파손 증빙 시에만 무료 반품</strong> 가능함에 동의</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeBilling} onChange={(e) => setAgreeBilling(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 목표가 이하 낙찰 시 안내되는 <strong>낙찰 공급사 계좌로 입금(세금계산서 발행)</strong> 진행에 동의 (제주/도서산간 배송비 별도)</span>
                  </label>
                </div>

                <button type="submit" disabled={!canJoinSubmit} className={`w-full py-3 rounded-xl font-bold text-sm transition ${canJoinSubmit ? "bg-blue-600 hover:bg-blue-700 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>
                  {submitting ? "저장 중..." : "원클릭 공구 참여 확정"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 3: 도매상 비공개 입찰 */}
      {bidItem && profile && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8 max-h-[92vh] overflow-y-auto">
            {bidDone ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
                <h3 className="text-xl font-extrabold text-slate-900">비공개 입찰 접수 완료</h3>
                <p className="text-sm text-slate-600">{profile.company_name}님의 제안 단가({numericBid.toLocaleString()}원)가 암호화 접수되었습니다.</p>
                <button onClick={() => setBidItem(null)} className="w-full bg-slate-900 text-white text-sm font-bold py-3 rounded-xl">확인</button>
              </div>
            ) : (
              <form onSubmit={handleVendorBid} className="space-y-4">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-orange-600">승인 도매상 비공개 입찰</span>
                    <h3 className="text-lg font-extrabold text-slate-900">{bidItem.title}</h3>
                  </div>
                  <button type="button" onClick={() => setBidItem(null)} className="text-slate-400 hover:text-slate-900 text-xl font-bold px-2">✕</button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs space-y-1">
                  <p className="font-bold text-slate-800">입찰 상한가: {maxAllowedBid.toLocaleString()}원 이하 (온라인가 대비 최소 5% 절감)</p>
                  <p className="text-slate-600">필수 품질 기준: <strong>{bidItem.quality_standard}</strong></p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">1박스당 제안 단가 (배송비·부가세 포함 / 원)</label>
                  <input type="number" value={bidPrice} onChange={(e) => setBidPrice(e.target.value)} placeholder={`${maxAllowedBid.toLocaleString()}원 이하 입력`} className="w-full border border-slate-300 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-orange-500" />
                  {bidPrice && !isBidUnderCeiling && (
                    <p className="text-xs text-red-600 font-bold mt-1">{maxAllowedBid.toLocaleString()}원 이하로만 입찰 가능합니다.</p>
                  )}
                </div>

                <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-3.5 space-y-2 text-xs">
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeVendorDisclosure} onChange={(e) => setAgreeVendorDisclosure(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 낙찰 시 사업자 정보 공개 및 <strong>실물 샘플 사진(저울/라벨) 업로드</strong>에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeCert} onChange={(e) => setAgreeCert(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 정식 인증 제품이며 <strong>최초 낙찰 시 24시간 내 서류 제출</strong>에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeQualityPenalty} onChange={(e) => setAgreeQualityPenalty(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 스펙 미달 납품 시 전량 반품 및 왕복 배송비 부담에 동의합니다.</span>
                  </label>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input type="checkbox" checked={agreeEscrowFee} onChange={(e) => setAgreeEscrowFee(e.target.checked)} className="mt-0.5" />
                    <span>[필수] 거래 성사 시 플랫폼 중개수수료 정산(세금계산서 발행)에 동의합니다.</span>
                  </label>
                </div>

                <button type="submit" disabled={!canBidSubmit} className={`w-full py-3 rounded-xl font-bold text-sm transition ${canBidSubmit ? "bg-orange-500 hover:bg-orange-600 text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"}`}>
                  {submitting ? "제출 중..." : "비공개 최저가 입찰 제출"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 모달 4: 낙찰 결과 + 실물 샘플 사진 (해당 낙찰 도매상 본인만 업로드 가능) */}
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
              const sorted = stats.closed_bids.filter((b) => b.auction_id === historyItem.id);
              const winner = sorted[0];
              if (!winner) return <p className="text-xs text-slate-500 py-4">접수된 입찰 내역이 없습니다.</p>;

              const canUploadSample = user && (user.id === winner.user_id || profile?.role === "admin");

              return (
                <>
                  <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-emerald-900 text-sm">최종 낙찰 공급사 (법적 고지)</span>
                      <span className="bg-emerald-600 text-white px-2.5 py-0.5 rounded-full font-bold">{winner.price.toLocaleString()}원</span>
                    </div>
                    <p className="text-slate-700"><strong>상호명:</strong> {winner.vendor_name} ({winner.biz_number})</p>
                    <p className="text-slate-700"><strong>고객센터:</strong> {winner.phone}</p>
                  </div>

                  <div className="border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-extrabold text-slate-800">📸 출고 실물 샘플 사진 (반품 기준)</p>
                      <span className="text-[10px] text-slate-500">수정 불가 증거 자료</span>
                    </div>
                    {winner.sample_image_url ? (
                      <img src={winner.sample_image_url} alt="실물 샘플" className="w-full h-48 object-cover rounded-lg border border-slate-200" />
                    ) : (
                      <div className="bg-slate-50 rounded-lg p-4 text-center text-xs text-slate-500">
                        낙찰 도매상의 실물 샘플 사진(전자저울/라벨) 등록 대기 중입니다.
                      </div>
                    )}

                    {canUploadSample && (
                      <label className="block w-full text-center bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold py-2.5 rounded-lg cursor-pointer transition">
                        {uploadingImg ? "사진 업로드 중..." : "낙찰 도매상 전용: 실물 샘플 사진 올리기"}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={uploadingImg}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleSampleImageUpload(winner.id, file);
                          }}
                        />
                      </label>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-xs font-bold text-slate-700">전체 비공개 입찰 내역 ({sorted.length}건)</p>
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                          <tr>
                            <th className="p-2.5">순위</th>
                            <th className="p-2.5">도매상</th>
                            <th className="p-2.5 text-right">제안 단가</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {sorted.map((bid, idx) => (
                            <tr key={bid.id} className={idx === 0 ? "bg-emerald-50/40 font-bold" : ""}>
                              <td className="p-2.5">{idx === 0 ? "1위 (낙찰)" : `${idx + 1}위`}</td>
                              <td className="p-2.5">{idx === 0 ? bid.vendor_name : bid.masked_name}</td>
                              <td className="p-2.5 text-right font-extrabold text-slate-900">{bid.price.toLocaleString()}원</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              );
            })()}

            <button onClick={() => setHistoryItem(null)} className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl text-sm">확인</button>
          </div>
        </div>
      )}
    </>
  );
}
