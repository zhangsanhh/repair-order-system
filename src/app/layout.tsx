import type { Metadata } from 'next';
import { Inspector } from 'react-dev-inspector';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: '寝室报修管理系统 | B端管理后台',
    template: '%s | 寝室报修管理系统',
  },
  description:
    '员工管理系统-寝室报修模块的B端管理后台，提供工单管理、数据统计、维修员管理和系统配置功能。',
  keywords: [
    '寝室报修',
    '工单管理',
    '维修管理',
    'B端后台',
    '管理系统',
  ],
  authors: [{ name: 'Admin', url: '' }],
  generator: 'Next.js',
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const isDev = process.env.NODE_ENV === 'development';

  return (
    <html lang="en">
      <body className={`antialiased`}>
        {isDev && <Inspector />}
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
