'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  Plus,
  MoreHorizontal,
  Phone,
  Mail,
  MapPin,
  Star,
  Wrench,
  Clock,
  CheckCircle,
  Users,
  Calendar,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Save,
} from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

// ==================== 类型定义 ====================

interface Staff {
  id: string;
  name: string;
  phone: string;
  email: string;
  status: '在职' | '休假' | '离职';
  specialty: string[];
  workArea: string;
  joinDate: string;
  totalOrders: number;
  thisMonthOrders: number;
  completionRate: number;
  avgResponseTime: number;
  rating: number;
  ratingCount: number;
  currentOrders: number;
}

// ==================== 初始数据 ====================

const initialStaffData: Staff[] = [
  {
    id: 'ST001',
    name: '张师傅',
    phone: '13900139001',
    email: 'zhang@example.com',
    status: '在职',
    specialty: ['水务', '电类'],
    workArea: 'A区、B区',
    joinDate: '2023-06-15',
    totalOrders: 328,
    thisMonthOrders: 45,
    completionRate: 98,
    avgResponseTime: 15,
    rating: 4.9,
    ratingCount: 156,
    currentOrders: 3,
  },
  {
    id: 'ST002',
    name: '李师傅',
    phone: '13900139002',
    email: 'li@example.com',
    status: '在职',
    specialty: ['家具', '其他'],
    workArea: 'A区、C区',
    joinDate: '2023-08-20',
    totalOrders: 256,
    thisMonthOrders: 38,
    completionRate: 96,
    avgResponseTime: 18,
    rating: 4.8,
    ratingCount: 128,
    currentOrders: 2,
  },
  {
    id: 'ST003',
    name: '王师傅',
    phone: '13900139003',
    email: 'wang@example.com',
    status: '在职',
    specialty: ['水务', '家具'],
    workArea: 'B区、C区',
    joinDate: '2024-01-10',
    totalOrders: 189,
    thisMonthOrders: 35,
    completionRate: 95,
    avgResponseTime: 20,
    rating: 4.7,
    ratingCount: 98,
    currentOrders: 4,
  },
  {
    id: 'ST004',
    name: '赵师傅',
    phone: '13900139004',
    email: 'zhao@example.com',
    status: '在职',
    specialty: ['电类', '其他'],
    workArea: 'A区',
    joinDate: '2024-03-05',
    totalOrders: 145,
    thisMonthOrders: 32,
    completionRate: 94,
    avgResponseTime: 22,
    rating: 4.6,
    ratingCount: 76,
    currentOrders: 2,
  },
  {
    id: 'ST005',
    name: '刘师傅',
    phone: '13900139005',
    email: 'liu@example.com',
    status: '休假',
    specialty: ['水务', '电类', '家具'],
    workArea: 'C区',
    joinDate: '2024-06-01',
    totalOrders: 89,
    thisMonthOrders: 0,
    completionRate: 97,
    avgResponseTime: 16,
    rating: 4.8,
    ratingCount: 45,
    currentOrders: 0,
  },
];

// ==================== 主组件 ====================

