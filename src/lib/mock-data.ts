// 生成分散在1-2年之间的随机时间
export function generateRandomDate(startDate: Date, endDate: Date): string {
  const start = startDate.getTime();
  const end = endDate.getTime();
  const randomTime = start + Math.random() * (end - start);
  const date = new Date(randomTime);
  
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  
  return `${year}.${month}.${day} ${hours}:${minutes}`;
}

// 生成工单号
export function generateOrderId(dateStr: string, index: number): string {
  const datePart = dateStr.replace(/\./g, '').slice(0, 8);
  const indexPart = String(index + 1).padStart(3, '0');
  return `WO${datePart}${indexPart}`;
}

// 报修类型
const repairTypes = ['水务', '电类', '家具', '其他'] as const;
const statuses = ['待受理', '已派工', '维修中', '待评价', '已评价', '已中止'] as const;
const areas = ['南昌员工宿舍楼', '长沙员工宿舍楼', '上海员工宿舍楼', '北京员工宿舍楼'] as const;

// 问题描述模板
const descriptionTemplates = [
  '卫生间水龙头漏水，滴水声影响休息',
  '房间灯管不亮，需要更换',
  '衣柜门合页松动，门关不上',
  '空调遥控器失灵',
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
  '暖气片不热',
  '门禁卡刷不开',
  '排风扇噪音大',
  '洗衣机漏水',
  '热水器打不着火',
];

// 维修员数据
const staffMembers = [
  { name: '王师傅', phone: '13800138001' },
  { name: '李师傅', phone: '13800138002' },
  { name: '张师傅', phone: '13800138003' },
  { name: '刘师傅', phone: '13800138004' },
  { name: '陈师傅', phone: '13800138005' },
];

// 生成进度记录
function generateProgress(status: string, submitTime: string, staffName?: string) {
  const progress: { time: string; action: string; operator?: string }[] = [
    { time: submitTime, action: '用户提交报修申请' },
  ];

  if (status !== '待受理' && status !== '已中止') {
    const date = submitTime.split(' ')[0].replace(/\./g, '-');
    progress.push({ 
      time: `${date} ${String(Math.floor(Math.random() * 12) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`, 
      action: '系统派单', 
      operator: '管理员' 
    });
  }

  if (status === '维修中' || status === '待评价' || status === '已评价') {
    const date = submitTime.split(' ')[0].replace(/\./g, '-');
    progress.push({ 
      time: `${date} ${String(Math.floor(Math.random() * 4) + 13).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`, 
      action: '开始维修', 
      operator: staffName 
    });
  }

  if (status === '待评价' || status === '已评价') {
    const date = submitTime.split(' ')[0].replace(/\./g, '-');
    progress.push({ 
      time: `${date} ${String(Math.floor(Math.random() * 3) + 16).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`, 
      action: '维修完成', 
      operator: staffName 
    });
  }

  return progress;
}

// 生成30个报修工单
export function generateOrders(count: number = 30) {
  const orders: any[] = [];
  const now = new Date();
  const twoYearsAgo = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000 * 2);

  for (let i = 0; i < count; i++) {
    const submitTime = generateRandomDate(twoYearsAgo, now);
    const id = generateOrderId(submitTime, i);
    const type = repairTypes[Math.floor(Math.random() * repairTypes.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const area = areas[Math.floor(Math.random() * areas.length)];
    const building = `${Math.floor(Math.random() * 3) + 1}栋`;
    const room = `${Math.floor(Math.random() * 12) + 1}${String(Math.floor(Math.random() * 9) + 1).padStart(2, '0')}`;
    const description = descriptionTemplates[Math.floor(Math.random() * descriptionTemplates.length)];
    const staff = status !== '待受理' && status !== '已中止' 
      ? staffMembers[Math.floor(Math.random() * staffMembers.length)] 
      : undefined;

    const order: any = {
      id,
      type,
      status,
      submitTime,
      description,
      area,
      building,
      room,
      staff,
      progress: generateProgress(status, submitTime, staff?.name),
    };

    // 如果是已评价状态，添加评价
    if (status === '已评价') {
      order.rating = Math.floor(Math.random() * 3) + 3; // 3-5星
      order.comment = [
        '维修师傅很专业，很快就修好了！',
        '服务态度很好，问题解决了。',
        '非常满意，推荐！',
        '维修速度快，效果好。',
        '师傅很耐心，讲解了注意事项。',
      ][Math.floor(Math.random() * 5)];
    }

    // 如果是已中止状态，添加驳回原因
    if (status === '已中止') {
      order.cancelReason = [
        '用户自行解决，取消报修',
        '重复报修，已在其他工单处理',
        '问题描述不清晰，需要用户补充信息',
        '不属于保修范围，建议用户自费处理',
        '经核查，为用户操作不当导致',
      ][Math.floor(Math.random() * 5)];
    }

    // 随机添加图片
    if (Math.random() > 0.5) {
      order.images = [
        'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=400&fit=crop',
      ].slice(0, Math.floor(Math.random() * 2) + 1);
    }

    orders.push(order);
  }

  // 按时间倒序排序
  return orders.sort((a, b) => b.submitTime.localeCompare(a.submitTime));
}

// 生成的30个工单数据
export const mockOrders = generateOrders(30);

// 工单详情映射
export const mockOrderDetails: Record<string, any> = {};
mockOrders.forEach(order => {
  mockOrderDetails[order.id] = order;
});

// B端工单数据（包含一些额外的字段）
export const mockBOrders = mockOrders.map(order => ({
  ...order,
  userName: `用户${Math.floor(Math.random() * 1000) + 1}`,
  userPhone: `139${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
  priority: ['低', '中', '高'][Math.floor(Math.random() * 3)],
}));
