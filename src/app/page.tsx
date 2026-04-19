'use client';

import { useState, useRef } from 'react';

interface Character {
  username: string;
  userlevel: number;
  userjob: string;
  userrank: number;
  userguild: string;
  usercode: string;
  avatar_img: string;
}

interface ApiResponse {
  success: boolean;
  data?: { characters: Character[] };
  error?: string;
}

const JOB_COLORS: Record<string, string> = {
  '히어로': 'bg-red-100 text-red-700',
  '팔라딘': 'bg-blue-100 text-blue-700',
  '다크나이트': 'bg-purple-100 text-purple-700',
  '아크메이지(불,독)': 'bg-orange-100 text-orange-700',
  '아크메이지(썬,콜)': 'bg-cyan-100 text-cyan-700',
  '비숍': 'bg-yellow-100 text-yellow-700',
  '보우마스터': 'bg-green-100 text-green-700',
  '신궁': 'bg-lime-100 text-lime-700',
  '패스파인더': 'bg-amber-100 text-amber-700',
  '나이트로드': 'bg-gray-200 text-gray-700',
  '섀도어': 'bg-slate-200 text-slate-700',
  '듀얼블레이더': 'bg-rose-100 text-rose-700',
  '바이퍼': 'bg-indigo-100 text-indigo-700',
  '캡틴': 'bg-sky-100 text-sky-700',
  '캐논마스터': 'bg-teal-100 text-teal-700',
  '메르세데스': 'bg-emerald-100 text-emerald-700',
  '팬텀': 'bg-violet-100 text-violet-700',
  '에반': 'bg-fuchsia-100 text-fuchsia-700',
  '배틀메이지': 'bg-pink-100 text-pink-700',
  '와일드헌터': 'bg-green-200 text-green-800',
  '메카닉': 'bg-zinc-200 text-zinc-700',
  '블래스터': 'bg-red-200 text-red-800',
  '제논': 'bg-cyan-200 text-cyan-800',
  '데몬슬레이어': 'bg-stone-200 text-stone-700',
  '데몬어벤져': 'bg-neutral-200 text-neutral-700',
  '칸나': 'bg-pink-200 text-pink-800',
  '하야토': 'bg-orange-200 text-orange-800',
  '스트라이커': 'bg-sky-200 text-sky-800',
  '플레임위자드': 'bg-amber-200 text-amber-800',
};

function getJobColor(job: string) {
  return JOB_COLORS[job] ?? 'bg-gray-100 text-gray-600';
}

function getRankBadge(rank: number) {
  if (rank === 1) return 'text-yellow-500 font-bold';
  if (rank <= 3) return 'text-orange-400 font-bold';
  if (rank <= 10) return 'text-blue-500 font-semibold';
  return 'text-gray-400';
}

function Avatar({ src, name }: { src: string; name: string }) {
  const [err, setErr] = useState(false);
  if (!src || err) {
    return (
      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center text-xl select-none">
        🍁
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setErr(true)}
      className="w-14 h-14 rounded-full object-cover bg-gray-100 border border-gray-200"
    />
  );
}

