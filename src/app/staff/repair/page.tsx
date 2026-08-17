'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  trackPageView,
  trackButtonClick,
  trackFilter,
  trackStatusChange,
  trackSearch,
} from '@/lib/track';
import {
  User,
  Bell,
  Search,
  MapPin,
  Clock,
  AlertTriangle,
  CheckCircle2,
  PlayCircle,
  Wrench,
  ChevronRight,
  RefreshCw,
  Phone,
  MessageCircle,
  Star,
  Filter,
  LogOut,
  Settings,
  X,
} from 'lucide-react';

// ==================== 类型定义 ====================

type OrderStatus = '待接单' | '已接单' | '维修中' | '待评价' | '已完成';

interface RepairOrder {
  id: string;
  type: string;
  status: OrderStatus;
  submitTime: string;
  description: string;
  area: string;
  building: string;
  room: string;
  userName: string;
  userPhone: string;
  isUrgent?: boolean;
  images?: string[];
  rating?: number;
  comment?: string;
}

// ==================== 状态配置 ====================

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  '待接单': { label: '待接单', color: '#F59E0B', bgColor: '#FEF3C7' },
  '已接单': { label: '已接单', color: '#3B82F6', bgColor: '#DBEAFE' },
  '维修中': { label: '维修中', color: '#8B5CF6', bgColor: '#EDE9FE' },
  '待评价': { label: '待评价', color: '#F97316', bgColor: '#FFEDD5' },
  '已完成': { label: '已完成', color: '#10B981', bgColor: '#D1FAE5' },
};

const tabs = ['全部', '待接单', '已接单', '维修中', '已完成'] as const;

// ==================== 模拟数据生成 ====================

const repairTypes = ['水务', '电类', '家具', '其他'] as const;
const areas = ['南昌员工宿舍楼', '长沙员工宿舍楼', '上海员工宿舍楼', '北京员工宿舍楼'] as const;
const buildings = ['1栋', '2栋', '3栋', '4栋', '5栋'] as const;
const statuses: OrderStatus[] = ['待接单', '已接单', '维修中', '待评价', '已完成'];

const descriptions = [
  '卫生间水龙头漏水，滴水声影响休息',
  '房间灯管不亮，需要更换',
  '衣柜门合页松动，门关不上',
  '空调遥控器失灵，按电源键无反应',
  '下水道堵塞，排水不畅',
  '插座无电，无法使用',
  '淋浴喷头出水小',
  '窗户把手坏了',
  '马桶水箱漏水',
  '门锁坏了，需要更换',
  '网线接口松动',
  '窗帘轨道脱落',
  '电风扇不转',
  '桌子腿不稳',
  '镜子裂开了',
];

const userNames = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十', '钱十一', '陈十二'];

const comments = [
  '维修师傅很专业，很快就修好了！',
  '服务态度很好，问题解决得快',
  '非常满意，推荐！',
  '维修速度快，效果好',
  '师傅很耐心，讲解了注意事项',
];

function generateStaffOrders(): RepairOrder[] {
  const orders: RepairOrder[] = [];
  const now = new Date();
  
  for (let i = 0; i < 20; i++) {
    const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
    const dateStr = format(date, 'yyyy.MM.dd HH:mm');
    const id = `WO${format(date, 'yyyyMMdd')}${String(i + 1).padStart(3, '0')}`;
    
    const type = repairTypes[i % repairTypes.length];
    const area = areas[i % areas.length];
    const building = buildings[i % buildings.length];
    const room = `${Math.floor(i / 4) + 1}${String((i % 4) * 3 + 1).padStart(2, '0')}`;
    const status = statuses[i % statuses.length];
    const description = descriptions[i % descriptions.length];
    const userName = userNames[i % userNames.length];
    const userPhone = `13800138${String(i).padStart(3, '0')}`;
    const isUrgent = i % 5 === 0; // 每5个有一个紧急工单
    
    const order: RepairOrder = {
      id,
      type,
      status,
      submitTime: dateStr,
      description,
      area,
      building,
      room,
      userName,
      userPhone,
      isUrgent,
    };
    
    // 已完成的工单添加评分和评论
    if (status === '已完成' && i % 2 === 0) {
      order.rating = (i % 3) + 3; // 3-5星
      order.comment = comments[i % comments.length];
    }
    
    orders.push(order);
  }
  
  return orders;
}

// ==================== 主组件 ====================