export default function StaffPage() {
  // ---- 状态管理 ----
  const [staffList, setStaffList] = useState<Staff[]>(initialStaffData);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('all');
  
  // 弹窗状态
  const [detailStaff, setDetailStaff] = useState<Staff | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editStaff, setEditStaff] = useState<Staff | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    specialty: [] as string[],
    workArea: [] as string[],
  });

  // ---- 筛选 ----
  const filteredStaff = staffList.filter((staff) => {
    const matchesSearch =
      !searchQuery ||
      staff.name.includes(searchQuery) ||
      staff.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.phone.includes(searchQuery);
    const matchesStatus = statusFilter === 'all' || staff.status === statusFilter;
    const matchesSpecialty = specialtyFilter === 'all' || staff.specialty.includes(specialtyFilter);
    return matchesSearch && matchesStatus && matchesSpecialty;
  });

  // ---- 统计数据 ----
  const stats = {
    total: staffList.length,
    active: staffList.filter((s) => s.status === '在职').length,
    onLeave: staffList.filter((s) => s.status === '休假').length,
    totalOrders: staffList.reduce((sum, s) => sum + s.totalOrders, 0),
  };

  // ---- 事件处理 ----

  // 打开新增弹窗
  const openAddModal = () => {
    setEditStaff(null);
    setFormData({ name: '', phone: '', email: '', specialty: [], workArea: [] });
    setAddModalOpen(true);
  };

  // 打开编辑弹窗
  const openEditModal = (staff: Staff) => {
    setEditStaff(staff);
    setFormData({
      name: staff.name,
      phone: staff.phone,
      email: staff.email,
      specialty: staff.specialty,
      workArea: staff.workArea.split('、'),
    });
    setAddModalOpen(true);
  };

  // 保存维修员
  const handleSave = () => {
    // 表单验证
    if (!formData.name.trim()) {
      toast.error('请输入姓名');
      return;
    }
    if (!formData.phone.trim()) {
      toast.error('请输入手机号');
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      toast.error('手机号格式不正确');
      return;
    }
    if (formData.specialty.length === 0) {
      toast.error('请至少选择一项专业技能');
      return;
    }
    if (formData.workArea.length === 0) {
      toast.error('请至少选择一个负责区域');
      return;
    }

    setLoading(true);

    setTimeout(() => {
      if (editStaff) {
        // 编辑模式
        setStaffList(prev => prev.map(s => 
          s.id === editStaff.id 
            ? { 
                ...s, 
                name: formData.name,
                phone: formData.phone,
                email: formData.email,
                specialty: formData.specialty,
                workArea: formData.workArea.join('、'),
              }
            : s
        ));
        toast.success(`维修员 "${formData.name}" 信息已更新`);
      } else {
        // 新增模式
        const newStaff: Staff = {
          id: `ST${String(Date.now()).slice(-6)}`,
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          status: '在职',
          specialty: formData.specialty,
          workArea: formData.workArea.join('、'),
          joinDate: new Date().toISOString().split('T')[0],
          totalOrders: 0,
          thisMonthOrders: 0,
          completionRate: 100,
          avgResponseTime: 0,
          rating: 5.0,
          ratingCount: 0,
          currentOrders: 0,
        };
        setStaffList(prev => [...prev, newStaff]);
        toast.success(`维修员 "${formData.name}" 已添加`);
      }
      setLoading(false);
      setAddModalOpen(false);
    }, 600);
  };

  // 删除维修员
  const handleDelete = () => {
    if (!deleteId) return;
    
    setLoading(true);
    setTimeout(() => {
      const staff = staffList.find(s => s.id === deleteId);
      setStaffList(prev => prev.filter(s => s.id !== deleteId));
      setDeleteId(null);
      setLoading(false);
      toast.success(`维修员 "${staff?.name}" 已删除`);
    }, 400);
  };

  // 切换专业技能
  const toggleSpecialty = (specialty: string) => {
    setFormData(prev => ({
      ...prev,
      specialty: prev.specialty.includes(specialty)
        ? prev.specialty.filter(s => s !== specialty)
        : [...prev.specialty, specialty]
    }));
  };

  // 切换负责区域
  const toggleWorkArea = (area: string) => {
    setFormData(prev => ({
      ...prev,
      workArea: prev.workArea.includes(area)
        ? prev.workArea.filter(a => a !== area)
        : [...prev.workArea, area]
    }));
  };

  // ---- 最近工单记录 ----
  const recentWorkOrders = [
    { id: 'WO20250223001', type: '水务', status: '已完成', time: '2025-02-23 10:30', rating: 5 },
    { id: 'WO20250222005', type: '电类', status: '已完成', time: '2025-02-22 16:00', rating: 5 },
    { id: 'WO20250221008', type: '家具', status: '已完成', time: '2025-02-21 14:20', rating: 4 },
    { id: 'WO20250220012', type: '水务', status: '已完成', time: '2025-02-20 11:00', rating: 5 },
  ];

  // ---- 渲染 ----
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">维修员管理</h1>
          <p className="text-gray-500 mt-1">管理维修人员信息和工作绩效</p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="mr-2 h-4 w-4" />
          新增维修员
        </Button>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">维修员总数</p>
                <p className="text-3xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="p-3 bg-blue-50 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">在职人员</p>
                <p className="text-3xl font-bold mt-1 text-green-600">{stats.active}</p>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">休假人员</p>
                <p className="text-3xl font-bold mt-1 text-yellow-600">{stats.onLeave}</p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">累计完成工单</p>
                <p className="text-3xl font-bold mt-1">{stats.totalOrders}</p>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <Wrench className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-64">
              <Label className="text-xs text-gray-500 mb-1.5 block">关键词搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="姓名 / 工号 / 手机号"
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="w-32">
              <Label className="text-xs text-gray-500 mb-1.5 block">在职状态</Label>
              <select
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">全部状态</option>
                <option value="在职">在职</option>
                <option value="休假">休假</option>
                <option value="离职">离职</option>
              </select>
            </div>
            <div className="w-32">
              <Label className="text-xs text-gray-500 mb-1.5 block">专业技能</Label>
              <select
                className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
              >
                <option value="all">全部技能</option>
                <option value="水务">水务</option>
                <option value="电类">电类</option>
                <option value="家具">家具</option>
                <option value="其他">其他</option>
              </select>
            </div>
            <Button
              variant="ghost"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setSpecialtyFilter('all');
                toast.success('筛选条件已重置');
              }}
            >
              重置
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 维修员列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredStaff.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>暂无符合条件的维修员</p>
            </CardContent>
          </Card>
        ) : (
          filteredStaff.map((staff) => (
            <Card key={staff.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12">
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {staff.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold text-gray-900">{staff.name}</h3>
                      <p className="text-sm text-gray-500">{staff.id}</p>
                    </div>
                  </div>
                  <Badge
                    className={cn(
                      staff.status === '在职' && 'bg-green-100 text-green-800 hover:bg-green-100',
                      staff.status === '休假' && 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
                      staff.status === '离职' && 'bg-gray-100 text-gray-800 hover:bg-gray-100'
                    )}
                  >
                    {staff.status}
                  </Badge>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{staff.phone}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-gray-600">{staff.workArea}</span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex gap-1 flex-wrap">
                    {staff.specialty.map((skill) => (
                      <Badge key={skill} variant="outline" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-lg font-bold text-blue-600">{staff.totalOrders}</p>
                    <p className="text-xs text-gray-500">累计工单</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-green-600">{staff.completionRate}%</p>
                    <p className="text-xs text-gray-500">完成率</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-0.5">
                      <p className="text-lg font-bold text-yellow-600">{staff.rating}</p>
                      <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                    </div>
                    <p className="text-xs text-gray-500">满意度</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1" 
                    size="sm"
                    onClick={() => { setDetailStaff(staff); setDetailOpen(true); }}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    详情
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1" 
                    size="sm"
                    onClick={() => openEditModal(staff)}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    编辑
                  </Button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => { setDetailStaff(staff); setDetailOpen(true); }}>
                        <Eye className="mr-2 h-4 w-4" />
                        查看详情
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEditModal(staff)}>
                        <Edit className="mr-2 h-4 w-4" />
                        编辑信息
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={() => setDeleteId(staff.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* ========== 弹窗：维修员详情 ========== */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {detailStaff && (
            <>
              <DialogHeader>
                <DialogTitle>维修员详情</DialogTitle>
                <DialogDescription>工号: {detailStaff.id}</DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6 py-4">
                {/* 基本信息 */}
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarFallback className="bg-blue-100 text-blue-600 text-xl">
                      {detailStaff.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-bold">{detailStaff.name}</h3>
                      <Badge className={
                        detailStaff.status === '在职' ? 'bg-green-100 text-green-800' : 
                        detailStaff.status === '休假' ? 'bg-yellow-100 text-yellow-800' : 
                        'bg-gray-100 text-gray-800'
                      }>
                        {detailStaff.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400" />
                        <span>{detailStaff.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-gray-400" />
                        <span>{detailStaff.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span>负责区域: {detailStaff.workArea}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span>入职日期: {detailStaff.joinDate}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* 专业技能 */}
                <div>
                  <h4 className="font-medium mb-2">专业技能</h4>
                  <div className="flex gap-2">
                    {detailStaff.specialty.map((skill) => (
                      <Badge key={skill} variant="outline">{skill}</Badge>
                    ))}
                  </div>
                </div>

                {/* 绩效统计 */}
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600">{detailStaff.totalOrders}</p>
                      <p className="text-sm text-gray-500">累计工单</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <p className="text-2xl font-bold text-green-600">{detailStaff.completionRate}%</p>
                      <p className="text-sm text-gray-500">完成率</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <p className="text-2xl font-bold text-yellow-600">{detailStaff.rating}</p>
                        <Star className="h-5 w-5 text-yellow-500 fill-yellow-500" />
                      </div>
                      <p className="text-sm text-gray-500">满意度 ({detailStaff.ratingCount}人)</p>
                    </CardContent>
                  </Card>
                </div>

                {/* 详细数据 */}
                <div className="space-y-3">
                  <h4 className="font-medium">详细数据</h4>
                  <div className="space-y-2 bg-gray-50 p-3 rounded-lg">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">本月工单</span>
                      <span className="font-medium">{detailStaff.thisMonthOrders}单</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">平均响应时间</span>
                      <span className="font-medium">{detailStaff.avgResponseTime}分钟</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">当前处理中</span>
                      <span className="font-medium">{detailStaff.currentOrders}单</span>
                    </div>
                  </div>
                </div>

                {/* 最近工单 */}
                <div>
                  <h4 className="font-medium mb-3">最近完成工单</h4>
                  <div className="space-y-2">
                    {recentWorkOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm">{order.id}</span>
                          <Badge variant="outline">{order.type}</Badge>
                          <span className="text-sm text-gray-500">{order.time}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: order.rating }).map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <DialogFooter className="gap-2">
                <Button variant="outline" onClick={() => { setDetailOpen(false); openEditModal(detailStaff); }}>
                  <Edit className="mr-2 h-4 w-4" />
                  编辑信息
                </Button>
                <Button onClick={() => toast.info('查看完整工单记录')}>
                  <Eye className="mr-2 h-4 w-4" />
                  查看记录
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* ========== 弹窗：新增/编辑维修员 ========== */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editStaff ? '编辑维修员' : '新增维修员'}</DialogTitle>
            <DialogDescription>
              {editStaff ? '修改维修员信息' : '添加新的维修人员到系统'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>姓名 <span className="text-red-500">*</span></Label>
                <Input 
                  placeholder="请输入姓名"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>工号</Label>
                <Input value={editStaff?.id || '系统自动生成'} disabled />
              </div>
            </div>
            <div className="space-y-2">
              <Label>联系电话 <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="请输入手机号"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>邮箱</Label>
              <Input 
                placeholder="请输入邮箱地址"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>专业技能 <span className="text-red-500">*</span></Label>
              <div className="flex gap-2 flex-wrap">
                {['水务', '电类', '家具', '其他'].map((skill) => (
                  <Badge 
                    key={skill} 
                    variant={formData.specialty.includes(skill) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleSpecialty(skill)}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
              {formData.specialty.length === 0 && (
                <p className="text-xs text-red-500">请至少选择一项技能</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>负责区域 <span className="text-red-500">*</span></Label>
              <div className="flex gap-2 flex-wrap">
                {['A区', 'B区', 'C区'].map((area) => (
                  <Badge 
                    key={area} 
                    variant={formData.workArea.includes(area) ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => toggleWorkArea(area)}
                  >
                    {area}
                  </Badge>
                ))}
              </div>
              {formData.workArea.length === 0 && (
                <p className="text-xs text-red-500">请至少选择一个区域</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={loading}>
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {editStaff ? '保存修改' : '确认添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== 确认删除弹窗 ========== */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              删除后该维修员将不再显示在系统中，历史工单记录将保留。此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteId(null)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
              disabled={loading}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
