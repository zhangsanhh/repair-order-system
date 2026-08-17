'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { mockOrders } from '@/lib/mock-data';
import { trackPageView, trackButtonClick, trackFilter, trackSearch } from '@/lib/track';
import {
  Search,
  Plus,
  ChevronLeft,
  Clock,
  MapPin,
  FileText,
  Loader2,
  RefreshCw,
} from 'lucide-react';

// ==================== 类型定义 ====================

type OrderStatus = '待受理' | '已派工' | '维修中' | '待评价' | '已评价' | '已中止';

interface RepairOrder {
  id: string;
  type: string;
  status: OrderStatus;
  submitTime: string;
  description: string;
  area?: string;
  building?: string;
  room?: string;
}

// ==================== 状态配置 ====================

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  '待受理': { label: '待受理', color: '#F59E0B', bgColor: '#FEF3C7' },
  '已派工': { label: '已派工', color: '#3B82F6', bgColor: '#DBEAFE' },
  '维修中': { label: '维修中', color: '#8B5CF6', bgColor: '#EDE9FE' },
  '待评价': { label: '待评价', color: '#F97316', bgColor: '#FFEDD5' },
  '已评价': { label: '已评价', color: '#10B981', bgColor: '#D1FAE5' },
  '已中止': { label: '已中止', color: '#6B7280', bgColor: '#F3F4F6' },
};

const tabs = ['全部', '待受理', '已派工', '维修中', '待评价', '已评价', '已中止'] as const;

// ==================== 主组件 ====================

export default function RepairHomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('全部');
  const [orders, setOrders] = useState<RepairOrder[]>(mockOrders);
  const [isLoading, setIsLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  // 页面埋点
  useEffect(() => {
    trackPageView('mobile', 'repair_list');
  }, []);

  // 筛选订单
  const filteredOrders = activeTab === '全部' 
    ? orders 
    : orders.filter(order => order.status === activeTab);

  // 搜索过滤
  const searchedOrders = searchKeyword
    ? filteredOrders.filter(order => 
        order.id.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        order.description.includes(searchKeyword) ||
        order.area?.includes(searchKeyword) ||
        order.room?.includes(searchKeyword)
      )
    : filteredOrders;

  // 下拉刷新模拟
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    trackButtonClick('mobile', 'refresh_orders');
    
    // 模拟刷新延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setIsRefreshing(false);
    toast.success('刷新成功');
  }, []);

  // Tab切换处理
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    trackFilter('mobile', 'status_tab', tab);
  };

  // 搜索处理
  const handleSearch = () => {
    trackSearch('mobile', 'order_search', searchKeyword, searchedOrders.length);
  };

  // 处理工单点击
  const handleOrderClick = (orderId: string) => {
    trackButtonClick('mobile', 'view_order_detail', { orderId });
    router.push(`/mobile/repair/detail?id=${orderId}`);
  };

  // 处理新建报修
  const handleNewRepair = () => {
    trackButtonClick('mobile', 'new_repair');
    router.push('/mobile/repair/new');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white">
        {/* 标题栏 */}
        <div className="flex items-center justify-between px-4 h-14 border-b">
          <Link href="/" className="flex items-center text-gray-600 active:opacity-70">
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm">返回</span>
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">寝室报修</h1>
          <button 
            className="p-2 active:opacity-70"
            onClick={() => setShowSearch(!showSearch)}
          >
            <Search className="h-5 w-5 text-gray-600" />
          </button>
        </div>

        {/* 搜索栏 */}
        {showSearch && (
          <div className="px-4 py-2 border-b bg-gray-50">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="搜索工单号、问题描述..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium active:bg-blue-700"
              >
                搜索
              </button>
            </div>
          </div>
        )}

        {/* 刷新按钮 */}
        <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
          <span className="text-xs text-gray-500">共 {searchedOrders.length} 条记录</span>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 text-xs text-blue-600 active:opacity-70"
          >
            <RefreshCw className={cn('h-3 w-3', isRefreshing && 'animate-spin')} />
            {isRefreshing ? '刷新中...' : '刷新'}
          </button>
        </div>

        {/* 状态筛选TAB */}
        <div className="flex overflow-x-auto scrollbar-hide border-b bg-white">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={cn(
                'relative flex-shrink-0 px-4 py-3 text-sm font-medium transition-colors active:opacity-70',
                activeTab === tab ? 'text-blue-600' : 'text-gray-500'
              )}
            >
              {tab}
              {activeTab === tab && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 报修记录列表 */}
      <div className="p-3 space-y-3">
        {isRefreshing ? (
          // 刷新中状态
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-500 text-sm">加载中...</p>
          </div>
        ) : searchedOrders.length === 0 ? (
          // 空状态
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <FileText className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm mb-2">暂无报修记录</p>
            <p className="text-gray-400 text-xs">点击下方按钮申请报修</p>
          </div>
        ) : (
          <>
            {searchedOrders.map((order) => (
              <button 
                key={order.id} 
                onClick={() => handleOrderClick(order.id)}
                className="block w-full text-left bg-white rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform"
              >
                {/* 卡片头部：类型和状态 */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {order.type === '水务' && '💧'}
                      {order.type === '电类' && '⚡'}
                      {order.type === '家具' && '🪑'}
                      {order.type === '其他' && '🔧'}
                    </span>
                    <span className="font-medium text-gray-900">{order.type}</span>
                    <span className="text-xs text-gray-400">{order.id}</span>
                  </div>
                  <span 
                    className="px-2 py-1 rounded-full text-xs font-medium"
                    style={{ 
                      color: statusConfig[order.status as OrderStatus].color,
                      backgroundColor: statusConfig[order.status as OrderStatus].bgColor 
                    }}
                  >
                    {statusConfig[order.status as OrderStatus].label}
                  </span>
                </div>

                {/* 位置信息 */}
                {(order.area || order.building || order.room) && (
                  <div className="flex items-center gap-1 mb-2 text-xs text-gray-500">
                    <MapPin className="h-3 w-3" />
                    <span>
                      {order.area} {order.building} {order.room}
                    </span>
                  </div>
                )}

                {/* 问题描述 */}
                <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                  {order.description}
                </p>

                {/* 时间和操作 */}
                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{order.submitTime}</span>
                  </div>
                  
                  {/* 待评价状态显示评价按钮 */}
                  {order.status === '待评价' && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-600 rounded-full text-xs font-medium">
                      去评价
                    </span>
                  )}
                </div>
              </button>
            ))}

            {/* 没有更多 */}
            <p className="text-center py-4 text-xs text-gray-400">没有更多了</p>
          </>
        )}
      </div>

      {/* 底部申请按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent max-w-md mx-auto">
        <button 
          onClick={handleNewRepair}
          className="w-full bg-blue-600 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/25 active:scale-[0.98] transition-transform"
        >
          <Plus className="h-5 w-5" />
          申请报修
        </button>
      </div>
    </div>
  );
}
