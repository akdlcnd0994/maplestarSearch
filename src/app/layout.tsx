import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '메이플스타 캐릭터 검색',
  description: '메이플스타 캐릭터 닉네임으로 본캐·부캐 정보를 확인하세요.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
