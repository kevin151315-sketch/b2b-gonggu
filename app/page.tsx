export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center shadow-xl">
        <span className="inline-block px-3 py-1 text-xs font-semibold bg-blue-600/20 text-blue-400 rounded-full mb-4">
          B2B 소모품 공동구매 역경매
        </span>
        <h1 className="text-3xl font-bold mb-3">첫 배포 테스트 성공</h1>
        <p className="text-slate-400 text-sm mb-6">
          노트북 터미널에서 작성되어 GitHub와 Cloudflare로 자동 배포된 화면입니다.
        </p>
        <div className="text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/50 rounded-lg p-3">
          상태: 정상 작동 중 (다음 단계: PC 동기화 테스트)
        </div>
      </div>
    </main>
  );
}
