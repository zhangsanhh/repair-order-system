'use client';

import { useState, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { 
  getTrackData, 
  getTrackStats, 
  clearTrackData, 
  TrackData,
  TrackEventType 
} from '@/lib/track';
import { 
  Trash2, 
  RefreshCw, 
  Download, 
  BarChart3,
  Activity,
  MousePointer,
  FileText,
  AlertCircle,
  Calendar,
  Clock,
  Eye,
} from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

// ==================== 类型定义 ====================

type TimeRange = 'all' | 'today' | 'week' | 'month';
type ModuleFilter = 'all' | 'admin' | 'mobile' | 'staff' | 'common';

// ==================== 颜色配置 ====================

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const eventTypeColors: Record<TrackEventType, string> = {
  page_view: '#3B82F6',
  button_click: '#10B981',
  form_submit: '#F59E0B',
  form_error: '#EF4444',
  status_change: '#8B5CF6',
  search: '#EC4899',
  filter: '#06B6D4',
  export: '#84CC16',
  import: '#F97316',
  error: '#DC2626',
  performance: '#14B8A6',
};

const moduleColors: Record<string, string> = {
  admin: '#3B82F6',
  mobile: '#10B981',
  staff: '#F59E0B',
  common: '#8B5CF6',
};

// ==================== 主组件 ====================

export default function AnalyticsPage() {
  const [trackData, setTrackData] = useState<TrackData[]>([]);
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [moduleFilter, setModuleFilter] = useState<ModuleFilter>('all');
  const [eventFilter, setEventFilter] = useState<string>('all');
  const [actionFilter, setActionFilter] = useState<string>('all');
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 加载埋点数据
  const loadData = () => {
    const data = getTrackData();
    setTrackData(data);
  };

  useEffect(() => {
    loadData();
    // 每5秒自动刷新
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // 筛选数据
  const filteredData = useMemo(() => {
    let result = [...trackData];
    const now = Date.now();

    // 时间范围筛选
    if (timeRange === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      result = result.filter(d => d.timestamp >= today.getTime());
    } else if (timeRange === 'week') {
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      result = result.filter(d => d.timestamp >= weekAgo);
    } else if (timeRange === 'month') {
      const monthAgo = now - 30 * 24 * 60 * 60 * 1000;
      result = result.filter(d => d.timestamp >= monthAgo);
    }

    // 模块筛选
    if (moduleFilter !== 'all') {
      result = result.filter(d => d.module === moduleFilter);
    }

    // 事件类型筛选
    if (eventFilter !== 'all') {
      result = result.filter(d => d.event === eventFilter);
    }

    // 动作筛选
    if (actionFilter !== 'all') {
      result = result.filter(d => d.action === actionFilter);
    }

    // 页面筛选
    if (pageFilter !== 'all') {
      result = result.filter(d => d.page === pageFilter);
    }

    return result.sort((a, b) => b.timestamp - a.timestamp);
  }, [trackData, timeRange, moduleFilter, eventFilter, actionFilter, pageFilter]);

  // 统计数据
  const stats = useMemo(() => {
    const data = filteredData;
    
    // 按事件统计
    const byEvent = data.reduce((acc, item) => {
      acc[item.event] = (acc[item.event] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按模块统计
    const byModule = data.reduce((acc, item) => {
      acc[item.module] = (acc[item.module] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按页面统计
    const byPage = data.reduce((acc, item) => {
      acc[item.page] = (acc[item.page] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按动作统计
    const byAction = data.reduce((acc, item) => {
      acc[item.action] = (acc[item.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按时间统计（小时）
    const byHour = data.reduce((acc, item) => {
      const hour = format(item.timestamp, 'HH:00');
      acc[hour] = (acc[hour] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // 按日期统计
    const byDate = data.reduce((acc, item) => {
      const date = format(item.timestamp, 'MM-dd');
      acc[date] = (acc[date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { total: data.length, byEvent, byModule, byPage, byAction, byHour, byDate };
  }, [filteredData]);

  // 提取所有唯一的动作和页面列表（基于全部数据，不是筛选后的）
  const { uniqueActions, uniquePages } = useMemo(() => {
    const actions = new Set<string>();
    const pages = new Set<string>();
    
    trackData.forEach(item => {
      actions.add(item.action);
      pages.add(item.page);
    });
    
    return {
      uniqueActions: Array.from(actions).sort(),
      uniquePages: Array.from(pages).sort(),
    };
  }, [trackData]);
  const eventChartData = useMemo(() => {
    return Object.entries(stats.byEvent).map(([name, value]) => ({
      name: getEventLabel(name as TrackEventType),
      value,
      color: eventTypeColors[name as TrackEventType] || '#6B7280',
    }));
  }, [stats.byEvent]);

  const moduleChartData = useMemo(() => {
    return Object.entries(stats.byModule).map(([name, value]) => ({
      name: getModuleLabel(name),
      value,
      color: moduleColors[name] || '#6B7280',
    }));
  }, [stats.byModule]);

  const timeChartData = useMemo(() => {
    return Object.entries(stats.byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date,
        count,
      }));
  }, [stats.byDate]);

  // 处理清空数据
  const handleClear = () => {
    if (confirm('确定要清空所有埋点数据吗？此操作不可恢复。')) {
      clearTrackData();
      setTrackData([]);
      toast.success('埋点数据已清空');
    }
  };

  // 处理导出数据
  const handleExport = () => {
    const dataStr = JSON.stringify(filteredData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `track_data_${format(new Date(), 'yyyyMMdd_HHmmss')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('埋点数据已导出');
  };

  // 处理刷新
  const handleRefresh = () => {
    setIsRefreshing(true);
    loadData();
    setTimeout(() => setIsRefreshing(false), 500);
    toast.success('数据已刷新');
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">数据分析</h1>
          <p className="text-gray-500 mt-1">查看用户行为埋点数据统计</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
            <RefreshCw className={cn('mr-2 h-4 w-4', isRefreshing && 'animate-spin')} />
            刷新
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            导出
          </Button>
          <Button variant="destructive" onClick={handleClear}>
            <Trash2 className="mr-2 h-4 w-4" />
            清空
          </Button>
        </div>
      </div>

      {/* 数据状态提示 */}
      {trackData.length === 0 ? (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div>
                <p className="text-amber-800 font-medium">暂无埋点数据</p>
                <p className="text-amber-600 text-sm">
                  请先访问员工端、维修员端或管理后台页面，系统会自动收集埋点数据。
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-blue-800 font-medium">
                    已收集 {trackData.length} 条埋点数据
                  </p>
                  <p className="text-blue-600 text-sm">
                    动作: {uniqueActions.length} 个 | 页面: {uniquePages.length} 个
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                <RefreshCw className={cn('mr-2 h-4 w-4', isRefreshing && 'animate-spin')} />
                刷新
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 统计概览卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="总事件数"
          value={stats.total}
          icon={<Activity className="h-5 w-5" />}
          color="blue"
        />
        <StatCard
          title="页面访问"
          value={stats.byEvent.page_view || 0}
          icon={<Eye className="h-5 w-5" />}
          color="green"
        />
        <StatCard
          title="按钮点击"
          value={stats.byEvent.button_click || 0}
          icon={<MousePointer className="h-5 w-5" />}
          color="amber"
        />
        <StatCard
          title="表单提交"
          value={stats.byEvent.form_submit || 0}
          icon={<FileText className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* 筛选栏 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-40">
              <Label className="text-xs text-gray-500 mb-1.5 block">时间范围</Label>
              <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部时间</SelectItem>
                  <SelectItem value="today">今天</SelectItem>
                  <SelectItem value="week">最近7天</SelectItem>
                  <SelectItem value="month">最近30天</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Label className="text-xs text-gray-500 mb-1.5 block">模块</Label>
              <Select value={moduleFilter} onValueChange={(v) => setModuleFilter(v as ModuleFilter)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部模块</SelectItem>
                  <SelectItem value="admin">管理后台</SelectItem>
                  <SelectItem value="mobile">员工端</SelectItem>
                  <SelectItem value="staff">维修员端</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Label className="text-xs text-gray-500 mb-1.5 block">事件类型</Label>
              <Select value={eventFilter} onValueChange={setEventFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部类型</SelectItem>
                  <SelectItem value="page_view">页面访问</SelectItem>
                  <SelectItem value="button_click">按钮点击</SelectItem>
                  <SelectItem value="form_submit">表单提交</SelectItem>
                  <SelectItem value="form_error">表单错误</SelectItem>
                  <SelectItem value="status_change">状态变更</SelectItem>
                  <SelectItem value="search">搜索</SelectItem>
                  <SelectItem value="filter">筛选</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-48">
              <Label className="text-xs text-gray-500 mb-1.5 block">
                动作筛选
                <span className="ml-1 text-gray-400">({uniqueActions.length})</span>
              </Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部动作" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="all">全部动作</SelectItem>
                  {uniqueActions.map((action) => (
                    <SelectItem key={action} value={action}>
                      <span className="truncate max-w-[200px] block" title={action}>
                        {action}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-56">
              <Label className="text-xs text-gray-500 mb-1.5 block">
                页面筛选
                <span className="ml-1 text-gray-400">({uniquePages.length})</span>
              </Label>
              <Select value={pageFilter} onValueChange={setPageFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部页面" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  <SelectItem value="all">全部页面</SelectItem>
                  {uniquePages.map((page) => (
                    <SelectItem key={page} value={page}>
                      <span className="truncate max-w-[220px] block" title={page}>
                        {page}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 图表区域 */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="events">事件分布</TabsTrigger>
          <TabsTrigger value="modules">模块分布</TabsTrigger>
          <TabsTrigger value="timeline">时间趋势</TabsTrigger>
          <TabsTrigger value="logs">原始日志</TabsTrigger>
        </TabsList>

        {/* 概览 */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChartCard title="事件类型分布">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={eventChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {eventChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="模块分布">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={moduleChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {moduleChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <ChartCard title="热门动作 TOP10">
            <div className="space-y-2">
              {Object.entries(stats.byAction)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 10)
                .map(([action, count], index) => (
                  <div key={action} className="flex items-center gap-4">
                    <span className="w-6 text-center text-sm text-gray-500">{index + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700 truncate max-w-[250px]" title={action}>{action}</span>
                        <span className="text-sm font-medium text-gray-900">{count}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 rounded-full transition-all"
                          style={{ width: `${(count / Math.max(...Object.values(stats.byAction))) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </ChartCard>

          <ChartCard title="热门页面 TOP10">
            <div className="space-y-2">
              {Object.entries(stats.byPage)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 10)
                .map(([page, count], index) => (
                  <div key={page} className="flex items-center gap-4">
                    <span className="w-6 text-center text-sm text-gray-500">{index + 1}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700 truncate max-w-[300px]">{page}</span>
                        <span className="text-sm font-medium text-gray-900">{count}</span>
                      </div>
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${(count / Math.max(...Object.values(stats.byPage))) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </ChartCard>
        </TabsContent>

        {/* 事件分布 */}
        <TabsContent value="events">
          <ChartCard title="事件类型统计">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={eventChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#3B82F6">
                  {eventChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>

        {/* 模块分布 */}
        <TabsContent value="modules">
          <ChartCard title="模块访问统计">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={moduleChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#10B981">
                  {moduleChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>

        {/* 时间趋势 */}
        <TabsContent value="timeline">
          <ChartCard title="事件趋势">
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={timeChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#3B82F6" 
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </TabsContent>

        {/* 原始日志 */}
        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>原始埋点日志</CardTitle>
              <CardDescription>共 {filteredData.length} 条记录</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-2">
                  {filteredData.map((item) => (
                    <div 
                      key={item.eventId} 
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <Badge 
                            style={{ 
                              backgroundColor: eventTypeColors[item.event],
                              color: 'white'
                            }}
                          >
                            {getEventLabel(item.event)}
                          </Badge>
                          <Badge variant="outline">{getModuleLabel(item.module)}</Badge>
                        </div>
                        <span className="text-xs text-gray-500">
                          {format(item.timestamp, 'yyyy-MM-dd HH:mm:ss')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">{item.action}</span>
                        <span className="text-gray-400 mx-2">|</span>
                        <span className="text-gray-500">{item.page}</span>
                      </p>
                      {item.data && Object.keys(item.data).length > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          {JSON.stringify(item.data)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ==================== 辅助组件 ====================

function StatCard({ 
  title, 
  value, 
  icon, 
  color 
}: { 
  title: string; 
  value: number; 
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'amber' | 'purple';
}) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
    purple: 'bg-purple-50 text-purple-600',
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
          </div>
          <div className={cn('p-3 rounded-lg', colorClasses[color])}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

// ==================== 辅助函数 ====================

function getEventLabel(event: TrackEventType): string {
  const labels: Record<TrackEventType, string> = {
    page_view: '页面访问',
    button_click: '按钮点击',
    form_submit: '表单提交',
    form_error: '表单错误',
    status_change: '状态变更',
    search: '搜索',
    filter: '筛选',
    export: '导出',
    import: '导入',
    error: '错误',
    performance: '性能',
  };
  return labels[event] || event;
}

function getModuleLabel(module: string): string {
  const labels: Record<string, string> = {
    admin: '管理后台',
    mobile: '员工端',
    staff: '维修员端',
    common: '通用',
  };
  return labels[module] || module;
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
