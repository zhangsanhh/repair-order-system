'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import {
  ChevronLeft,
  MapPin,
  User,
  Phone,
  Clock,
  AlertTriangle,
  Camera,
  Upload,
  CheckCircle2,
  PlayCircle,
  Wrench,
  Loader2,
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
  staff?: {
    name: string;
    phone: string;
  };
  progress?: {
    time: string;
    action: string;
    operator?: string;
  }[];
  beforeImages?: string[];
  afterImages?: string[];
  repairNote?: string;
}

// ==================== 状态配置 ====================

const statusConfig: Record<OrderStatus, { label: string; color: string; bgColor: string }> = {
  '待接单': { label: '待接单', color: '#F59E0B', bgColor: '#FEF3C7' },
  '已接单': { label: '已接单', color: '#3B82F6', bgColor: '#DBEAFE' },
  '维修中': { label: '维修中', color: '#8B5CF6', bgColor: '#EDE9FE' },
  '待评价': { label: '待评价', color: '#F97316', bgColor: '#FFEDD5' },
  '已完成': { label: '已完成', color: '#10B981', bgColor: '#D1FAE5' },
};

// ==================== 数据生成函数（与列表页保持一致）====================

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
  '墙壁插座松动',
  '日光灯闪烁',
  '门铃不响',
  '暖气片漏水',
  '排气扇不转',
];

const userNames = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十', '钱十一', '陈十二'];

// 生成所有工单的函数
function generateAllOrders(): RepairOrder[] {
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
    const isUrgent = i % 5 === 0;
    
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
    
    // 根据状态添加进度信息
    const progress: { time: string; action: string; operator?: string }[] = [
      { time: dateStr, action: '用户提交报修申请' },
    ];
    
    if (status !== '待接单') {
      progress.push({ time: format(new Date(date.getTime() + 15 * 60000), 'yyyy.MM.dd HH:mm'), action: '张师傅接单', operator: '张师傅' });
    }
    if (status === '维修中' || status === '待评价' || status === '已完成') {
      progress.push({ time: format(new Date(date.getTime() + 45 * 60000), 'yyyy.MM.dd HH:mm'), action: '开始维修', operator: '张师傅' });
    }
    if (status === '待评价' || status === '已完成') {
      progress.push({ time: format(new Date(date.getTime() + 90 * 60000), 'yyyy.MM.dd HH:mm'), action: '维修完成', operator: '张师傅' });
    }
    
    order.progress = progress;
    
    // 非待接单状态添加维修员信息
    if (status !== '待接单') {
      order.staff = { name: '张师傅', phone: '13800138000' };
    }
    
    // 维修中和已完成添加上传图片示例
    if (status === '维修中' || status === '待评价' || status === '已完成') {
      order.beforeImages = ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop'];
    }
    if (status === '已完成') {
      order.afterImages = ['https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop'];
      order.repairNote = '已修复完成，测试正常';
    }
    
    orders.push(order);
  }
  
  return orders;
}

// 所有工单数据
const allOrders = generateAllOrders();

// 创建ID到工单的映射
const orderDetailsMap: Record<string, RepairOrder> = allOrders.reduce((map, order) => {
  map[order.id] = order;
  return map;
}, {} as Record<string, RepairOrder>);

// ==================== 详情内容组件 ====================

function StaffRepairDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');
  
  const [order, setOrder] = useState<RepairOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [repairNote, setRepairNote] = useState('');
  const [beforeImages, setBeforeImages] = useState<string[]>([]);
  const [afterImages, setAfterImages] = useState<string[]>([]);

  useEffect(() => {
    // 模拟加载
    setTimeout(() => {
      if (orderId && orderDetailsMap[orderId]) {
        const orderData = orderDetailsMap[orderId];
        setOrder(orderData);
        setRepairNote(orderData.repairNote || '');
        setBeforeImages(orderData.beforeImages || []);
        setAfterImages(orderData.afterImages || []);
      }
      setIsLoading(false);
    }, 300);
  }, [orderId]);

  // 接单
  const handleAccept = () => {
    if (!order) return;
    setIsProcessing(true);
    setTimeout(() => {
      const updatedOrder = { ...order, status: '已接单' as OrderStatus };
      setOrder(updatedOrder);
      setIsProcessing(false);
      toast.success('接单成功');
    }, 800);
  };

  // 开始维修
  const handleStartRepair = () => {
    if (!order) return;
    
    // 校验：至少需要一张维修前照片
    if (beforeImages.length === 0) {
      toast.error('请先上传维修前照片再开始维修');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      const updatedOrder = { ...order, status: '维修中' as OrderStatus };
      setOrder(updatedOrder);
      setIsProcessing(false);
      toast.success('开始维修');
    }, 800);
  };

  // 完成维修
  const handleComplete = () => {
    if (!order) return;
    
    // 校验：至少需要一张维修后照片
    if (afterImages.length === 0) {
      toast.error('请先上传维修后照片再完成维修');
      return;
    }
    
    // 校验：需要填写维修记录
    if (!repairNote.trim()) {
      toast.error('请填写维修记录');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      const updatedOrder = { 
        ...order, 
        status: '已完成' as OrderStatus,
        repairNote,
        beforeImages,
        afterImages,
      };
      setOrder(updatedOrder);
      setIsProcessing(false);
      toast.success('维修已完成');
    }, 800);
  };

  // 拨打电话
  const makePhoneCall = (phone: string) => {
    toast.success(`正在拨打 ${phone}`);
  };

  // 模拟上传图片
  const uploadImage = (type: 'before' | 'after') => {
    const sampleImages = [
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=400&fit=crop',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
    ];
    const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    
    if (type === 'before') {
      if (beforeImages.length >= 3) {
        toast.error('最多上传3张维修前照片');
        return;
      }
      setBeforeImages([...beforeImages, `${randomImage}&t=${Date.now()}`]);
    } else {
      if (afterImages.length >= 3) {
        toast.error('最多上传3张维修后照片');
        return;
      }
      setAfterImages([...afterImages, `${randomImage}&t=${Date.now()}`]);
    }
    toast.success('照片已添加');
  };

  // 删除图片
  const removeImage = (type: 'before' | 'after', index: number) => {
    if (type === 'before') {
      setBeforeImages(beforeImages.filter((_, i) => i !== index));
    } else {
      setAfterImages(afterImages.filter((_, i) => i !== index));
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="text-center">
          <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">工单不存在</p>
          <Link 
            href="/staff/repair" 
            className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm"
          >
            返回列表
          </Link>
        </div>
      </div>
    );
  }

  const status = statusConfig[order.status];

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/staff/repair" className="flex items-center text-gray-600">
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
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm mb-1">{order.id}</p>
              <p className="text-xl font-semibold">{status.label}</p>
            </div>
            {order.isUrgent && (
              <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm font-medium">紧急</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 工单信息 */}
      <div className="px-4 pb-4 space-y-4">
        {/* 基本信息 */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-gray-900 mb-4">工单信息</h3>
          
          <div className="space-y-3">
            {/* 类型 */}
            <div className="flex items-center gap-3">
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
                <p className="font-medium text-gray-900">{order.type}</p>
                <p className="text-xs text-gray-500">报修类型</p>
              </div>
            </div>

            {/* 位置 */}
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
          </div>
        </div>

        {/* 用户信息 */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-gray-900 mb-4">报修人信息</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-gray-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{order.userName}</p>
                <p className="text-xs text-gray-500">{order.userPhone}</p>
              </div>
            </div>
            <button
              onClick={() => makePhoneCall(order.userPhone)}
              className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center"
            >
              <Phone className="h-5 w-5 text-green-600" />
            </button>
          </div>
        </div>

        {/* 问题描述 */}
        <div className="bg-white rounded-xl p-4">
          <h3 className="font-semibold text-gray-900 mb-3">问题描述</h3>
          <p className="text-gray-700 text-sm leading-relaxed">{order.description}</p>
        </div>

        {/* 维修前照片（仅在已接单或之后显示） */}
        {(order.status === '已接单' || order.status === '维修中' || order.status === '已完成') && (
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-3">
              维修前照片
              <span className="text-xs text-gray-400 font-normal ml-1">（可选，最多3张）</span>
            </h3>
            <div className="flex gap-3">
              {beforeImages.map((img, index) => (
                <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden">
                  <img src={img} alt={`维修前 ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage('before', index)}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
              {beforeImages.length < 3 && order.status !== '已完成' && (
                <button
                  onClick={() => uploadImage('before')}
                  className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                >
                  <Camera className="h-5 w-5 text-gray-400" />
                  <span className="text-xs text-gray-400">添加</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 维修记录（仅在维修中或之后显示） */}
        {(order.status === '维修中' || order.status === '已完成') && (
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-3">
              维修记录
              <span className="text-xs text-gray-400 font-normal ml-1">（选填）</span>
            </h3>
            <textarea
              value={repairNote}
              onChange={(e) => setRepairNote(e.target.value)}
              placeholder="请记录维修过程、更换的配件等信息..."
              rows={3}
              disabled={order.status === '已完成'}
              className={cn(
                'w-full p-3 rounded-lg text-sm resize-none focus:outline-none focus:ring-2',
                order.status === '已完成'
                  ? 'bg-gray-50 text-gray-600'
                  : 'bg-gray-50 focus:ring-blue-500'
              )}
            />
          </div>
        )}

        {/* 维修后照片（仅在维修中或之后显示） */}
        {(order.status === '维修中' || order.status === '已完成') && (
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-3">
              维修后照片
              <span className="text-xs text-gray-400 font-normal ml-1">（可选，最多3张）</span>
            </h3>
            <div className="flex gap-3">
              {afterImages.map((img, index) => (
                <div key={index} className="relative w-20 h-20 rounded-lg overflow-hidden">
                  <img src={img} alt={`维修后 ${index + 1}`} className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage('after', index)}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                </div>
              ))}
              {afterImages.length < 3 && order.status !== '已完成' && (
                <button
                  onClick={() => uploadImage('after')}
                  className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-colors"
                >
                  <Camera className="h-5 w-5 text-gray-400" />
                  <span className="text-xs text-gray-400">添加</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 处理进度 */}
        {order.progress && order.progress.length > 0 && (
          <div className="bg-white rounded-xl p-4">
            <h3 className="font-semibold text-gray-900 mb-4">处理进度</h3>
            <div className="space-y-4">
              {order.progress.map((item, index) => (
                <div key={index} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      index === 0 ? 'bg-blue-600' : 'bg-gray-300'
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
        )}
      </div>

      {/* 底部操作按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t max-w-md mx-auto z-40">
        {order.status === '待接单' && (
          <button
            onClick={handleAccept}
            disabled={isProcessing}
            className="w-full bg-blue-600 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                处理中...
              </>
            ) : (
              '接单'
            )}
          </button>
        )}

        {order.status === '已接单' && (
          <button
            onClick={handleStartRepair}
            disabled={isProcessing}
            className="w-full bg-purple-600 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                <PlayCircle className="h-5 w-5" />
                开始维修
              </>
            )}
          </button>
        )}

        {order.status === '维修中' && (
          <button
            onClick={handleComplete}
            disabled={isProcessing}
            className="w-full bg-green-600 text-white font-medium py-3.5 rounded-xl flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-5 w-5" />
                完成维修
              </>
            )}
          </button>
        )}

        {order.status === '已完成' && (
          <Link href="/staff/repair">
            <button className="w-full bg-gray-100 text-gray-700 font-medium py-3.5 rounded-xl">
              返回列表
            </button>
          </Link>
        )}
      </div>
    </div>
  );
}

// ==================== 页面组件 ====================

export default function StaffRepairDetailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    }>
      <StaffRepairDetailContent />
    </Suspense>
  );
}
