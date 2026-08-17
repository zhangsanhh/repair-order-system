'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Users,
  Wrench,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

// 统计数据卡片组件
const StatCard = ({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: React.ElementType;
  description: string;
}) => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          <div className="flex items-center gap-1 text-sm">
            {changeType === 'positive' ? (
              <ArrowUpRight className="h-4 w-4 text-green-500" />
            ) : changeType === 'negative' ? (
              <ArrowDownRight className="h-4 w-4 text-red-500" />
            ) : null}
            <span
              className={
                changeType === 'positive'
                  ? 'text-green-600'
                  : changeType === 'negative'
                  ? 'text-red-600'
                  : 'text-gray-500'
              }
            >
              {change}
            </span>
            <span className="text-gray-500">{description}</span>
          </div>
        </div>
        <div className="p-3 bg-blue-50 rounded-lg">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
      </div>
    </CardContent>
  </Card>
);

// 工单状态分布
const statusData = [
  { label: '待受理', value: 23, color: 'bg-yellow-500' },
  { label: '已派工', value: 45, color: 'bg-blue-500' },
  { label: '维修中', value: 32, color: 'bg-purple-500' },
  { label: '待评价', value: 18, color: 'bg-orange-500' },
  { label: '已完结', value: 156, color: 'bg-green-500' },
];

// 报修类型统计
const typeData = [
  { type: '水务', count: 89, percentage: 35 },
  { type: '电类', count: 67, percentage: 26 },
  { type: '家具', count: 56, percentage: 22 },
  { type: '其他', count: 42, percentage: 17 },
];

// 维修员绩效排行
const staffRanking = [
  { name: '张师傅', completed: 45, rating: 4.9, responseTime: '15分钟' },
  { name: '李师傅', completed: 38, rating: 4.8, responseTime: '18分钟' },
  { name: '王师傅', completed: 35, rating: 4.7, responseTime: '20分钟' },
  { name: '赵师傅', completed: 32, rating: 4.6, responseTime: '22分钟' },
];

// 最近工单
const recentOrders = [
  { id: 'WO20250223001', type: '水务', area: 'A区-1栋', room: '302', status: '待受理', time: '10分钟前' },
  { id: 'WO20250223002', type: '电类', area: 'B区-2栋', room: '508', status: '已派工', time: '25分钟前' },
  { id: 'WO20250223003', type: '家具', area: 'A区-3栋', room: '1201', status: '维修中', time: '1小时前' },
  { id: 'WO20250223004', type: '其他', area: 'C区-1栋', room: '405', status: '待评价', time: '2小时前' },
];

export default function DashboardPage() {
  const [timeRange, setTimeRange] = useState('today');

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>
          <p className="text-gray-500 mt-1">实时查看报修数据统计和工单处理情况</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">今日</SelectItem>
            <SelectItem value="week">本周</SelectItem>
            <SelectItem value="month">本月</SelectItem>
            <SelectItem value="year">本年</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 统计数据卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="今日工单总数"
          value="48"
          change="+12%"
          changeType="positive"
          icon={ClipboardList}
          description="较昨日"
        />
        <StatCard
          title="待处理工单"
          value="23"
          change="-5%"
          changeType="positive"
          icon={Clock}
          description="较昨日"
        />
        <StatCard
          title="已完成工单"
          value="156"
          change="+8%"
          changeType="positive"
          icon={CheckCircle}
          description="较昨日"
        />
        <StatCard
          title="平均响应时长"
          value="18分钟"
          change="-3分钟"
          changeType="positive"
          icon={TrendingUp}
          description="较昨日"
        />
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 工单趋势图 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>工单趋势</CardTitle>
            <CardDescription>近7天工单提交与完成情况</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between gap-2">
              {['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map((day, index) => {
                const submitted = [35, 42, 38, 45, 52, 28, 48][index];
                const completed = [30, 38, 35, 40, 48, 25, 45][index];
                return (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex gap-1 items-end justify-center" style={{ height: '180px' }}>
                      <div
                        className="w-3 bg-blue-500 rounded-t"
                        style={{ height: `${(submitted / 60) * 100}%` }}
                      />
                      <div
                        className="w-3 bg-green-500 rounded-t"
                        style={{ height: `${(completed / 60) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{day}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded" />
                <span className="text-sm text-gray-600">提交工单</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded" />
                <span className="text-sm text-gray-600">完成工单</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 工单状态分布 */}
        <Card>
          <CardHeader>
            <CardTitle>工单状态分布</CardTitle>
            <CardDescription>当前各状态工单数量</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusData.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <div className={`w-3 h-3 rounded-full ${item.color}`} />
                <span className="flex-1 text-sm text-gray-600">{item.label}</span>
                <span className="font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
            <div className="pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总工单数</span>
                <span className="font-bold text-gray-900">274</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 下方内容区 */}
      <Tabs defaultValue="types" className="space-y-4">
        <TabsList>
          <TabsTrigger value="types">报修类型统计</TabsTrigger>
          <TabsTrigger value="staff">维修员绩效</TabsTrigger>
          <TabsTrigger value="recent">最近工单</TabsTrigger>
        </TabsList>

        <TabsContent value="types">
          <Card>
            <CardHeader>
              <CardTitle>报修类型分布</CardTitle>
              <CardDescription>各类报修问题的数量与占比</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {typeData.map((item) => (
                  <div key={item.type} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{item.type}</span>
                      <span className="text-gray-500">{item.count}单 ({item.percentage}%)</span>
                    </div>
                    <Progress value={item.percentage} className="h-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle>维修员绩效排行</CardTitle>
              <CardDescription>本月维修员工作量与满意度统计</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">排名</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">姓名</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">完成工单</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">满意度</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">平均响应</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffRanking.map((staff, index) => (
                      <tr key={staff.name} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">
                          {index < 3 ? (
                            <Badge
                              variant={index === 0 ? 'default' : index === 1 ? 'secondary' : 'outline'}
                            >
                              {index + 1}
                            </Badge>
                          ) : (
                            <span className="text-gray-500">{index + 1}</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-medium">{staff.name}</td>
                        <td className="py-3 px-4">{staff.completed}单</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-500">★</span>
                            <span>{staff.rating}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">{staff.responseTime}</td>
                        <td className="py-3 px-4">
                          <Button variant="ghost" size="sm">
                            查看详情
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>最近工单</CardTitle>
                <CardDescription>最新提交的报修工单列表</CardDescription>
              </div>
              <Button variant="outline" size="sm">
                查看全部
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-medium text-gray-500">工单编号</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">报修类型</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">区域/寝室</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">状态</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">提交时间</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-500">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-mono text-sm">{order.id}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{order.type}</Badge>
                        </td>
                        <td className="py-3 px-4">
                          {order.area} / {order.room}
                        </td>
                        <td className="py-3 px-4">
                          <Badge
                            className={
                              order.status === '待受理'
                                ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100'
                                : order.status === '已派工'
                                ? 'bg-blue-100 text-blue-800 hover:bg-blue-100'
                                : order.status === '维修中'
                                ? 'bg-purple-100 text-purple-800 hover:bg-purple-100'
                                : 'bg-orange-100 text-orange-800 hover:bg-orange-100'
                            }
                          >
                            {order.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-500">{order.time}</td>
                        <td className="py-3 px-4">
                          <Button variant="ghost" size="sm">
                            处理
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