function CharacterCard({
  char,
  isTop,
  isSearched,
  index,
}: {
  char: Character;
  isTop: boolean;
  isSearched: boolean;
  index: number;
}) {
  return (
    <div
      className={`
        flex items-center gap-4 px-5 py-4 rounded-2xl bg-white border transition-shadow hover:shadow-md
        ${isTop ? 'border-violet-300 shadow-sm ring-1 ring-violet-200' : 'border-gray-200'}
      `}
    >
      {/* rank index */}
      <span className="w-6 text-center text-sm text-gray-300 font-mono select-none flex-shrink-0">
        {index + 1}
      </span>

      <Avatar src={char.avatar_img} name={char.username} />

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1">
          <span className="font-bold text-gray-900 text-base truncate">{char.username}</span>
          {isTop && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-medium">
              본캐 추정
            </span>
          )}
          {isSearched && !isTop && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-600 font-medium">
              검색 대상
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-semibold text-gray-700">Lv.{char.userlevel}</span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getJobColor(char.userjob)}`}>
            {char.userjob}
          </span>
          {char.userguild && (
            <span className="text-gray-400 text-xs">🏰 {char.userguild}</span>
          )}
        </div>
      </div>

      <div className="flex-shrink-0 text-right">
        <p className={`text-sm ${getRankBadge(char.userrank)}`}>#{char.userrank}</p>
        <p className="text-xs text-gray-300 mt-0.5">랭킹</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [searched, setSearched] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setLoading(true);
    setResult(null);
    setSearched(trimmed);
    try {
      const res = await fetch(`/api/search?name=${encodeURIComponent(trimmed)}`);
      const data: ApiResponse = await res.json();
      setResult(data);
    } catch {
      setResult({ success: false, error: '네트워크 오류가 발생했습니다.' });
    } finally {
      setLoading(false);
    }
  };

  const characters = result?.data?.characters ?? [];
  const hasResult = result !== null && !loading;
  const notFound = hasResult && result.success && characters.length === 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <span className="text-xl">🍁</span>
          <span className="font-bold text-gray-800 tracking-tight">메이플스타 캐릭터 검색</span>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">
            캐릭터 검색
          </h1>
          <p className="text-gray-400 mb-8 text-sm">
            닉네임을 입력하면 본캐·부캐로 연결된 모든 캐릭터를 보여줍니다
          </p>

          {/* Search bar */}
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && doSearch(query)}
              placeholder="캐릭터 닉네임 입력..."
              className="flex-1 px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 placeholder-gray-300 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 shadow-sm text-sm"
              autoFocus
            />
            <button
              onClick={() => doSearch(query)}
              disabled={loading || !query.trim()}
              className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-gray-200 disabled:text-gray-400 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              {loading ? '검색 중' : '검색'}
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8">
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-gray-300">
            <div className="w-8 h-8 border-4 border-gray-200 border-t-violet-500 rounded-full animate-spin mb-4" />
            <p className="text-sm">검색 중입니다...</p>
          </div>
        )}

        {notFound && (
          <div className="text-center py-20 text-gray-400">
            <p className="text-4xl mb-4">🍂</p>
            <p className="font-semibold text-gray-600">"{searched}"을(를) 찾을 수 없습니다</p>
            <p className="text-sm mt-1">랭킹에 등록되지 않은 캐릭터이거나 닉네임이 다를 수 있어요.</p>
          </div>
        )}

        {hasResult && !result.success && (
          <div className="text-center py-20 text-red-400">
            <p className="text-4xl mb-4">⚠️</p>
            <p className="font-semibold">{result.error}</p>
          </div>
        )}

        {hasResult && characters.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-gray-500">
                <span className="text-gray-900">"{searched}"</span> 검색 결과
              </p>
              <span className="text-xs text-gray-300 bg-gray-100 px-3 py-1 rounded-full">
                {characters.length}개 캐릭터
              </span>
            </div>

            <div className="flex flex-col gap-2">
              {characters.map((char, i) => (
                <CharacterCard
                  key={char.username}
                  char={char}
                  isTop={i === 0}
                  isSearched={char.username === searched}
                  index={i}
                />
              ))}
            </div>

            <p className="text-center text-xs text-gray-300 mt-8">
              데이터는 매시 정각 기준으로 업데이트됩니다
            </p>
          </div>
        )}

        {!loading && result === null && (
          <div className="text-center py-20 text-gray-300">
            <p className="text-5xl mb-4 select-none">🍁</p>
            <p className="text-sm">검색어를 입력하고 Enter를 누르세요</p>
          </div>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-gray-300 border-t border-gray-100">
        메이플스타 캐릭터 검색 · 데이터 출처: maplestar.io
      </footer>
    </div>
  );
}
