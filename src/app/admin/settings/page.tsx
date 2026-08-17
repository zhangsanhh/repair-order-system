'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Settings,
  MapPin,
  Wrench,
  Bell,
  Plus,
  Edit,
  Trash2,
  Search,
  Loader2,
  Save,
  X,
  GripVertical,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';

// ==================== 类型定义 ====================

interface RepairType {
  id: string;
  name: string;
  icon: string;
  description: string;
  enabled: boolean;
  sortOrder: number;
}

interface RepairArea {
  id: string;
  name: string;
  buildings: string[];
  enabled: boolean;
  sortOrder: number;
}

// ==================== 初始数据 ====================

const initialRepairTypes: RepairType[] = [
  { id: 'RT001', name: '水务', icon: '💧', description: '水管漏水、水龙头损坏、下水道堵塞等', enabled: true, sortOrder: 1 },
  { id: 'RT002', name: '电类', icon: '⚡', description: '灯具损坏、插座故障、电路问题等', enabled: true, sortOrder: 2 },
  { id: 'RT003', name: '家具', icon: '🪑', description: '桌椅损坏、门窗故障、柜子问题等', enabled: true, sortOrder: 3 },
  { id: 'RT004', name: '其他', icon: '🔧', description: '其他不属于以上类别的报修问题', enabled: true, sortOrder: 4 },
];

const initialRepairAreas: RepairArea[] = [
  { id: 'RA001', name: 'A区', buildings: ['1栋', '2栋', '3栋'], enabled: true, sortOrder: 1 },
  { id: 'RA002', name: 'B区', buildings: ['1栋', '2栋'], enabled: true, sortOrder: 2 },
  { id: 'RA003', name: 'C区', buildings: ['1栋'], enabled: true, sortOrder: 3 },
];

// ==================== 主组件 ====================

