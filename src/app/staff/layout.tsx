'use client';

import { ReactNode } from 'react';

interface StaffLayoutProps {
  children: ReactNode;
}

export default function StaffLayout({ children }: StaffLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* 移动端容器 - 模拟手机屏幕 */}
      <div className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
        {/* 主内容 */}
        <main>
          {children}
        </main>
      </div>
    </div>
  );
}
