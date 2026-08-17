'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { mockOrders } from '@/lib/mock-data';
import {
  Search,
  ChevronLeft,
  X,
  Clock,
  TrendingUp,
  Trash2,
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

const recentSearches = ['水龙头', '空调', '灯管'];
const hotKeywords = ['漏水', '跳闸', '空调', '灯管', '门锁', '下水道'];

// ==================== 主组件 ====================

export default function RepairSearchPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<RepairOrder[]>([]);
  const [showEmptyState, setShowEmptyState] = useState(false);
  const [searches, setSearches] = useState<string[]>(recentSearches);

  // 搜索防抖
  const debouncedSearch = useCallback(
    (query: string) => {
      if (!query.trim()) {
        setSearchResults([]);
        setShowEmptyState(false);
        return;
      }

      setIsSearching(true);
      setShowEmptyState(false);

      // 模拟搜索延迟
      setTimeout(() => {
        const results = mockOrders.filter(
          order => 
            order.description.toLowerCase().includes(query.toLowerCase()) ||
            order.type.includes(query) ||
            order.id.includes(query)
        );
        setSearchResults(results);
        setIsSearching(false);
        if (results.length === 0) {
          setShowEmptyState(true);
        }
      }, 300);
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      debouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearch]);

  // 清空搜索
  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowEmptyState(false);
  };

  // 清空历史记录
  const clearHistory = () => {
    setSearches([]);
    toast.success('搜索历史已清空');
  };

  // 点击历史记录
  const clickHistory = (keyword: string) => {
    setSearchQuery(keyword);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部搜索栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center gap-3 px-4 py-3">
          <Link href="/mobile/repair" className="text-gray-600">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          
          {/* 搜索输入框 */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索工单号/问题描述"
              className="w-full pl-9 pr-9 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              autoFocus
            />
            {searchQuery && (
              <button 
                onClick={clearSearch}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            )}
          </div>

          <button 
            onClick={() => router.push('/mobile/repair')}
            className="text-blue-600 text-sm font-medium"
          >
            取消
          </button>
        </div>
      </div>

      {/* 搜索结果 */}
      {isSearching ? (
        // 搜索中
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-500 rounded-full animate-spin mb-4" />
          <p className="text-gray-500 text-sm">搜索中...</p>
        </div>
      ) : searchResults.length > 0 ? (
        // 搜索结果列表
        <div className="p-3 space-y-3">
          <p className="text-xs text-gray-500 px-1">
            找到 {searchResults.length} 条相关记录
          </p>
          {searchResults.map((order) => (
            <Link 
              key={order.id} 
              href={`/mobile/repair/detail?id=${order.id}`}
              className="block bg-white rounded-xl p-4 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-lg">
                    {order.type === '水务' && '💧'}
                    {order.type === '电类' && '⚡'}
                    {order.type === '家具' && '🪑'}
                    {order.type === '其他' && '🔧'}
                  </span>
                  <span className="font-medium text-gray-900">{order.type}</span>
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
              <p className="text-gray-700 text-sm mb-2">{order.description}</p>
              <div className="flex items-center gap-4 text-xs text-gray-500">
                <span>{order.id}</span>
                <span>{order.submitTime}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : showEmptyState ? (
        // 空状态
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Search className="h-6 w-6 text-gray-400" />
          </div>
          <p className="text-gray-900 font-medium mb-1">未找到相关记录</p>
          <p className="text-gray-500 text-sm">换个关键词试试</p>
        </div>
      ) : (
        // 搜索建议
        <div className="p-4">
          {/* 历史搜索 */}
          {searches.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-900">历史搜索</h3>
                <button 
                  onClick={clearHistory}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {searches.map((keyword) => (
                  <button
                    key={keyword}
                    onClick={() => clickHistory(keyword)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-gray-100 rounded-full text-sm text-gray-700"
                  >
                    <Clock className="h-3 w-3" />
                    {keyword}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 热门搜索 */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="h-4 w-4 text-orange-500" />
              <h3 className="text-sm font-medium text-gray-900">热门搜索</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {hotKeywords.map((keyword, index) => (
                <button
                  key={keyword}
                  onClick={() => clickHistory(keyword)}
                  className={cn(
                    'px-3 py-1.5 rounded-full text-sm',
                    index < 3 
                      ? 'bg-orange-50 text-orange-600' 
                      : 'bg-gray-100 text-gray-700'
                  )}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
