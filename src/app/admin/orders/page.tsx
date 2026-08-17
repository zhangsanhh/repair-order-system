'use client';

import { useState, useMemo, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  trackPageView,
  trackButtonClick,
  trackFormSubmit,
  trackFormError,
  trackStatusChange,
  trackSearch,
  trackFilter,
  trackExport,
  trackImport,
} from '@/lib/track';
import {
  Search,
  Plus,
  Eye,
  UserCheck,
  CheckCircle,
  XCircle,
  RotateCcw,
  Download,
  Upload,
  FileSpreadsheet,
  CalendarIcon,
  MapPin,
  Phone,
  User,
  Wrench,
  FileText,
  Image as ImageIcon,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Star,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { mockBOrders } from '@/lib/mock-data';

// ==================== 数据类型定义 ====================

type OrderStatus = '待受理' | '已派工' | '维修中' | '待评价' | '已评价' | '已中止';

interface WorkOrder {
  id: string;
  type: string;
  area: string;
  building: string;
  room: string;
  status: OrderStatus;
  submitTime: string;
  userName: string;
  userPhone: string;
  description: string;
  images?: string[];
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
  priority?: string;
  cancelReason?: string;
  isRestored?: boolean;
}

const staffList = ['张师傅', '李师傅', '王师傅', '赵师傅', '刘师傅'];

const statusConfig: Record<OrderStatus, { label: string; className: string; color: string }> = {
  '待受理': { label: '待受理', className: 'bg-yellow-100 text-yellow-800 border-yellow-200', color: '#EAB308' },
  '已派工': { label: '已派工', className: 'bg-blue-100 text-blue-800 border-blue-200', color: '#3B82F6' },
  '维修中': { label: '维修中', className: 'bg-purple-100 text-purple-800 border-purple-200', color: '#9333EA' },
  '待评价': { label: '待评价', className: 'bg-orange-100 text-orange-800 border-orange-200', color: '#F97316' },
  '已评价': { label: '已评价', className: 'bg-green-100 text-green-800 border-green-200', color: '#22C55E' },
  '已中止': { label: '已中止', className: 'bg-gray-100 text-gray-800 border-gray-200', color: '#6B7280' },
};

// ==================== 评价弹窗 ====================

function RatingViewModal({ 
  isOpen, 
  onClose, 
  order 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  order: WorkOrder | null;
}) {
  if (!isOpen || !order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>查看用户评价</DialogTitle>
          <DialogDescription>工单 {order.id} 的用户评价详情</DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div>
            <Label className="text-sm text-gray-500">星级评分</Label>
            <div className="flex items-center gap-1 mt-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star}
                  className={cn(
                    'h-6 w-6',
                    star <= (order.rating || 0)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  )}
                />
              ))}
            </div>
          </div>
          
          <div>
            <Label className="text-sm text-gray-500">评价内容</Label>
            <div className="mt-2 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-700">
                {order.comment || '用户未填写评价内容'}
              </p>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onClose}>关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ==================== 导出Excel功能 ====================

