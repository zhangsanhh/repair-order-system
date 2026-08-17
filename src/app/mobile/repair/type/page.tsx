'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ChevronLeft,
  Droplets,
  Zap,
  Armchair,
  Wrench,
  ChevronRight,
  Check,
} from 'lucide-react';

// ==================== 类型定义 ====================

interface RepairType {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  description?: string;
}

// ==================== 报修类型数据 ====================

const repairTypes: RepairType[] = [
  {
    id: 'water',
    name: '水务',
    icon: <Droplets className="h-6 w-6" />,
    color: '#3B82F6',
    bgColor: '#DBEAFE',
    description: '水龙头、水管、下水道、马桶等',
  },
  {
    id: 'electric',
    name: '电类',
    icon: <Zap className="h-6 w-6" />,
    color: '#F59E0B',
    bgColor: '#FEF3C7',
    description: '灯具、开关、插座、电路等',
  },
  {
    id: 'furniture',
    name: '家具',
    icon: <Armchair className="h-6 w-6" />,
    color: '#10B981',
    bgColor: '#D1FAE5',
    description: '床、衣柜、桌椅、门窗等',
  },
  {
    id: 'other',
    name: '其他',
    icon: <Wrench className="h-6 w-6" />,
    color: '#6B7280',
    bgColor: '#F3F4F6',
    description: '空调、热水器、网络等',
  },
];

// ==================== 主组件 ====================

export default function RepairTypePage() {
  const router = useRouter();
  const [selectedType, setSelectedType] = useState<RepairType | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // 加载之前保存的选择
  useEffect(() => {
    const savedFormData = sessionStorage.getItem('repairFormData');
    if (savedFormData) {
      const formData = JSON.parse(savedFormData);
      if (formData.type) {
        const type = repairTypes.find(t => t.name === formData.type);
        if (type) {
          setSelectedType(type);
        }
      }
    }
  }, []);

  // 选择类型
  const handleSelect = (type: RepairType) => {
    setSelectedType(type);
    setIsAnimating(true);
    
    // 延迟返回，让用户看到选择效果
    setTimeout(() => {
      // 保存选择到sessionStorage
      const savedFormData = sessionStorage.getItem('repairFormData');
      if (savedFormData) {
        const formData = JSON.parse(savedFormData);
        formData.type = type.name;
        sessionStorage.setItem('repairFormData', JSON.stringify(formData));
      }
      
      toast.success(`已选择：${type.name}`);
      router.push('/mobile/repair/new');
    }, 300);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center justify-between px-4 h-14">
          <Link href="/mobile/repair/new" className="flex items-center text-gray-600">
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm">返回</span>
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">选择报修类型</h1>
          <div className="w-10" /> {/* 占位 */}
        </div>
      </div>

      {/* 类型选择列表 */}
      <div className="p-4 space-y-3">
        {repairTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => handleSelect(type)}
            disabled={isAnimating}
            className={cn(
              'w-full bg-white rounded-xl p-4 flex items-center gap-4 transition-all',
              'active:scale-[0.98]',
              selectedType?.id === type.id && 'ring-2 ring-blue-500'
            )}
          >
            {/* 图标 */}
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: type.bgColor, color: type.color }}
            >
              {type.icon}
            </div>
            
            {/* 文字信息 */}
            <div className="flex-1 text-left">
              <h3 className="font-semibold text-gray-900 text-lg">{type.name}</h3>
              <p className="text-sm text-gray-500 mt-0.5">{type.description}</p>
            </div>

            {/* 选中标记 */}
            {selectedType?.id === type.id && (
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <Check className="h-4 w-4 text-white" />
              </div>
            )}
            {!selectedType && (
              <ChevronRight className="h-5 w-5 text-gray-400" />
            )}
          </button>
        ))}
      </div>

      {/* 提示信息 */}
      <div className="p-4">
        <div className="bg-amber-50 rounded-xl p-4">
          <p className="text-xs text-amber-700 leading-relaxed">
            <span className="font-medium">💡 提示：</span>
            请根据实际情况选择最匹配的类型，这将帮助我们快速分派专业维修人员。如不确定，请选择"其他"并详细描述问题。
          </p>
        </div>
      </div>
    </div>
  );
}
