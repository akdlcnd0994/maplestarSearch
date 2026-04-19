import { NextRequest, NextResponse } from 'next/server';

const API_BASE = 'https://api.maplestar.app';

export async function GET(request: NextRequest) {
  const name = request.nextUrl.searchParams.get('name')?.trim();
  if (!name) {
    return NextResponse.json({ success: false, error: '캐릭터명을 입력하세요.' }, { status: 400 });
  }

  try {
    const res = await fetch(
      `${API_BASE}/api/ranking/alts/${encodeURIComponent(name)}`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data = await res.json();
    return NextResponse.json(data);
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: '검색 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