export default function StaffRepairPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>('全部');
  const [orders, setOrders] = useState<RepairOrder[]>(generateStaffOrders());
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');

  // 页面埋点
  useEffect(() => {
    trackPageView('staff', 'repair_list');
  }, []);

  // 今日统计
  const todayStats = {
    pending: orders.filter(o => o.status === '待接单').length,
    inProgress: orders.filter(o => o.status === '已接单' || o.status === '维修中').length,
    completed: orders.filter(o => o.status === '已完成').length,
  };

  // 筛选订单
  const filteredOrders = useCallback(() => {
    let result = orders;
    
    // 状态筛选
    if (activeTab !== '全部') {
      result = result.filter(order => order.status === activeTab);
    }
    
    // 类型筛选
    if (filterType !== 'all') {
      result = result.filter(order => order.type === filterType);
    }
    
    // 搜索筛选
    if (searchQuery) {
      result = result.filter(order => 
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.room.includes(searchQuery) ||
        order.description.includes(searchQuery)
      );
    }
    
    return result;
  }, [orders, activeTab, filterType, searchQuery]);

  // Tab切换处理
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    trackFilter('staff', 'status_tab', tab);
  };

  // 搜索处理
  const handleSearch = () => {
    trackSearch('staff', 'order_search', searchQuery, filteredOrders().length);
  };

  // 下拉刷新
  const handleRefresh = async () => {
    setIsRefreshing(true);
    trackButtonClick('staff', 'refresh_orders');
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    toast.success('刷新成功');
  };

  // 接单操作
  const handleAccept = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    trackButtonClick('staff', 'accept_order', { orderId });
    trackStatusChange('staff', 'order', orderId, '待接单', '已接单');
    
    setOrders(prev => prev.map(o => 
      o.id === orderId ? { ...o, status: '已接单' } : o
    ));
    toast.success('接单成功', {
      description: '请及时联系用户并上门维修',
    });
  };

  // 开始维修
  const handleStartRepair = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    trackButtonClick('staff', 'start_repair', { orderId });
    trackStatusChange('staff', 'order', orderId, '已接单', '维修中');
    
    setOrders(prev => prev.map(o => 
      o.id === orderId ? { ...o, status: '维修中' } : o
    ));
    toast.success('开始维修');
  };

  // 完成维修
  const handleComplete = (orderId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    trackButtonClick('staff', 'complete_repair', { orderId });
    trackStatusChange('staff', 'order', orderId, '维修中', '待评价');
    
    setOrders(prev => prev.map(o => 
      o.id === orderId ? { ...o, status: '待评价' } : o
    ));
    toast.success('维修完成，等待用户评价');
  };

  // 拨打电话
  const handleCall = (phone: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    trackButtonClick('staff', 'call_user', { phone });
    window.location.href = `tel:${phone}`;
  };

  // 查看详情
  const handleViewDetail = (orderId: string) => {
    trackButtonClick('staff', 'view_order_detail', { orderId });
    router.push(`/staff/repair/detail?id=${orderId}`);
  };

  // 过滤后的订单
  const displayOrders = filteredOrders();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部个人信息栏 */}
      <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white p-4 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div 
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => {
              setShowProfile(true);
            }}
          >
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">张师傅</h1>
              <p className="text-blue-200 text-sm">今日第 3 天值班</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center active:scale-95"
              onClick={() => {
                trackButtonClick('staff', 'view_notifications');
                toast.info('暂无新通知');
              }}
            >
              <Bell className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>

        {/* 今日数据卡片 */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white/20 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{todayStats.pending}</p>
            <p className="text-blue-200 text-xs">待接单</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{todayStats.inProgress}</p>
            <p className="text-blue-200 text-xs">进行中</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold">{todayStats.completed}</p>
            <p className="text-blue-200 text-xs">已完成</p>
          </div>
        </div>
      </div>

      {/* 搜索和筛选 */}
      <div className="p-4 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索工单号、房间号..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onBlur={handleSearch}
            className="w-full pl-9 pr-10 py-2.5 bg-white rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="h-4 w-4 text-gray-400" />
            </button>
          )}
        </div>

        {/* 筛选栏 */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={cn(
              'flex items-center gap-1 px-3 py-1.5 rounded-full text-sm transition-colors',
              showFilter 
                ? 'bg-blue-100 text-blue-600' 
                : 'bg-white text-gray-600'
            )}
          >
            <Filter className="h-3.5 w-3.5" />
            筛选
          </button>
          
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1 px-3 py-1.5 bg-white rounded-full text-sm text-gray-600 active:scale-95"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
            {isRefreshing ? '刷新中' : '刷新'}
          </button>
        </div>

        {/* 类型筛选 */}
        {showFilter && (
          <div className="flex flex-wrap gap-2">
            {['all', '水务', '电类', '家具', '其他'].map((type) => (
              <button
                key={type}
                onClick={() => {
                  setFilterType(type);
                  trackFilter('staff', 'repair_type', type);
                }}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  filterType === type
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600'
                )}
              >
                {type === 'all' ? '全部类型' : type}
              </button>
            ))}
          </div>
        )}

        {/* 状态筛选TAB */}
        <div className="flex overflow-x-auto scrollbar-hide gap-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabChange(tab)}
              className={cn(
                'flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all active:scale-95',
                activeTab === tab 
                  ? 'bg-blue-700 text-white shadow-md' 
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 工单列表 */}
      <div className="px-4 pb-4 space-y-3">
        {isRefreshing ? (
          <div className="flex flex-col items-center justify-center py-20">
            <RefreshCw className="h-8 w-8 text-blue-600 animate-spin mb-4" />
            <p className="text-gray-500 text-sm">加载中...</p>
          </div>
        ) : displayOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Wrench className="h-8 w-8 text-gray-400" />
            </div>
            <p className="text-gray-500 text-sm">暂无工单</p>
          </div>
        ) : (
          displayOrders.map((order) => (
            <div 
              key={order.id} 
              onClick={() => handleViewDetail(order.id)}
              className="block bg-white rounded-xl p-4 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
            >
              {/* 卡片头部 */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center',
                    order.type === '水务' && 'bg-blue-100',
                    order.type === '电类' && 'bg-amber-100',
                    order.type === '家具' && 'bg-green-100',
                    order.type === '其他' && 'bg-gray-100'
                  )}>
                    <Wrench className={cn(
                      'h-5 w-5',
                      order.type === '水务' && 'text-blue-600',
                      order.type === '电类' && 'text-amber-600',
                      order.type === '家具' && 'text-green-600',
                      order.type === '其他' && 'text-gray-600'
                    )} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">{order.type}</span>
                      {order.isUrgent && (
                        <span className="flex items-center gap-1 text-xs text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                          <AlertTriangle className="h-3 w-3" />
                          紧急
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{order.id}</p>
                  </div>
                </div>
                <span 
                  className="px-2.5 py-1 rounded-full text-xs font-medium"
                  style={{ 
                    color: statusConfig[order.status].color,
                    backgroundColor: statusConfig[order.status].bgColor 
                  }}
                >
                  {statusConfig[order.status].label}
                </span>
              </div>

              {/* 位置信息 */}
              <div className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-gray-400" />
                <span className="text-sm text-gray-700">
                  {order.area} · {order.building} · {order.room}
                </span>
              </div>

              {/* 用户信息 */}
              <div className="flex items-center gap-4 mb-2 text-sm">
                <span className="text-gray-600">联系人：{order.userName}</span>
                <button
                  onClick={(e) => handleCall(order.userPhone, e)}
                  className="flex items-center gap-1 text-blue-600 active:opacity-70"
                >
                  <Phone className="h-3.5 w-3.5" />
                  联系
                </button>
              </div>

              {/* 问题描述 */}
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {order.description}
              </p>

              {/* 底部信息 */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock className="h-3 w-3" />
                  <span>{order.submitTime}</span>
                </div>
                
                {/* 操作按钮 */}
                <div className="flex items-center gap-2">
                  {order.status === '待接单' && (
                    <button
                      onClick={(e) => handleAccept(order.id, e)}
                      className="px-4 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg active:bg-blue-700 active:scale-95 transition-transform"
                    >
                      接单
                    </button>
                  )}
                  {order.status === '已接单' && (
                    <button
                      onClick={(e) => handleStartRepair(order.id, e)}
                      className="px-4 py-1.5 bg-purple-600 text-white text-sm font-medium rounded-lg active:bg-purple-700 active:scale-95 transition-transform flex items-center gap-1"
                    >
                      <PlayCircle className="h-4 w-4" />
                      开始维修
                    </button>
                  )}
                  {order.status === '维修中' && (
                    <button
                      onClick={(e) => handleComplete(order.id, e)}
                      className="px-4 py-1.5 bg-green-600 text-white text-sm font-medium rounded-lg active:bg-green-700 active:scale-95 transition-transform flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      完成
                    </button>
                  )}
                  {order.status === '已完成' && order.rating && (
                    <div className="flex items-center gap-1 text-xs text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{order.rating}分</span>
                    </div>
                  )}
                  {order.status === '已完成' && (
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
        
        {/* 没有更多 */}
        {!isRefreshing && displayOrders.length > 0 && (
          <p className="text-center py-4 text-xs text-gray-400">没有更多了</p>
        )}
      </div>

      {/* 个人中心弹窗 */}
      {showProfile && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
          <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-sm">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">个人中心</h3>
                <button onClick={() => setShowProfile(false)}>
                  <ChevronRight className="h-5 w-5 text-gray-400 rotate-90" />
                </button>
              </div>
            </div>
            
            <div className="p-4 space-y-4">
              {/* 头像和基本信息 */}
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">张师傅</h4>
                  <p className="text-sm text-gray-500">工号：SF001</p>
                  <p className="text-sm text-gray-500">电话：13800138000</p>
                </div>
              </div>

              {/* 统计数据 */}
              <div className="grid grid-cols-3 gap-3 py-4 border-t border-b">
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900">128</p>
                  <p className="text-xs text-gray-500">本月完成</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900">4.9</p>
                  <p className="text-xs text-gray-500">平均评分</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold text-gray-900">98%</p>
                  <p className="text-xs text-gray-500">好评率</p>
                </div>
              </div>

              {/* 菜单选项 */}
              <div className="space-y-2">
                <button 
                  onClick={() => {
                    trackButtonClick('staff', 'logout');
                    toast.success('已退出登录');
                    router.push('/');
                  }}
                  className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 text-red-600"
                >
                  <LogOut className="h-5 w-5" />
                  <span>退出登录</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