function exportToExcel(orders: WorkOrder[]) {
  // 创建CSV内容
  const headers = ['工单号', '类型', '区域', '楼栋', '房间', '状态', '提交时间', '报修人', '手机号', '问题描述', '维修员', '优先级'];
  const csvContent = [
    headers.join(','),
    ...orders.map(order => [
      order.id,
      order.type,
      order.area,
      order.building,
      order.room,
      order.status,
      order.submitTime,
      order.userName,
      order.userPhone,
      `"${order.description.replace(/"/g, '""')}"`,
      order.staff?.name || '',
      order.priority || '',
    ].join(','))
  ].join('\n');

  // 创建Blob并下载
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `报修工单_${format(new Date(), 'yyyyMMddHHmmss')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ==================== 主组件 ====================

export default function OrdersPage() {
  // 页面埋点
  useEffect(() => {
    trackPageView('admin', 'orders_management');
  }, []);

  // ---- 状态管理 ----
  const [orders, setOrders] = useState<WorkOrder[]>(mockBOrders as any);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<any>(undefined);
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  
  // 临时筛选状态（用于非实时搜索）
  const [tempSearchQuery, setTempSearchQuery] = useState('');
  const [tempStatusFilter, setTempStatusFilter] = useState<string>('all');
  const [tempTypeFilter, setTempTypeFilter] = useState<string>('all');
  const [tempAreaFilter, setTempAreaFilter] = useState<string>('all');
  const [tempDateRange, setTempDateRange] = useState<any>(undefined);
  
  // 弹窗状态
  const [detailOrder, setDetailOrder] = useState<WorkOrder | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [assignOrder, setAssignOrder] = useState<WorkOrder | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [isReassign, setIsReassign] = useState(false); // 标记是否是改派
  const [selectedStaff, setSelectedStaff] = useState('');
  const [rejectOrder, setRejectOrder] = useState<WorkOrder | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [completeOrder, setCompleteOrder] = useState<WorkOrder | null>(null);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [ratingViewOrder, setRatingViewOrder] = useState<WorkOrder | null>(null);
  const [ratingViewOpen, setRatingViewOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState<WorkOrder | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isBatchDelete, setIsBatchDelete] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importPreviewOpen, setImportPreviewOpen] = useState(false);
  
  // 新建工单表单状态
  const [newOrderForm, setNewOrderForm] = useState({
    type: '水务',
    area: '南昌员工宿舍楼',
    building: '',
    room: '',
    userName: '',
    userPhone: '',
    description: '',
    priority: '普通',
  });
  
  // 导入功能状态
  const [importedOrders, setImportedOrders] = useState<Partial<WorkOrder>[]>([]);
  const [importErrors, setImportErrors] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [mockCount, setMockCount] = useState(10);

  // ---- 计算属性 ----
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        !searchQuery ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.userName.includes(searchQuery) ||
        order.userPhone.includes(searchQuery) ||
        order.room.includes(searchQuery) ||
        order.description.includes(searchQuery);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesType = typeFilter === 'all' || order.type === typeFilter;
      const matchesArea = areaFilter === 'all' || order.area === areaFilter;
      
      let matchesDate = true;
      if (dateRange?.from) {
        const orderDate = new Date(order.submitTime.replace(/\./g, '-'));
        matchesDate = orderDate >= dateRange.from;
        if (dateRange.to) {
          matchesDate = matchesDate && orderDate <= dateRange.to;
        }
      }
      
      return matchesSearch && matchesStatus && matchesType && matchesArea && matchesDate;
    });
  }, [orders, searchQuery, statusFilter, typeFilter, areaFilter, dateRange]);

  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredOrders.length / pageSize);

  const statusCount = useMemo(() => ({
    all: orders.length,
    '待受理': orders.filter((o) => o.status === '待受理').length,
    '已派工': orders.filter((o) => o.status === '已派工').length,
    '维修中': orders.filter((o) => o.status === '维修中').length,
    '待评价': orders.filter((o) => o.status === '待评价').length,
    '已评价': orders.filter((o) => o.status === '已评价').length,
    '已中止': orders.filter((o) => o.status === '已中止').length,
  }), [orders]);

  // ---- 事件处理 ----
  
  // 搜索按钮点击
  const handleSearch = () => {
    setSearchQuery(tempSearchQuery);
    setStatusFilter(tempStatusFilter);
    setTypeFilter(tempTypeFilter);
    setAreaFilter(tempAreaFilter);
    setDateRange(tempDateRange);
    setCurrentPage(1);
    setLoading(true);
    
    // 埋点
    trackSearch('admin', 'order_search', tempSearchQuery, filteredOrders.length);
    trackFilter('admin', 'status_filter', tempStatusFilter);
    trackFilter('admin', 'type_filter', tempTypeFilter);
    trackFilter('admin', 'area_filter', tempAreaFilter);
    
    setTimeout(() => {
      setLoading(false);
      // 需要重新计算，这里使用临时筛选条件先模拟结果
      const tempFiltered = orders.filter((order) => {
        const matchesSearch =
          !tempSearchQuery ||
          order.id.toLowerCase().includes(tempSearchQuery.toLowerCase()) ||
          order.userName.includes(tempSearchQuery) ||
          order.userPhone.includes(tempSearchQuery) ||
          order.room.includes(tempSearchQuery) ||
          order.description.includes(tempSearchQuery);
        const matchesStatus = tempStatusFilter === 'all' || order.status === tempStatusFilter;
        const matchesType = tempTypeFilter === 'all' || order.type === tempTypeFilter;
        const matchesArea = tempAreaFilter === 'all' || order.area === tempAreaFilter;
        
        let matchesDate = true;
        if (tempDateRange?.from) {
          const orderDate = new Date(order.submitTime.replace(/\./g, '-'));
          matchesDate = orderDate >= tempDateRange.from;
          if (tempDateRange.to) {
            matchesDate = matchesDate && orderDate <= tempDateRange.to;
          }
        }
        
        return matchesSearch && matchesStatus && matchesType && matchesArea && matchesDate;
      });
      
      if (tempFiltered.length === 0) {
        toast.error('未找到匹配的工单，请调整筛选条件');
      } else {
        toast.success(`找到 ${tempFiltered.length} 条工单记录`);
      }
    }, 500);
  };

  // 重置筛选
  const handleReset = () => {
    setTempSearchQuery('');
    setTempStatusFilter('all');
    setTempTypeFilter('all');
    setTempAreaFilter('all');
    setTempDateRange(undefined);
    setSearchQuery('');
    setStatusFilter('all');
    setTypeFilter('all');
    setAreaFilter('all');
    setDateRange(undefined);
    setCurrentPage(1);
    toast.success('筛选条件已重置');
  };

  // 生成工单号（带查重机制）
  const generateOrderId = (existingIds: string[] = []) => {
    let attempts = 0;
    const maxAttempts = 100;
    
    while (attempts < maxAttempts) {
      const now = new Date();
      const datePart = format(now, 'yyyyMMdd');
      const randomPart = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
      const id = `WO${datePart}${randomPart}`;
      
      if (!existingIds.includes(id)) {
        return id;
      }
      attempts++;
    }
    
    // 如果100次尝试都失败，使用时间戳保证唯一性
    const now = new Date();
    const timestampPart = now.getTime().toString().slice(-6);
    return `WO${format(now, 'yyyyMMdd')}${timestampPart}`;
  };

  // 手机号格式验证
  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  };

  // 房间号格式验证
  const validateRoom = (room: string): boolean => {
    return room.trim().length >= 2 && /^\d+$/.test(room.trim());
  };

  // 新建工单
  const handleCreateOrder = () => {
    if (!newOrderForm.building || !newOrderForm.room || !newOrderForm.userName || !newOrderForm.userPhone || !newOrderForm.description) {
      toast.error('请填写完整的工单信息');
      trackFormError('admin', 'create_order', 'validation', '表单验证失败');
      return;
    }
    
    // 手机号格式验证
    if (!validatePhone(newOrderForm.userPhone)) {
      toast.error('请输入正确的手机号格式');
      trackFormError('admin', 'create_order', 'phone_invalid', '手机号格式错误');
      return;
    }
    
    // 房间号格式验证
    if (!validateRoom(newOrderForm.room)) {
      toast.error('房间号格式不正确，请输入纯数字（如101）');
      trackFormError('admin', 'create_order', 'room_invalid', '房间号格式错误');
      return;
    }
    
    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', 'create_order', { type: newOrderForm.type });
    
    const existingIds = orders.map(o => o.id);
    const newOrder: WorkOrder = {
      id: generateOrderId(existingIds),
      type: newOrderForm.type,
      area: newOrderForm.area,
      building: newOrderForm.building,
      room: newOrderForm.room,
      status: '待受理',
      submitTime: format(new Date(), 'yyyy.MM.dd HH:mm'),
      userName: newOrderForm.userName,
      userPhone: newOrderForm.userPhone,
      description: newOrderForm.description,
      priority: newOrderForm.priority,
    };
    
    setTimeout(() => {
      setOrders(prev => [newOrder, ...prev]);
      setLoading(false);
      setCreateOpen(false);
      setNewOrderForm({
        type: '水务',
        area: '南昌员工宿舍楼',
        building: '',
        room: '',
        userName: '',
        userPhone: '',
        description: '',
        priority: '普通',
      });
      trackFormSubmit('admin', 'create_order', true, { orderId: newOrder.id });
      toast.success(`工单 ${newOrder.id} 创建成功`);
    }, 800);
  };

  // 删除单个工单
  const handleDelete = (order: WorkOrder) => {
    setDeleteOrder(order);
    setIsBatchDelete(false);
    setDeleteOpen(true);
  };

  // 批量删除
  const handleBatchDelete = () => {
    if (selectedOrders.length === 0) {
      toast.error('请先选择要删除的工单');
      return;
    }
    setIsBatchDelete(true);
    setDeleteOpen(true);
  };

  // 确认删除
  const confirmDelete = () => {
    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', isBatchDelete ? 'batch_delete_orders' : 'delete_order', {
      orderIds: isBatchDelete ? selectedOrders : deleteOrder?.id,
    });
    
    setTimeout(() => {
      if (isBatchDelete) {
        setOrders(prev => prev.filter(o => !selectedOrders.includes(o.id)));
        setSelectedOrders([]);
        toast.success('批量删除成功');
        trackFormSubmit('admin', 'batch_delete', true, { count: selectedOrders.length });
      } else if (deleteOrder) {
        setOrders(prev => prev.filter(o => o.id !== deleteOrder.id));
        toast.success(`工单 ${deleteOrder.id} 删除成功`);
        trackFormSubmit('admin', 'delete_order', true, { orderId: deleteOrder.id });
      }
      setLoading(false);
      setDeleteOpen(false);
      setDeleteOrder(null);
      setIsBatchDelete(false);
    }, 800);
  };

  // ==================== 导入功能相关函数 ====================

  // 下载导入模板
  const downloadTemplate = () => {
    const headers = ['类型', '区域', '楼栋', '房间', '报修人', '手机号', '问题描述', '优先级'];
    const exampleRow = ['水务', '南昌员工宿舍楼', '1栋', '101', '张三', '13800138000', '水龙头漏水', '普通'];
    const csvContent = [headers.join(','), exampleRow.join(',')].join('\n');
    
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = '工单导入模板.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success('模板下载成功');
  };

  // 解析CSV文件
  const parseCSV = (content: string): Partial<WorkOrder>[] => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('CSV文件格式错误：至少需要表头和一行数据');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const orders: Partial<WorkOrder>[] = [];
    const errors: string[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      
      if (values.length < 6) {
        errors.push(`第${i + 1}行：数据列数不足`);
        continue;
      }

      const order: Partial<WorkOrder> = {
        type: values[0] || '水务',
        area: values[1] || '南昌员工宿舍楼',
        building: values[2] || '',
        room: values[3] || '',
        userName: values[4] || '',
        userPhone: values[5] || '',
        description: values[6] || '',
        priority: values[7] || '普通',
        status: '待受理' as OrderStatus,
        submitTime: format(new Date(), 'yyyy.MM.dd HH:mm'),
      };

      // 验证必填字段
      if (!order.building) errors.push(`第${i + 1}行：楼栋不能为空`);
      if (!order.room) errors.push(`第${i + 1}行：房间号不能为空`);
      if (!order.userName) errors.push(`第${i + 1}行：报修人不能为空`);
      if (!order.userPhone) errors.push(`第${i + 1}行：手机号不能为空`);
      if (!order.description) errors.push(`第${i + 1}行：问题描述不能为空`);

      if (!errors.some(e => e.includes(`第${i + 1}行`))) {
        orders.push(order);
      }
    }

    setImportErrors(errors);
    return orders;
  };

  // 处理文件上传
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast.error('请上传CSV格式的文件');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsedOrders = parseCSV(content);
        
        if (parsedOrders.length === 0) {
          toast.error('没有有效的工单数据');
          return;
        }

        setImportedOrders(parsedOrders);
        setImportPreviewOpen(true);
        toast.success(`成功解析 ${parsedOrders.length} 条工单数据`);
      } catch (error) {
        toast.error('文件解析失败：' + (error as Error).message);
      }
    };
    reader.readAsText(file);
    
    // 清空input，允许再次选择同一文件
    e.target.value = '';
  };

  // 生成模拟数据
  const generateMockData = () => {
    const repairTypes = ['水务', '电类', '家具', '其他'];
    const areas = ['南昌员工宿舍楼', '长沙员工宿舍楼', '上海员工宿舍楼', '北京员工宿舍楼'];
    const priorities = ['普通', '紧急', '非常紧急'];
    const descriptions = [
      '水龙头漏水',
      '灯管不亮',
      '衣柜门松动',
      '空调遥控器失灵',
      '下水道堵塞',
      '插座无电',
      '淋浴喷头出水小',
      '窗户把手坏了',
      '马桶水箱漏水',
      '门锁坏了',
    ];
    const names = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十'];

    const mockOrders: Partial<WorkOrder>[] = [];

    for (let i = 0; i < mockCount; i++) {
      const building = Math.floor(Math.random() * 10) + 1;
      const room = Math.floor(Math.random() * 500) + 101;
      const name = names[Math.floor(Math.random() * names.length)];
      const phone = `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`;

      mockOrders.push({
        type: repairTypes[Math.floor(Math.random() * repairTypes.length)],
        area: areas[Math.floor(Math.random() * areas.length)],
        building: `${building}栋`,
        room: `${room}`,
        userName: name,
        userPhone: phone,
        description: descriptions[Math.floor(Math.random() * descriptions.length)],
        priority: priorities[Math.floor(Math.random() * priorities.length)],
        status: '待受理' as OrderStatus,
        submitTime: format(new Date(), 'yyyy.MM.dd HH:mm'),
      });
    }

    setImportedOrders(mockOrders);
    setImportErrors([]);
    setImportPreviewOpen(true);
    toast.success(`成功生成 ${mockCount} 条模拟工单数据`);
  };

  // 确认导入
  const confirmImport = () => {
    if (isImporting) return; // 防止重复点击
    
    setIsImporting(true);
    
    // 埋点
    trackButtonClick('admin', 'import_orders', { count: importedOrders.length });
    
    setTimeout(() => {
      const existingIds = orders.map(o => o.id);
      const newOrders: WorkOrder[] = importedOrders.map(order => ({
        ...order,
        id: generateOrderId(existingIds),
      } as WorkOrder));

      setOrders(prev => [...newOrders, ...prev]);
      setIsImporting(false);
      setImportPreviewOpen(false);
      setImportOpen(false);
      setImportedOrders([]);
      setImportErrors([]);
      trackImport('admin', 'orders', true, newOrders.length, 0);
      toast.success(`成功导入 ${newOrders.length} 条工单`);
    }, 1000);
  };

  // 导出数据
  const handleExport = () => {
    trackButtonClick('admin', 'export_orders');
    if (filteredOrders.length === 0) {
      toast.error('没有可导出的数据');
      trackFormError('admin', 'export', 'no_data', '没有可导出的数据');
      return;
    }
    trackExport('admin', 'orders', filteredOrders.length);
    toast.success(`正在导出 ${filteredOrders.length} 条工单数据...`);
    setTimeout(() => {
      exportToExcel(filteredOrders);
      toast.success('导出成功！文件已下载');
    }, 500);
  };



  // 指派维修员
  const handleAssign = () => {
    if (!selectedStaff) {
      toast.error('请选择维修员');
      trackFormError('admin', 'assign_order', 'no_staff', '未选择维修员');
      return;
    }
    if (!assignOrder) return;

    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', isReassign ? 'reassign_order' : 'assign_order', {
      orderId: assignOrder.id,
      staff: selectedStaff,
    });
    trackStatusChange('admin', 'order', assignOrder.id, assignOrder.status, '已派工');
    
    setTimeout(() => {
      setOrders(prev => prev.map(o => 
        o.id === assignOrder.id 
          ? { ...o, status: '已派工' as OrderStatus, staff: { name: selectedStaff, phone: '13800138000' } }
          : o
      ));
      setLoading(false);
      setAssignOpen(false);
      setSelectedStaff('');
      setAssignOrder(null);
      setIsReassign(false);
      toast.success(`工单 ${assignOrder.id} 已成功指派给 ${selectedStaff}`);
    }, 800);
  };

  // 驳回工单
  const handleReject = () => {
    if (!rejectReason.trim()) {
      toast.error('请输入驳回原因');
      trackFormError('admin', 'reject_order', 'no_reason', '未输入驳回原因');
      return;
    }
    if (!rejectOrder) return;

    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', 'reject_order', {
      orderId: rejectOrder.id,
      reason: rejectReason,
    });
    trackStatusChange('admin', 'order', rejectOrder.id, rejectOrder.status, '已中止');
    
    setTimeout(() => {
      setOrders(prev => prev.map(o => 
        o.id === rejectOrder.id 
          ? { ...o, status: '已中止' as OrderStatus, cancelReason: rejectReason }
          : o
      ));
      setLoading(false);
      setRejectOpen(false);
      setRejectReason('');
      setRejectOrder(null);
      toast.success('工单已驳回');
    }, 800);
  };

  // 标记完成
  const handleComplete = () => {
    if (!completeOrder) return;

    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', 'complete_order', { orderId: completeOrder.id });
    trackStatusChange('admin', 'order', completeOrder.id, completeOrder.status, '待评价');
    
    setTimeout(() => {
      setOrders(prev => prev.map(o => 
        o.id === completeOrder.id 
          ? { ...o, status: '待评价' as OrderStatus }
          : o
      ));
      setLoading(false);
      setCompleteOpen(false);
      setCompleteOrder(null);
      toast.success('工单已标记为完成，等待用户评价');
    }, 800);
  };

  // 恢复工单
  const handleRestore = (order: WorkOrder) => {
    setLoading(true);
    
    // 埋点
    trackButtonClick('admin', 'restore_order', { orderId: order.id });
    trackStatusChange('admin', 'order', order.id, order.status, '待受理');
    
    setTimeout(() => {
      setOrders(prev => prev.map(o => 
        o.id === order.id 
          ? { ...o, status: '待受理' as OrderStatus, isRestored: true }
          : o
      ));
      setLoading(false);
      toast.success(`工单 ${order.id} 已恢复为待受理状态`);
    }, 800);
  };

  // 重新指派
  const handleReassign = (order: WorkOrder) => {
    setAssignOrder(order);
    setIsReassign(true);
    setAssignOpen(true);
  };

  // 复选框全选
  const handleSelectAll = () => {
    if (selectedOrders.length === paginatedOrders.length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(paginatedOrders.map(o => o.id));
    }
  };

  // 复选框单选
  const handleSelectOne = (id: string) => {
    setSelectedOrders(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  // 页码改变
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    setSelectedOrders([]);
  };

  // 获取操作按钮
  const getActionButtons = (order: WorkOrder) => {
    return (
      <>
        <Button 
          size="sm" 
          variant="ghost" 
          className="h-8"
          onClick={() => { setDetailOrder(order); setDetailOpen(true); }}
        >
          <Eye className="h-3 w-3" />
        </Button>
        {order.status === '待受理' && !order.isRestored && (
          <>
            <Button 
              size="sm" 
              className="h-8"
              onClick={() => { setAssignOrder(order); setAssignOpen(true); }}
            >
              <UserCheck className="mr-1 h-3 w-3" />
              派单
            </Button>
            <Button 
              size="sm" 
              variant="outline" 
              className="h-8 text-red-600 hover:bg-red-50"
              onClick={() => { setRejectOrder(order); setRejectOpen(true); }}
            >
              <XCircle className="mr-1 h-3 w-3" />
              驳回
            </Button>
          </>
        )}
        {order.status === '待受理' && order.isRestored && (
          <Button 
            size="sm" 
            className="h-8"
            onClick={() => { setAssignOrder(order); setAssignOpen(true); }}
          >
            <UserCheck className="mr-1 h-3 w-3" />
            派单
          </Button>
        )}
        {order.status === '已派工' && (
          <>
            <Button 
              size="sm" 
              variant="outline"
              className="h-8"
              onClick={() => handleReassign(order)}
            >
              <RotateCcw className="mr-1 h-3 w-3" />
              改派
            </Button>
            <Button 
              size="sm" 
              className="h-8"
              onClick={() => { setCompleteOrder(order); setCompleteOpen(true); }}
            >
              <CheckCircle className="mr-1 h-3 w-3" />
              完工
            </Button>
          </>
        )}
        {order.status === '维修中' && (
          <Button 
            size="sm" 
            className="h-8"
            onClick={() => { setCompleteOrder(order); setCompleteOpen(true); }}
          >
            <CheckCircle className="mr-1 h-3 w-3" />
            标记完成
          </Button>
        )}
        {order.status === '待评价' && (
          <Button 
            size="sm" 
            variant="outline"
            className="h-8"
            onClick={() => toast.info('催促评价功能：已发送提醒给用户')}
          >
            催促评价
          </Button>
        )}
        {order.status === '已评价' && (
          <Button 
            size="sm" 
            variant="outline"
            className="h-8"
            onClick={() => { setRatingViewOrder(order); setRatingViewOpen(true); }}
          >
            查看评价
          </Button>
        )}
        {order.status === '已中止' && (
          <Button 
            size="sm" 
            variant="outline"
            className="h-8"
            onClick={() => handleRestore(order)}
          >
            恢复
          </Button>
        )}
        <Button 
          size="sm" 
          variant="ghost" 
          className="h-8 text-red-600 hover:bg-red-50"
          onClick={() => handleDelete(order)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </>
    );
  };

  // ---- 渲染 ----
  return (
    <div className="space-y-4 max-w-[85%]">
      {/* 评价查看弹窗 */}
      <RatingViewModal 
        isOpen={ratingViewOpen}
        onClose={() => { setRatingViewOpen(false); setRatingViewOrder(null); }}
        order={ratingViewOrder}
      />

      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">工单管理</h1>
          <p className="text-gray-500 mt-1">查看、处理和跟踪所有报修工单</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            导出
          </Button>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            新建工单
          </Button>
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <Upload className="mr-2 h-4 w-4" />
            导入工单
          </Button>
        </div>
      </div>

      {/* ========== 筛选区（天哥公式：顶部） ========== */}
      <Card>
        <CardContent className="p-3">
          <div className="flex flex-wrap gap-3 items-end">
            {/* 搜索输入框 */}
            <div className="w-[480px]">
              <Label className="text-xs text-gray-500 mb-1.5 block">关键词搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="工单编号 / 报修人 / 手机号 / 寝室号 / 问题描述"
                  className="pl-10 w-full"
                  value={tempSearchQuery}
                  onChange={(e) => setTempSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>

            {/* 状态下拉框 */}
            <div className="w-40">
              <Label className="text-xs text-gray-500 mb-1.5 block">工单状态</Label>
              <Select value={tempStatusFilter} onValueChange={(v) => setTempStatusFilter(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="待受理">待受理</SelectItem>
                  <SelectItem value="已派工">已派工</SelectItem>
                  <SelectItem value="维修中">维修中</SelectItem>
                  <SelectItem value="待评价">待评价</SelectItem>
                  <SelectItem value="已评价">已评价</SelectItem>
                  <SelectItem value="已中止">已中止</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 类型下拉框 */}
            <div className="w-32">
              <Label className="text-xs text-gray-500 mb-1.5 block">报修类型</Label>
              <Select value={tempTypeFilter} onValueChange={(v) => setTempTypeFilter(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  <SelectItem value="水务">水务</SelectItem>
                  <SelectItem value="电类">电类</SelectItem>
                  <SelectItem value="家具">家具</SelectItem>
                  <SelectItem value="其他">其他</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 区域下拉框 */}
            <div className="w-48">
              <Label className="text-xs text-gray-500 mb-1.5 block">区域</Label>
              <Select value={tempAreaFilter} onValueChange={(v) => setTempAreaFilter(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="全部区域" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部区域</SelectItem>
                  <SelectItem value="南昌员工宿舍楼">南昌员工宿舍楼</SelectItem>
                  <SelectItem value="长沙员工宿舍楼">长沙员工宿舍楼</SelectItem>
                  <SelectItem value="上海员工宿舍楼">上海员工宿舍楼</SelectItem>
                  <SelectItem value="北京员工宿舍楼">北京员工宿舍楼</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 日期范围 */}
            <div className="w-64">
              <Label className="text-xs text-gray-500 mb-1.5 block">提交时间</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {tempDateRange?.from ? (
                      tempDateRange.to ? (
                        `${format(tempDateRange.from, 'yyyy-MM-dd')} ~ ${format(tempDateRange.to, 'yyyy-MM-dd')}`
                      ) : (
                        format(tempDateRange.from, 'yyyy-MM-dd')
                      )
                    ) : (
                      '选择时间范围'
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="range"
                    selected={tempDateRange}
                    onSelect={(range) => setTempDateRange(range)}
                    initialFocus
                    locale={zhCN}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* 搜索和重置按钮 */}
            <div className="flex gap-2">
              <Button onClick={handleSearch} disabled={loading}>
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========== 功能区（天哥公式：中间） ========== */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        {/* 左侧：状态汇总和批量操作 */}
        <div className="flex flex-wrap gap-2 items-center">
          {/* 状态快速筛选标签 */}
          {Object.entries(statusCount).map(([status, count]) => (
            <Badge
              key={status}
              variant="secondary"
              className={cn(
                'cursor-pointer transition-all',
                (status === 'all' ? tempStatusFilter === 'all' : tempStatusFilter === status)
                  ? 'ring-2 ring-offset-1 ring-blue-500'
                  : 'hover:bg-gray-200'
              )}
              onClick={() => {
                setTempStatusFilter(status === 'all' ? 'all' : status);
              }}
            >
              {status === 'all' ? '全部' : status}
              <span className="ml-1 text-xs">({count})</span>
            </Badge>
          ))}

          <Separator orientation="vertical" className="h-6" />

          {/* 批量操作 */}
          {selectedOrders.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={handleBatchDelete} className="text-red-600 hover:bg-red-50">
                <Trash2 className="mr-1 h-3 w-3" />
                批量删除 ({selectedOrders.length})
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSelectedOrders([])}>
                取消选择
              </Button>
            </>
          )}
        </div>

      </div>

      {/* ========== 列表区（天哥公式：底部） ========== */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="w-12 p-3">
                    <Checkbox 
                      checked={paginatedOrders.length > 0 && selectedOrders.length === paginatedOrders.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">工单编号</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">类型</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">报修位置</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">提交时间</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">报修人</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">维修员</th>
                  <th className="text-left p-3 text-sm font-medium text-gray-500">问题描述</th>
                  <th className="text-right p-3 text-sm font-medium text-gray-500 w-32">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {paginatedOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="p-3 w-32">
                      <Checkbox 
                        checked={selectedOrders.includes(order.id)}
                        onCheckedChange={() => handleSelectOne(order.id)}
                      />
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span className="font-mono text-sm font-medium">{order.id}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                        <Wrench className="h-3 w-3" />
                        {order.type}
                      </Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin className="h-3 w-3 text-gray-400" />
                        {order.area} · {order.building} · {order.room}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge className={cn('border', statusConfig[order.status].className)}>
                        {statusConfig[order.status].label}
                      </Badge>
                    </td>
                    <td className="p-3 text-sm text-gray-600">
                      {order.submitTime}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1 text-sm">
                        <User className="h-3 w-3 text-gray-400" />
                        {order.userName}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <Phone className="h-3 w-3" />
                        {order.userPhone}
                      </div>
                    </td>
                    <td className="p-3 text-sm">
                      {order.staff?.name || '-'}
                    </td>
                    <td className="p-3 max-w-xs">
                      <p className="text-sm text-gray-600 truncate" title={order.description}>
                        {order.description}
                      </p>
                      {order.images && order.images.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          <ImageIcon className="h-3 w-3 text-blue-500" />
                          <span className="text-xs text-blue-500">{order.images.length}张图片</span>
                        </div>
                      )}
                    </td>
                    <td className="p-3 w-32">
                      <div className="flex items-center justify-end gap-2">
                        {getActionButtons(order)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 空状态 */}
          {paginatedOrders.length === 0 && (
            <div className="p-12 text-center">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">暂无工单数据</p>
              <p className="text-sm text-gray-400 mt-1">请尝试调整筛选条件</p>
            </div>
          )}

          {/* 分页 */}
          {paginatedOrders.length > 0 && (
            <div className="flex items-center justify-between p-3 border-t">
              <div className="text-sm text-gray-500">
                显示 {((currentPage - 1) * pageSize) + 1} - {Math.min(currentPage * pageSize, filteredOrders.length)} 条，共 {filteredOrders.length} 条
              </div>
              <div className="flex items-center gap-2">
                <Select value={String(pageSize)} onValueChange={(v) => { setPageSize(Number(v)); setCurrentPage(1); }}>
                  <SelectTrigger className="w-24">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10条/页</SelectItem>
                    <SelectItem value="20">20条/页</SelectItem>
                    <SelectItem value="50">50条/页</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-1">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => handlePageChange(1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronsLeft className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let page = currentPage;
                    if (totalPages <= 5) {
                      page = i + 1;
                    } else if (currentPage <= 3) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      page = totalPages - 4 + i;
                    } else {
                      page = currentPage - 2 + i;
                    }
                    return (
                      <Button
                        key={page}
                        variant={page === currentPage ? 'default' : 'outline'}
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Button>
                    );
                  })}

                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="h-8 w-8 p-0"
                    onClick={() => handlePageChange(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    <ChevronsRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ========== 弹窗组件 ========== */}

      {/* 详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
          {detailOrder && (
            <>
              <DialogHeader>
                <DialogTitle>工单详情</DialogTitle>
                <DialogDescription>{detailOrder.id}</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 py-4">
                {/* 基本信息 */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-gray-500">工单编号</Label>
                    <p className="font-mono text-sm mt-1">{detailOrder.id}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">工单状态</Label>
                    <Badge className={cn('mt-1 border', statusConfig[detailOrder.status].className)}>
                      {statusConfig[detailOrder.status].label}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">报修类型</Label>
                    <p className="text-sm mt-1">{detailOrder.type}</p>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">提交时间</Label>
                    <p className="text-sm mt-1">{detailOrder.submitTime}</p>
                  </div>
                </div>

                <Separator />

                {/* 位置信息 */}
                <div>
                  <Label className="text-xs text-gray-500">报修位置</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm">{detailOrder.area} · {detailOrder.building} · {detailOrder.room}</span>
                  </div>
                </div>

                {/* 报修人信息 */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-gray-500">报修人</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <User className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{detailOrder.userName}</span>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">联系电话</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">{detailOrder.userPhone}</span>
                    </div>
                  </div>
                </div>

                {/* 维修员信息 */}
                {detailOrder.staff && (
                  <>
                    <Separator />
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-xs text-gray-500">维修员</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <User className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">{detailOrder.staff.name}</span>
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">维修员电话</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="h-4 w-4 text-gray-400" />
                          <span className="text-sm">{detailOrder.staff.phone}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                {/* 问题描述 */}
                <div>
                  <Label className="text-xs text-gray-500">问题描述</Label>
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{detailOrder.description}</p>
                  </div>
                </div>

                {/* 图片预览 */}
                {detailOrder.images && detailOrder.images.length > 0 && (
                  <div>
                    <Label className="text-xs text-gray-500">现场照片</Label>
                    <div className="flex gap-2 mt-2">
                      {detailOrder.images.map((img, index) => (
                        <img 
                          key={index} 
                          src={img} 
                          alt={`照片 ${index + 1}`} 
                          className="w-24 h-24 rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* 用户评价 */}
                {detailOrder.rating && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-xs text-gray-500">用户评价</Label>
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-1 mb-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star}
                              className={cn(
                                'h-5 w-5',
                                star <= detailOrder.rating!
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-gray-300'
                              )}
                            />
                          ))}
                        </div>
                        {detailOrder.comment && (
                          <p className="text-sm text-gray-700">{detailOrder.comment}</p>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailOpen(false)}>关闭</Button>
                {getActionButtons(detailOrder)}
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* 派单弹窗 */}
      <Dialog open={assignOpen} onOpenChange={(open) => {
        setAssignOpen(open);
        if (!open) {
          setIsReassign(false);
          setSelectedStaff('');
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isReassign ? '改派维修员' : '指派维修员'}</DialogTitle>
            <DialogDescription>
              为工单 {assignOrder?.id} {isReassign ? '改派' : '指派'}维修人员
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>选择维修员</Label>
              <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择维修员" />
                </SelectTrigger>
                <SelectContent>
                  {staffList
                    .filter(staff => !isReassign || staff !== assignOrder?.staff?.name)
                    .map((staff) => (
                      <SelectItem key={staff} value={staff}>{staff}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {isReassign && assignOrder?.staff?.name && (
                <p className="text-xs text-gray-500">
                  当前维修员：{assignOrder.staff.name}（已排除，不可重复选择）
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setAssignOpen(false); setIsReassign(false); }} disabled={loading}>取消</Button>
            <Button onClick={handleAssign} disabled={loading || (isReassign && selectedStaff === assignOrder?.staff?.name)}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认{isReassign ? '改派' : '派单'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 驳回弹窗 */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>驳回工单</DialogTitle>
            <DialogDescription>
              请输入驳回工单 {rejectOrder?.id} 的原因
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>驳回原因</Label>
              <Textarea
                placeholder="请详细说明驳回原因..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)} disabled={loading}>取消</Button>
            <Button variant="destructive" onClick={handleReject} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认驳回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 完成弹窗 */}
      <Dialog open={completeOpen} onOpenChange={setCompleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>标记完成</DialogTitle>
            <DialogDescription>
              确认工单 {completeOrder?.id} 已维修完成？
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-sm text-gray-600">
              标记完成后，工单状态将变为"待评价"，等待用户对服务进行评价。
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCompleteOpen(false)} disabled={loading}>取消</Button>
            <Button onClick={handleComplete} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认完成
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新建工单弹窗 */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>新建工单</DialogTitle>
            <DialogDescription>填写报修工单信息</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>报修类型</Label>
                <Select 
                  value={newOrderForm.type} 
                  onValueChange={(v) => setNewOrderForm(prev => ({ ...prev, type: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="水务">水务</SelectItem>
                    <SelectItem value="电类">电类</SelectItem>
                    <SelectItem value="家具">家具</SelectItem>
                    <SelectItem value="其他">其他</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>优先级</Label>
                <Select 
                  value={newOrderForm.priority} 
                  onValueChange={(v) => setNewOrderForm(prev => ({ ...prev, priority: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="普通">普通</SelectItem>
                    <SelectItem value="紧急">紧急</SelectItem>
                    <SelectItem value="非常紧急">非常紧急</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>区域</Label>
              <Select 
                value={newOrderForm.area} 
                onValueChange={(v) => setNewOrderForm(prev => ({ ...prev, area: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="南昌员工宿舍楼">南昌员工宿舍楼</SelectItem>
                  <SelectItem value="长沙员工宿舍楼">长沙员工宿舍楼</SelectItem>
                  <SelectItem value="上海员工宿舍楼">上海员工宿舍楼</SelectItem>
                  <SelectItem value="北京员工宿舍楼">北京员工宿舍楼</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>楼栋</Label>
                <Input 
                  placeholder="例如：1栋"
                  value={newOrderForm.building}
                  onChange={(e) => setNewOrderForm(prev => ({ ...prev, building: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>房间号</Label>
                <Input 
                  placeholder="例如：101"
                  value={newOrderForm.room}
                  onChange={(e) => setNewOrderForm(prev => ({ ...prev, room: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>报修人</Label>
                <Input 
                  placeholder="请输入报修人姓名"
                  value={newOrderForm.userName}
                  onChange={(e) => setNewOrderForm(prev => ({ ...prev, userName: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>联系电话</Label>
                <Input 
                  placeholder="请输入联系电话"
                  value={newOrderForm.userPhone}
                  onChange={(e) => setNewOrderForm(prev => ({ ...prev, userPhone: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>问题描述</Label>
              <Textarea 
                placeholder="请详细描述问题..."
                value={newOrderForm.description}
                onChange={(e) => setNewOrderForm(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)} disabled={loading}>取消</Button>
            <Button onClick={handleCreateOrder} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              创建工单
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isBatchDelete ? '批量删除工单' : '删除工单'}</DialogTitle>
            <DialogDescription>
              {isBatchDelete 
                ? `确认删除选中的 ${selectedOrders.length} 个工单？此操作不可恢复。` 
                : `确认删除工单 ${deleteOrder?.id}？此操作不可恢复。`}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <p className="text-sm text-gray-600">
              删除后，相关数据将永久丢失，请谨慎操作。
            </p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)} disabled={loading}>取消</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导入工单弹窗 */}
      <Dialog open={importOpen} onOpenChange={setImportOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>导入工单</DialogTitle>
            <DialogDescription>
              支持CSV文件导入，也可以生成模拟数据用于测试
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* 方式一：文件上传 */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="font-medium">方式一：上传CSV文件</Label>
                <Button variant="ghost" size="sm" onClick={downloadTemplate}>
                  <Download className="mr-1 h-4 w-4" />
                  下载模板
                </Button>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <FileSpreadsheet className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-1">点击或拖拽文件到此处</p>
                  <p className="text-sm text-gray-400">支持 .csv 格式文件</p>
                </label>
              </div>
            </div>

            <Separator />

            {/* 方式二：生成模拟数据 */}
            <div className="space-y-4">
              <Label className="font-medium">方式二：生成模拟数据（用于测试）</Label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <Label className="text-xs text-gray-500">生成数量</Label>
                  <Select 
                    value={String(mockCount)} 
                    onValueChange={(v) => setMockCount(Number(v))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5条</SelectItem>
                      <SelectItem value="10">10条</SelectItem>
                      <SelectItem value="20">20条</SelectItem>
                      <SelectItem value="50">50条</SelectItem>
                      <SelectItem value="100">100条</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={generateMockData} className="mt-6">
                  <FileSpreadsheet className="mr-2 h-4 w-4" />
                  生成数据
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                ⚠️ 此功能仅用于测试环境，请勿在生产环境使用
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setImportOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 导入预览弹窗 */}
      <Dialog open={importPreviewOpen} onOpenChange={setImportPreviewOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>预览导入数据</DialogTitle>
            <DialogDescription>
              共 {importedOrders.length} 条工单数据，请确认后导入
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {/* 错误提示 */}
            {importErrors.length > 0 && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="text-sm font-medium text-red-800 mb-2">数据验证警告</h4>
                <ul className="text-sm text-red-600 space-y-1">
                  {importErrors.slice(0, 5).map((error, index) => (
                    <li key={index}>• {error}</li>
                  ))}
                  {importErrors.length > 5 && (
                    <li>• 还有 {importErrors.length - 5} 个警告...</li>
                  )}
                </ul>
              </div>
            )}

            {/* 数据预览表格 */}
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-600">类型</th>
                      <th className="text-left p-3 font-medium text-gray-600">区域</th>
                      <th className="text-left p-3 font-medium text-gray-600">楼栋</th>
                      <th className="text-left p-3 font-medium text-gray-600">房间</th>
                      <th className="text-left p-3 font-medium text-gray-600">报修人</th>
                      <th className="text-left p-3 font-medium text-gray-600">手机号</th>
                      <th className="text-left p-3 font-medium text-gray-600">问题描述</th>
                      <th className="text-left p-3 font-medium text-gray-600">优先级</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {importedOrders.slice(0, 20).map((order, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="p-3">{order.type}</td>
                        <td className="p-3">{order.area}</td>
                        <td className="p-3">{order.building}</td>
                        <td className="p-3">{order.room}</td>
                        <td className="p-3">{order.userName}</td>
                        <td className="p-3">{order.userPhone}</td>
                        <td className="p-3 max-w-xs truncate" title={order.description}>
                          {order.description}
                        </td>
                        <td className="p-3">{order.priority}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {importedOrders.length > 20 && (
                <div className="p-3 bg-gray-50 text-center text-sm text-gray-500">
                  仅显示前 20 条，共 {importedOrders.length} 条数据
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              {importErrors.length === 0 ? (
                <span className="text-green-600">✓ 数据验证通过</span>
              ) : (
                <span className="text-amber-600">⚠️ 存在 {importErrors.length} 个警告</span>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setImportPreviewOpen(false)}>
                返回修改
              </Button>
              <Button onClick={confirmImport} disabled={isImporting}>
                {isImporting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    导入中...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    确认导入 {importedOrders.length} 条
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
