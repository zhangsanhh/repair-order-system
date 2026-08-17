'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { mockOrderDetails } from '@/lib/mock-data';
import {
  trackPageView,
  trackButtonClick,
  trackFormSubmit,
  trackStatusChange,
} from '@/lib/track';
import {
  ChevronLeft,
  Clock,
  MapPin,
  User,
  Phone,
  MessageCircle,
  Star,
  AlertCircle,
  CheckCircle2,
  Play,
  Ban,
  Loader2,
  AlertTriangle,
} from 'lucide-react';

// ==================== 类型定义 ====================

type OrderStatus = '待受理' | '已派工' | '维修中' | '待评价' | '已评价' | '已中止';

interface RepairOrder {
  id: string;
  type: string;
  status: OrderStatus;
  submitTime: string;
  description: string;
  area: string;
  building: string;
  room: string;
  staff?: {
    name: string;
    phone: string;
  };
  progress?: {
    time: string;
    action: string;
    operator?: string;
  }[];
  rating?: number;
  comment?: string;
  images?: string[];
  cancelReason?: string;
  contactName?: string;
  contactPhone?: string;
  isUrgent?: boolean;
}

// ==================== 状态配置 ====================

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode; description: string }> = {
  '待受理': { 
    label: '待受理', 
    color: '#F59E0B', 
    bgColor: '#FEF3C7',
    icon: <Clock className="h-4 w-4" />,
    description: '您的报修申请已提交，等待管理员受理'
  },
  '已派工': { 
    label: '已派工', 
    color: '#3B82F6', 
    bgColor: '#DBEAFE',
    icon: <User className="h-4 w-4" />,
    description: '已为您分配维修人员，请保持电话畅通'
  },
  '维修中': { 
    label: '维修中', 
    color: '#8B5CF6', 
    bgColor: '#EDE9FE',
    icon: <Play className="h-4 w-4" />,
    description: '维修人员正在上门维修中'
  },
  '待评价': { 
    label: '待评价', 
    color: '#F97316', 
    bgColor: '#FFEDD5',
    icon: <Star className="h-4 w-4" />,
    description: '维修已完成，请对服务进行评价'
  },
  '已评价': { 
    label: '已评价', 
    color: '#10B981', 
    bgColor: '#D1FAE5',
    icon: <CheckCircle2 className="h-4 w-4" />,
    description: '感谢您的评价，工单已完结'
  },
  '已中止': { 
    label: '已中止', 
    color: '#6B7280', 
    bgColor: '#F3F4F6',
    icon: <Ban className="h-4 w-4" />,
    description: '工单已被驳回，请查看驳回原因'
  },
};

// ==================== 评价组件 ====================

function RatingModal({ 
  isOpen, 
  onClose, 
  onSubmit 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('请选择评分');
      return;
    }
    
    setIsSubmitting(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    setIsSubmitting(false);
    onSubmit(rating, comment);
  };

  const quickTags = ['维修及时', '态度很好', '技术专业', '解决问题', '服务周到'];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 text-center mb-4">
          评价维修服务
        </h3>
        
        {/* 星级评分 */}
        <div className="flex justify-center gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              className="p-1 active:scale-90 transition-transform"
            >
              <Star 
                className={cn(
                  'h-8 w-8 transition-colors',
                  (hoverRating ? star <= hoverRating : star <= rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-300'
                )}
              />
            </button>
          ))}
        </div>

        {/* 快捷标签 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {quickTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setComment(prev => prev ? `${prev}，${tag}` : tag)}
              className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs active:bg-gray-200"
            >
              {tag}
            </button>
          ))}
        </div>
        
        {/* 评价内容 */}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value.slice(0, 100))}
          placeholder="请输入您的评价（选填）"
          rows={3}
          className="w-full p-3 bg-gray-50 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
        />
        <p className="text-xs text-gray-400 text-right mb-4">{comment.length}/100</p>
        
        {/* 按钮 */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium active:bg-gray-200"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium active:bg-blue-700 flex items-center justify-center gap-2"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            提交评价
          </button>
        </div>
      </div>
    </div>
  );
}

// ==================== 详情内容组件 ====================

function RepairDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');
  
  const [order, setOrder] = useState<RepairOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRating, setShowRating] = useState(false);
  const [isUrgency, setIsUrgency] = useState(false);

  // 页面埋点
  useEffect(() => {
    trackPageView('mobile', 'repair_detail');
  }, []);

  useEffect(() => {
    // 模拟加载
    setTimeout(() => {
      if (orderId && mockOrderDetails[orderId]) {
        setOrder(mockOrderDetails[orderId]);
      }
      setIsLoading(false);
    }, 300);
  }, [orderId]);

  // 提交评价
  const handleRatingSubmit = (rating: number, comment: string) => {
    trackFormSubmit('mobile', 'rating_form', true, { orderId, rating });
    trackStatusChange('mobile', 'order', orderId || '', '待评价', '已评价');
    
    toast.success('评价提交成功，感谢您的反馈！');
    setShowRating(false);
    // 更新本地状态
    if (order) {
      const updatedOrder = {
        ...order,
        status: '已评价' as OrderStatus,
        rating,
        comment,
      };
      setOrder(updatedOrder);
    }
  };

  // 拨打电话
  const makePhoneCall = (phone: string) => {
    trackButtonClick('mobile', 'call_staff', { phone });
    window.location.href = `tel:${phone}`;
    toast.success(`正在拨打 ${phone}`);
  };

  // 催办
  const handleUrgency = () => {
    trackButtonClick('mobile', 'urgency_order', { orderId });
    setIsUrgency(true);
    toast.success('已催办，请耐心等待');
    setTimeout(() => setIsUrgency(false), 3000);
  };

  // 取消工单
  const handleCancel = () => {
    if (confirm('确定要取消此工单吗？')) {
      trackButtonClick('mobile', 'cancel_order', { orderId });
      trackStatusChange('mobile', 'order', orderId || '', '待受理', '已中止');
      toast.success('工单已取消');
      router.push('/mobile/repair');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
        <p className="text-gray-500 mb-4">工单不存在</p>
        <Link 
          href="/mobile/repair" 
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm active:opacity-80"
        >
          返回列表
        </Link>
      </div>
    );
  }

  const status = statusConfig[order.status];

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <RatingModal 
        isOpen={showRating}
        onClose={() => setShowRating(false)}
        onSubmit={handleRatingSubmit}
      />

      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center justify-between px-4 h-14">
          <Link 
            href="/mobile/repair" 
            className="flex items-center text-gray-600 active:opacity-70"
            onClick={() => trackButtonClick('mobile', 'back_from_detail')}
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm">返回</span>
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">工单详情</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* 状态卡片 */}
      <div className="p-4">
        <div 
          className="rounded-2xl p-5 text-white"
          style={{ backgroundColor: status.color }}
        >
          <div className="flex items-center gap-2 mb-2">
            {status.icon}
            <span className="font-semibold text-lg">{status.label}</span>
          </div>
          <p className="text-white/80 text-sm mb-1">
            工单号：{order.id}
          </p>
          <p className="text-white/70 text-xs">
            {status.description}
          </p>
          
          {/* 紧急标识 */}
          {order.isUrgent && (
            <div className="mt-3 flex items-center gap-1 text-white/90 text-xs bg-white/20 w-fit px-2 py-1 rounded">
              <AlertTriangle className="h-3 w-3" />
              紧急工单
            </div>
          )}
        </div>
      </div>

      {/* 工单信息 */}
      <div className="px-4 pb-4">
        <div className="bg-white rounded-xl p-4 space-y-4">
          <h3 className="font-semibold text-gray-900">报修信息</h3>
          
          {/* 报修类型 */}
          <div className="flex items-center gap-3">
            <span className="text-2xl">
              {order.type === '水务' && '💧'}
              {order.type === '电类' && '⚡'}
              {order.type === '家具' && '🪑'}
              {order.type === '其他' && '🔧'}
            </span>
            <div>
              <p className="font-medium text-gray-900">{order.type}</p>
              <p className="text-xs text-gray-500">报修类型</p>
            </div>
          </div>

          {/* 位置信息 */}
          <div className="flex items-start gap-3">
            <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">
                {order.area} · {order.building} · {order.room}
              </p>
              <p className="text-xs text-gray-500">报修位置</p>
            </div>
          </div>

          {/* 时间 */}
          <div className="flex items-start gap-3">
            <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
            <div>
              <p className="font-medium text-gray-900">{order.submitTime}</p>
              <p className="text-xs text-gray-500">提交时间</p>
            </div>
          </div>

          {/* 联系人信息 */}
          {(order.contactName || order.contactPhone) && (
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500 mb-2">联系人信息</p>
              <div className="flex items-center justify-between">
                <div>
                  {order.contactName && (
                    <p className="text-sm text-gray-700">{order.contactName}</p>
                  )}
                  {order.contactPhone && (
                    <p className="text-sm text-gray-500">{order.contactPhone}</p>
                  )}
                </div>
                {order.contactPhone && (
                  <button
                    onClick={() => makePhoneCall(order.contactPhone!)}
                    className="w-8 h-8 bg-green-50 rounded-full flex items-center justify-center active:opacity-70"
                  >
                    <Phone className="h-4 w-4 text-green-600" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 问题描述 */}
          <div className="pt-3 border-t">
            <p className="text-xs text-gray-500 mb-2">问题描述</p>
            <p className="text-gray-700 text-sm leading-relaxed">{order.description}</p>
          </div>

          {/* 图片 */}
          {order.images && order.images.length > 0 && (
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500 mb-2">现场图片</p>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {order.images.map((image, index) => (
                  <img 
                    key={index}
                    src={image}
                    alt={`现场图片 ${index + 1}`}
                    className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                  />
                ))}
              </div>
            </div>
          )}

          {/* 驳回原因（仅已中止状态显示） */}
          {order.status === '已中止' && order.cancelReason && (
            <div className="pt-3 border-t">
              <p className="text-xs text-gray-500 mb-2">驳回原因</p>
              <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                <p className="text-sm text-red-700">{order.cancelReason}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 维修人员信息 */}
      {order.staff && (
        <div className="px-4 pb-4">
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-3">维修人员</h3>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{order.staff.name}</p>
                  <p className="text-xs text-gray-500">专业维修师傅</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => makePhoneCall(order.staff!.phone)}
                  className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center active:opacity-70"
                >
                  <Phone className="h-5 w-5 text-green-600" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 进度时间轴 */}
      {order.progress && order.progress.length > 0 && (
        <div className="px-4 pb-4">
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-4">处理进度</h3>
            <div className="space-y-4">
              {order.progress.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      index === 0 ? 'bg-blue-500' : 'bg-gray-300'
                    )} />
                    {index < order.progress!.length - 1 && (
                      <div className="w-px h-full bg-gray-200 mt-1" />
                    )}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm text-gray-500">{item.time}</p>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">
                      {item.action}
                      {item.operator && (
                        <span className="text-gray-500 font-normal"> · {item.operator}</span>
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 评价信息 */}
      {order.rating && (
        <div className="px-4 pb-4">
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-3">我的评价</h3>
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star}
                  className={cn(
                    'h-5 w-5',
                    star <= order.rating!
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  )}
                />
              ))}
            </div>
            {order.comment && (
              <p className="text-sm text-gray-600">{order.comment}</p>
            )}
          </div>
        </div>
      )}

      {/* 底部操作按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t max-w-md mx-auto">
        {order.status === '待评价' && (
          <button
            onClick={() => {
              trackButtonClick('mobile', 'open_rating');
              setShowRating(true);
            }}
            className="w-full bg-orange-500 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 active:opacity-80"
          >
            <Star className="h-5 w-5" />
            立即评价
          </button>
        )}
        {order.status === '待受理' && (
          <div className="flex gap-3">
            <button
              onClick={handleCancel}
              className="flex-1 bg-gray-100 text-gray-700 font-medium py-3.5 rounded-xl active:bg-gray-200"
            >
              取消工单
            </button>
            <button
              onClick={handleUrgency}
              disabled={isUrgency}
              className={cn(
                'flex-1 font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 active:opacity-80',
                isUrgency 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-blue-600 text-white'
              )}
            >
              {isUrgency ? '已催办' : '催办一下'}
            </button>
          </div>
        )}
        {(order.status === '已派工' || order.status === '维修中') && order.staff && (
          <div className="flex gap-3">
            <button
              onClick={() => makePhoneCall(order.staff!.phone)}
              className="flex-1 bg-green-500 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 active:opacity-80"
            >
              <Phone className="h-5 w-5" />
              联系维修员
            </button>
          </div>
        )}
        {(order.status === '已评价' || order.status === '已中止') && (
          <Link href="/mobile/repair">
            <button className="w-full bg-gray-100 text-gray-700 font-medium py-3.5 rounded-xl active:bg-gray-200">
              返回列表
            </button>
          </Link>
        )}
      </div>
    </div>
  );
}

// ==================== 页面组件 ====================

export default function RepairDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-10 w-10 text-blue-500 animate-spin" />
      </div>
    }>
      <RepairDetailContent />
    </Suspense>
  );
}
