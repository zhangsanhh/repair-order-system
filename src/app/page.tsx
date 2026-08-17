'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Settings,
  ArrowRight,
  Wrench,
  Smartphone,
  User,
  BarChart3,
  Plus,
  Search,
  Star,
  CheckCircle2,
  PlayCircle,
  Phone,
  Bell,
  Filter,
} from 'lucide-react';

// B端功能模块
const adminFeatures = [
  {
    icon: LayoutDashboard,
    title: '仪表盘',
    description: '实时查看报修数据统计和工单处理情况',
    href: '/admin',
  },
  {
    icon: ClipboardList,
    title: '工单管理',
    description: '查看、处理和跟踪所有报修工单',
    href: '/admin/orders',
  },
  {
    icon: Users,
    title: '维修员管理',
    description: '管理维修人员信息和工作绩效',
    href: '/admin/staff',
  },
  {
    icon: BarChart3,
    title: '数据分析',
    description: '查看用户行为埋点数据统计和分析',
    href: '/admin/analytics',
  },
  {
    icon: Settings,
    title: '系统配置',
    description: '配置报修系统的各项参数和规则',
    href: '/admin/settings',
  },
];

// C端用户端功能模块
const mobileFeatures = [
  {
    icon: Plus,
    title: '申请报修',
    description: '快速提交报修申请，支持上传图片和紧急标记',
    href: '/mobile/repair/new',
  },
  {
    icon: ClipboardList,
    title: '我的工单',
    description: '查看所有报修记录，支持状态筛选和搜索',
    href: '/mobile/repair',
  },
  {
    icon: Search,
    title: '工单搜索',
    description: '通过工单号或关键词快速查找历史工单',
    href: '/mobile/repair/search',
  },
  {
    icon: Star,
    title: '在线评价',
    description: '维修完成后对服务进行星级评价和留言',
    href: '/mobile/repair',
  },
];

// C端维修员端功能模块
const staffFeatures = [
  {
    icon: Bell,
    title: '待接单',
    description: '实时查看待接工单，快速响应报修需求',
    href: '/staff/repair',
  },
  {
    icon: PlayCircle,
    title: '维修处理',
    description: '接单后开始维修，记录维修过程和上传照片',
    href: '/staff/repair',
  },
  {
    icon: CheckCircle2,
    title: '完成工单',
    description: '维修完成后标记工单，等待用户评价',
    href: '/staff/repair',
  },
  {
    icon: Phone,
    title: '联系用户',
    description: '一键拨打用户电话，沟通维修事宜',
    href: '/staff/repair',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* 顶部导航 */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Wrench className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-semibold">寝室报修管理系统</span>
          </div>
          <div className="flex gap-3">
            <Link href="/mobile/repair">
              <Button variant="outline" size="sm">
                <Smartphone className="mr-2 h-4 w-4" />
                C端用户
              </Button>
            </Link>
            <Link href="/staff/repair">
              <Button variant="outline" size="sm">
                <User className="mr-2 h-4 w-4" />
                C端维修员
              </Button>
            </Link>
            <Link href="/admin">
              <Button size="sm">
                B端管理后台
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* 主内容 */}
      <main className="max-w-6xl mx-auto px-4 py-12">
        {/* 欢迎区域 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            寝室报修管理系统
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            基于开发者-员工管理系统-报修模块解决方案文档和PRD文档设计
          </p>
        </div>

        {/* 三端入口卡片 */}
        <h2 className="text-2xl font-bold text-center mb-8">选择角色入口</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <Link href="/mobile/repair">
            <Card className="h-full hover:shadow-xl transition-all cursor-pointer border-2 border-green-100 hover:border-green-300 bg-gradient-to-br from-green-50 to-white">
              <CardHeader>
                <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-4">
                  <Smartphone className="h-7 w-7 text-green-600" />
                </div>
                <CardTitle className="text-xl">C端用户端</CardTitle>
                <CardDescription className="text-base">
                  移动端报修页面，支持工单申请、进度查询、搜索和在线评价
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-green-600 font-medium">
                  进入用户端
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/staff/repair">
            <Card className="h-full hover:shadow-xl transition-all cursor-pointer border-2 border-blue-100 hover:border-blue-300 bg-gradient-to-br from-blue-50 to-white">
              <CardHeader>
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
                  <Wrench className="h-7 w-7 text-blue-600" />
                </div>
                <CardTitle className="text-xl">C端维修员</CardTitle>
                <CardDescription className="text-base">
                  维修员工作台，支持接单、维修记录、照片上传、工单完成
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-blue-600 font-medium">
                  进入维修员端
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin">
            <Card className="h-full hover:shadow-xl transition-all cursor-pointer border-2 border-purple-100 hover:border-purple-300 bg-gradient-to-br from-purple-50 to-white">
              <CardHeader>
                <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
                  <LayoutDashboard className="h-7 w-7 text-purple-600" />
                </div>
                <CardTitle className="text-xl">B端管理后台</CardTitle>
                <CardDescription className="text-base">
                  管理员后台，支持工单管理、维修员管理、数据统计和系统配置
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center text-purple-600 font-medium">
                  进入管理后台
                  <ArrowRight className="ml-2 h-4 w-4" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* C端用户端功能模块 */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">C端用户端功能</h2>
            <Link href="/mobile/repair">
              <Button variant="outline" className="text-green-600 border-green-200 hover:bg-green-50">
                进入用户端
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {mobileFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={feature.href}>
                  <Card className="h-full hover:shadow-lg transition-all cursor-pointer border-2 border-green-50 hover:border-green-200 bg-white">
                    <CardHeader className="pb-3">
                      <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                        <Icon className="h-5 w-5 text-green-600" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center text-green-600 text-sm font-medium">
                        进入
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* C端维修员端功能模块 */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">C端维修员端功能</h2>
            <Link href="/staff/repair">
              <Button variant="outline" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                进入维修员端
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {staffFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.title} href={feature.href}>
                  <Card className="h-full hover:shadow-lg transition-all cursor-pointer border-2 border-blue-50 hover:border-blue-200 bg-white">
                    <CardHeader className="pb-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                        <Icon className="h-5 w-5 text-blue-600" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center text-blue-600 text-sm font-medium">
                        进入
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* B端管理后台功能模块 */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">B端管理后台功能</h2>
            <Link href="/admin">
              <Button variant="outline" className="text-purple-600 border-purple-200 hover:bg-purple-50">
                进入管理后台
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adminFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={feature.href}>
                  <Card className="h-full hover:shadow-lg transition-all cursor-pointer border-2 border-purple-50 hover:border-purple-200 bg-white">
                    <CardHeader className="pb-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                        <Icon className="h-5 w-5 text-purple-600" />
                      </div>
                      <CardTitle className="text-lg">{feature.title}</CardTitle>
                      <CardDescription className="text-sm">
                        {feature.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center text-purple-600 text-sm font-medium">
                        进入
                        <ArrowRight className="ml-1 h-3 w-3" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 功能特点 */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border">
          <h2 className="text-2xl font-bold text-center mb-8">系统功能特点</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">移动端便捷报修</h3>
              <p className="text-gray-600 text-sm">
                C端用户可通过手机快速提交报修、查看进度、在线评价
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart3 className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">数据可视化分析</h3>
              <p className="text-gray-600 text-sm">
                B端提供工单趋势、类型分布、维修员绩效等多维度数据统计
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-2">全流程管理</h3>
              <p className="text-gray-600 text-sm">
                支持从工单提交、受理、派工、维修到评价的完整闭环管理
              </p>
            </div>
          </div>
        </div>


      </main>
    </div>
  );
}