export default function SettingsPage() {
  // ---- 报修类型状态 ----
  const [repairTypes, setRepairTypes] = useState<RepairType[]>(initialRepairTypes);
  const [typeSearch, setTypeSearch] = useState('');
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<RepairType | null>(null);
  const [typeForm, setTypeForm] = useState({ name: '', icon: '', description: '' });
  const [typeDeleteId, setTypeDeleteId] = useState<string | null>(null);
  const [typeLoading, setTypeLoading] = useState(false);

  // ---- 报修区域状态 ----
  const [repairAreas, setRepairAreas] = useState<RepairArea[]>(initialRepairAreas);
  const [areaSearch, setAreaSearch] = useState('');
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<RepairArea | null>(null);
  const [areaForm, setAreaForm] = useState({ name: '', buildings: '' });
  const [areaDeleteId, setAreaDeleteId] = useState<string | null>(null);
  const [areaLoading, setAreaLoading] = useState(false);

  // ---- 通知设置状态 ----
  const [notificationSettings, setNotificationSettings] = useState({
    newOrder: { sms: true, email: false, push: true },
    assigned: { sms: true, email: true, push: true },
    completed: { sms: false, email: false, push: true },
    cancelled: { sms: false, email: true, push: false },
  });
  const [workHours, setWorkHours] = useState({ start: '08:00', end: '22:00' });

  // ---- 报修类型操作 ----

  // 打开新增类型弹窗
  const openAddType = () => {
    setEditingType(null);
    setTypeForm({ name: '', icon: '', description: '' });
    setTypeModalOpen(true);
  };

  // 打开编辑类型弹窗
  const openEditType = (type: RepairType) => {
    setEditingType(type);
    setTypeForm({ name: type.name, icon: type.icon, description: type.description });
    setTypeModalOpen(true);
  };

  // 保存类型（新增/编辑）
  const handleSaveType = () => {
    // 表单验证
    if (!typeForm.name.trim()) {
      toast.error('请输入类型名称');
      return;
    }
    if (!typeForm.icon.trim()) {
      toast.error('请输入图标');
      return;
    }
    if (typeForm.name.length > 10) {
      toast.error('类型名称不能超过10个字符');
      return;
    }

    setTypeLoading(true);

    setTimeout(() => {
      if (editingType) {
        // 编辑模式
        setRepairTypes(prev => prev.map(t => 
          t.id === editingType.id 
            ? { ...t, name: typeForm.name, icon: typeForm.icon, description: typeForm.description }
            : t
        ));
        toast.success(`报修类型 "${typeForm.name}" 已更新`);
      } else {
        // 新增模式
        const newType: RepairType = {
          id: `RT${String(Date.now()).slice(-6)}`,
          name: typeForm.name,
          icon: typeForm.icon,
          description: typeForm.description,
          enabled: true,
          sortOrder: repairTypes.length + 1,
        };
        setRepairTypes(prev => [...prev, newType]);
        toast.success(`报修类型 "${typeForm.name}" 已添加`);
      }
      setTypeLoading(false);
      setTypeModalOpen(false);
    }, 600);
  };

  // 删除类型
  const handleDeleteType = () => {
    if (!typeDeleteId) return;
    
    setTypeLoading(true);
    setTimeout(() => {
      const type = repairTypes.find(t => t.id === typeDeleteId);
      setRepairTypes(prev => prev.filter(t => t.id !== typeDeleteId));
      setTypeDeleteId(null);
      setTypeLoading(false);
      toast.success(`报修类型 "${type?.name}" 已删除`);
    }, 400);
  };

  // 切换类型启用状态
  const toggleTypeEnabled = (id: string) => {
    setRepairTypes(prev => prev.map(t => {
      if (t.id === id) {
        const newEnabled = !t.enabled;
        toast.success(`报修类型 "${t.name}" 已${newEnabled ? '启用' : '禁用'}`);
        return { ...t, enabled: newEnabled };
      }
      return t;
    }));
  };

  // ---- 报修区域操作 ----

  // 打开新增区域弹窗
  const openAddArea = () => {
    setEditingArea(null);
    setAreaForm({ name: '', buildings: '' });
    setAreaModalOpen(true);
  };

  // 打开编辑区域弹窗
  const openEditArea = (area: RepairArea) => {
    setEditingArea(area);
    setAreaForm({ name: area.name, buildings: area.buildings.join(',') });
    setAreaModalOpen(true);
  };

  // 保存区域（新增/编辑）
  const handleSaveArea = () => {
    // 表单验证
    if (!areaForm.name.trim()) {
      toast.error('请输入区域名称');
      return;
    }
    if (!areaForm.buildings.trim()) {
      toast.error('请输入包含楼栋');
      return;
    }
    if (areaForm.name.length > 10) {
      toast.error('区域名称不能超过10个字符');
      return;
    }

    // 解析楼栋
    const buildings = areaForm.buildings.split(/[,，]/).map(b => b.trim()).filter(Boolean);
    if (buildings.length === 0) {
      toast.error('楼栋格式不正确');
      return;
    }

    setAreaLoading(true);

    setTimeout(() => {
      if (editingArea) {
        // 编辑模式
        setRepairAreas(prev => prev.map(a => 
          a.id === editingArea.id 
            ? { ...a, name: areaForm.name, buildings }
            : a
        ));
        toast.success(`报修区域 "${areaForm.name}" 已更新`);
      } else {
        // 新增模式
        const newArea: RepairArea = {
          id: `RA${String(Date.now()).slice(-6)}`,
          name: areaForm.name,
          buildings,
          enabled: true,
          sortOrder: repairAreas.length + 1,
        };
        setRepairAreas(prev => [...prev, newArea]);
        toast.success(`报修区域 "${areaForm.name}" 已添加`);
      }
      setAreaLoading(false);
      setAreaModalOpen(false);
    }, 600);
  };

  // 删除区域
  const handleDeleteArea = () => {
    if (!areaDeleteId) return;
    
    setAreaLoading(true);
    setTimeout(() => {
      const area = repairAreas.find(a => a.id === areaDeleteId);
      setRepairAreas(prev => prev.filter(a => a.id !== areaDeleteId));
      setAreaDeleteId(null);
      setAreaLoading(false);
      toast.success(`报修区域 "${area?.name}" 已删除`);
    }, 400);
  };

  // 切换区域启用状态
  const toggleAreaEnabled = (id: string) => {
    setRepairAreas(prev => prev.map(a => {
      if (a.id === id) {
        const newEnabled = !a.enabled;
        toast.success(`报修区域 "${a.name}" 已${newEnabled ? '启用' : '禁用'}`);
        return { ...a, enabled: newEnabled };
      }
      return a;
    }));
  };

  // ---- 筛选后的数据 ----
  const filteredTypes = repairTypes.filter(t => 
    t.name.includes(typeSearch) || t.description.includes(typeSearch)
  );
  const filteredAreas = repairAreas.filter(a => 
    a.name.includes(areaSearch) || a.buildings.some(b => b.includes(areaSearch))
  );

  // ---- 渲染 ----
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">系统配置</h1>
        <p className="text-gray-500 mt-1">配置报修系统的各项参数和规则</p>
      </div>

      <Tabs defaultValue="types" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:w-auto lg:inline-flex">
          <TabsTrigger value="types">
            <Wrench className="mr-2 h-4 w-4" />
            报修类型
          </TabsTrigger>
          <TabsTrigger value="areas">
            <MapPin className="mr-2 h-4 w-4" />
            报修区域
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="mr-2 h-4 w-4" />
            通知设置
          </TabsTrigger>
        </TabsList>

        {/* ========== 报修类型配置页 ========== */}
        <TabsContent value="types" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>报修类型管理</CardTitle>
                <CardDescription>配置报修问题的分类类型，C端用户提交时将使用此配置</CardDescription>
              </div>
              <Button onClick={openAddType}>
                <Plus className="mr-2 h-4 w-4" />
                新增类型
              </Button>
            </CardHeader>
            <CardContent>
              {/* 筛选区 */}
              <div className="flex items-center gap-4 mb-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="搜索类型名称..."
                    className="pl-10"
                    value={typeSearch}
                    onChange={(e) => setTypeSearch(e.target.value)}
                  />
                </div>
                <span className="text-sm text-gray-500">共 {filteredTypes.length} 个类型</span>
              </div>

              {/* 列表区 */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-16 text-center">排序</TableHead>
                      <TableHead>图标</TableHead>
                      <TableHead>类型名称</TableHead>
                      <TableHead>类型说明</TableHead>
                      <TableHead className="w-24">状态</TableHead>
                      <TableHead className="w-32 text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTypes.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                          暂无数据
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTypes.map((type, index) => (
                        <TableRow key={type.id}>
                          <TableCell className="text-center">
                            <span className="text-gray-400">{index + 1}</span>
                          </TableCell>
                          <TableCell>
                            <span className="text-2xl">{type.icon}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{type.name}</span>
                          </TableCell>
                          <TableCell>
                            <span className="text-gray-600 text-sm">{type.description}</span>
                          </TableCell>
                          <TableCell>
                            <Switch 
                              checked={type.enabled} 
                              onCheckedChange={() => toggleTypeEnabled(type.id)}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => openEditType(type)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => setTypeDeleteId(type.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== 报修区域配置页 ========== */}
        <TabsContent value="areas" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle>报修区域管理</CardTitle>
                <CardDescription>配置寝室区域和楼栋信息，C端用户选择报修位置时将使用此配置</CardDescription>
              </div>
              <Button onClick={openAddArea}>
                <Plus className="mr-2 h-4 w-4" />
                新增区域
              </Button>
            </CardHeader>
            <CardContent>
              {/* 筛选区 */}
              <div className="flex items-center gap-4 mb-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="搜索区域名称或楼栋..."
                    className="pl-10"
                    value={areaSearch}
                    onChange={(e) => setAreaSearch(e.target.value)}
                  />
                </div>
                <span className="text-sm text-gray-500">共 {filteredAreas.length} 个区域</span>
              </div>

              {/* 列表区 */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-16 text-center">排序</TableHead>
                      <TableHead>区域名称</TableHead>
                      <TableHead>包含楼栋</TableHead>
                      <TableHead className="w-24">状态</TableHead>
                      <TableHead className="w-32 text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAreas.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                          暂无数据
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAreas.map((area, index) => (
                        <TableRow key={area.id}>
                          <TableCell className="text-center">
                            <span className="text-gray-400">{index + 1}</span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{area.name}</span>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1 flex-wrap">
                              {area.buildings.map((building) => (
                                <Badge key={building} variant="secondary" className="text-xs">
                                  {building}
                                </Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Switch 
                              checked={area.enabled} 
                              onCheckedChange={() => toggleAreaEnabled(area.id)}
                            />
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => openEditArea(area)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                onClick={() => setAreaDeleteId(area.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ========== 通知设置页 ========== */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>通知渠道配置</CardTitle>
              <CardDescription>配置不同事件的通知方式和接收人</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {Object.entries(notificationSettings).map(([key, settings]) => (
                <div key={key} className="flex items-center justify-between py-4 border-b last:border-0">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      key === 'newOrder' ? 'bg-blue-50' :
                      key === 'assigned' ? 'bg-green-50' :
                      key === 'completed' ? 'bg-purple-50' : 'bg-red-50'
                    }`}>
                      {key === 'newOrder' && <Bell className="h-5 w-5 text-blue-600" />}
                      {key === 'assigned' && <MapPin className="h-5 w-5 text-green-600" />}
                      {key === 'completed' && <CheckCircle className="h-5 w-5 text-purple-600" />}
                      {key === 'cancelled' && <AlertCircle className="h-5 w-5 text-red-600" />}
                    </div>
                    <div>
                      <p className="font-medium">
                        {key === 'newOrder' && '新工单提醒'}
                        {key === 'assigned' && '工单派工提醒'}
                        {key === 'completed' && '工单完成提醒'}
                        {key === 'cancelled' && '工单取消提醒'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {key === 'newOrder' && '有新工单提交时发送通知'}
                        {key === 'assigned' && '工单指派给维修员时发送通知'}
                        {key === 'completed' && '工单完成时发送通知'}
                        {key === 'cancelled' && '工单被取消时发送通知'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex flex-col items-center gap-1">
                      <Label className="text-xs text-gray-500">短信</Label>
                      <Switch 
                        checked={settings.sms}
                        onCheckedChange={(checked) => {
                          setNotificationSettings(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof typeof prev], sms: checked }
                          }));
                          toast.success(`已${checked ? '开启' : '关闭'}短信通知`);
                        }}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Label className="text-xs text-gray-500">邮件</Label>
                      <Switch 
                        checked={settings.email}
                        onCheckedChange={(checked) => {
                          setNotificationSettings(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof typeof prev], email: checked }
                          }));
                          toast.success(`已${checked ? '开启' : '关闭'}邮件通知`);
                        }}
                      />
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <Label className="text-xs text-gray-500">推送</Label>
                      <Switch 
                        checked={settings.push}
                        onCheckedChange={(checked) => {
                          setNotificationSettings(prev => ({
                            ...prev,
                            [key]: { ...prev[key as keyof typeof prev], push: checked }
                          }));
                          toast.success(`已${checked ? '开启' : '关闭'}推送通知`);
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>通知时间设置</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div className="space-y-2">
                  <Label>开始时间</Label>
                  <Input 
                    type="time" 
                    value={workHours.start}
                    onChange={(e) => setWorkHours(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>结束时间</Label>
                  <Input 
                    type="time" 
                    value={workHours.end}
                    onChange={(e) => setWorkHours(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-3">
                设置通知发送的时间段，时间段外收到的通知将在次日发送
              </p>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button onClick={() => toast.success('通知设置已保存')}>
              <Save className="mr-2 h-4 w-4" />
              保存设置
            </Button>
          </div>
        </TabsContent>
      </Tabs>

      {/* ========== 弹窗：报修类型新增/编辑 ========== */}
      <Dialog open={typeModalOpen} onOpenChange={setTypeModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingType ? '编辑报修类型' : '新增报修类型'}</DialogTitle>
            <DialogDescription>
              {editingType ? '修改报修类型信息' : '添加新的报修类型分类'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>类型名称 <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="请输入类型名称，如：空调"
                value={typeForm.name}
                onChange={(e) => setTypeForm(prev => ({ ...prev, name: e.target.value }))}
                maxLength={10}
              />
              <p className="text-xs text-gray-500">最多10个字符</p>
            </div>
            <div className="space-y-2">
              <Label>图标 <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="请输入emoji图标，如：❄️"
                value={typeForm.icon}
                onChange={(e) => setTypeForm(prev => ({ ...prev, icon: e.target.value }))}
              />
              <p className="text-xs text-gray-500">建议使用emoji图标，如：💧 ⚡ 🪑</p>
            </div>
            <div className="space-y-2">
              <Label>类型说明</Label>
              <Textarea 
                placeholder="请输入该类型的详细说明"
                value={typeForm.description}
                onChange={(e) => setTypeForm(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTypeModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveType} disabled={typeLoading}>
              {typeLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {editingType ? '保存修改' : '确认添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== 弹窗：报修区域新增/编辑 ========== */}
      <Dialog open={areaModalOpen} onOpenChange={setAreaModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingArea ? '编辑报修区域' : '新增报修区域'}</DialogTitle>
            <DialogDescription>
              {editingArea ? '修改报修区域信息' : '添加新的报修区域和楼栋信息'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>区域名称 <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="请输入区域名称，如：D区"
                value={areaForm.name}
                onChange={(e) => setAreaForm(prev => ({ ...prev, name: e.target.value }))}
                maxLength={10}
              />
              <p className="text-xs text-gray-500">如：A区、南昌校区等</p>
            </div>
            <div className="space-y-2">
              <Label>包含楼栋 <span className="text-red-500">*</span></Label>
              <Input 
                placeholder="请输入楼栋，多个用逗号分隔，如：1栋,2栋,3栋"
                value={areaForm.buildings}
                onChange={(e) => setAreaForm(prev => ({ ...prev, buildings: e.target.value }))}
              />
              <p className="text-xs text-gray-500">多个楼栋请用逗号分隔</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAreaModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSaveArea} disabled={areaLoading}>
              {areaLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
              {editingArea ? '保存修改' : '确认添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== 确认删除弹窗：报修类型 ========== */}
      <AlertDialog open={!!typeDeleteId} onOpenChange={() => setTypeDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              删除后该报修类型将不再显示在C端，已提交的工单不受影响。此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setTypeDeleteId(null)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDeleteType}
              disabled={typeLoading}
            >
              {typeLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ========== 确认删除弹窗：报修区域 ========== */}
      <AlertDialog open={!!areaDeleteId} onOpenChange={() => setAreaDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              删除后该报修区域将不再显示在C端，已提交的工单不受影响。此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setAreaDeleteId(null)}>取消</AlertDialogCancel>
            <AlertDialogAction 
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDeleteArea}
              disabled={areaLoading}
            >
              {areaLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
