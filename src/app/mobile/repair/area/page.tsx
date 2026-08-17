'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building2,
  Home,
  Check,
} from 'lucide-react';

// ==================== 类型定义 ====================

type SelectionStep = 'area' | 'building' | 'room';

interface AreaData {
  id: string;
  name: string;
  type: 'area' | 'building' | 'room';
}

// ==================== 模拟数据 ====================

const areaData: Record<string, AreaData[]> = {
  'root': [
    { id: 'nc', name: '南昌员工宿舍楼', type: 'area' },
    { id: 'cs', name: '长沙员工宿舍楼', type: 'area' },
    { id: 'sh', name: '上海员工宿舍楼', type: 'area' },
    { id: 'bj', name: '北京员工宿舍楼', type: 'area' },
  ],
  'nc': [
    { id: 'nc-1', name: '1栋', type: 'building' },
    { id: 'nc-2', name: '2栋', type: 'building' },
    { id: 'nc-3', name: '3栋', type: 'building' },
  ],
  'cs': [
    { id: 'cs-1', name: '1栋', type: 'building' },
    { id: 'cs-2', name: '2栋', type: 'building' },
  ],
  'sh': [
    { id: 'sh-1', name: '1栋', type: 'building' },
    { id: 'sh-2', name: '2栋', type: 'building' },
  ],
  'bj': [
    { id: 'bj-1', name: '1栋', type: 'building' },
  ],
  'nc-1': Array.from({ length: 12 }, (_, i) => ({ id: `nc-1-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'nc-2': Array.from({ length: 12 }, (_, i) => ({ id: `nc-2-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'nc-3': Array.from({ length: 12 }, (_, i) => ({ id: `nc-3-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'cs-1': Array.from({ length: 10 }, (_, i) => ({ id: `cs-1-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'cs-2': Array.from({ length: 10 }, (_, i) => ({ id: `cs-2-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'sh-1': Array.from({ length: 15 }, (_, i) => ({ id: `sh-1-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'sh-2': Array.from({ length: 15 }, (_, i) => ({ id: `sh-2-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
  'bj-1': Array.from({ length: 8 }, (_, i) => ({ id: `bj-1-${i + 1}01`, name: `${i + 1}01`, type: 'room' as const })),
};

// ==================== 主组件 ====================

export default function RepairAreaPage() {
  const router = useRouter();
  const [step, setStep] = useState<SelectionStep>('area');
  const [selectedArea, setSelectedArea] = useState<AreaData | null>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<AreaData | null>(null);
  const [currentItems, setCurrentItems] = useState<AreaData[]>([]);

  // 初始化加载区域数据
  useEffect(() => {
    setCurrentItems(areaData['root']);
  }, []);

  // 点击选择
  const handleSelect = (item: AreaData) => {
    if (item.type === 'area') {
      setSelectedArea(item);
      setSelectedBuilding(null);
      setStep('building');
      setCurrentItems(areaData[item.id] || []);
    } else if (item.type === 'building') {
      setSelectedBuilding(item);
      setStep('room');
      setCurrentItems(areaData[item.id] || []);
    } else if (item.type === 'room') {
      // 房间选择完成，返回上一页并传递数据
      const areaName = selectedArea?.name || '';
      const buildingName = selectedBuilding?.name || '';
      const roomName = item.name;
      
      // 获取之前保存的表单数据
      const savedFormData = sessionStorage.getItem('repairFormData');
      if (savedFormData) {
        const formData = JSON.parse(savedFormData);
        formData.area = areaName;
        formData.building = buildingName;
        formData.room = roomName;
        sessionStorage.setItem('repairFormData', JSON.stringify(formData));
      }
      
      toast.success('区域选择完成');
      router.push('/mobile/repair/new');
    }
  };

  // 返回上一步
  const handleBack = () => {
    if (step === 'building') {
      setStep('area');
      setSelectedArea(null);
      setCurrentItems(areaData['root']);
    } else if (step === 'room') {
      setStep('building');
      setSelectedBuilding(null);
      if (selectedArea) {
        setCurrentItems(areaData[selectedArea.id] || []);
      }
    }
  };

  // 获取步骤标题
  const getStepTitle = () => {
    switch (step) {
      case 'area': return '选择区域';
      case 'building': return '选择楼栋';
      case 'room': return '选择房间';
    }
  };

  // 获取步骤图标
  const getStepIcon = () => {
    switch (step) {
      case 'area': return <MapPin className="h-5 w-5" />;
      case 'building': return <Building2 className="h-5 w-5" />;
      case 'room': return <Home className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center justify-between px-4 h-14">
          {step === 'area' ? (
            <Link href="/mobile/repair/new" className="flex items-center text-gray-600">
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">返回</span>
            </Link>
          ) : (
            <button onClick={handleBack} className="flex items-center text-gray-600">
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">上一步</span>
            </button>
          )}
          <h1 className="text-lg font-semibold text-gray-900">{getStepTitle()}</h1>
          <div className="w-14" /> {/* 占位 */}
        </div>
      </div>

      {/* 面包屑导航 */}
      <div className="bg-white border-b px-4 py-3">
        <div className="flex items-center gap-2 text-sm">
          <span className={cn(
            'flex items-center gap-1',
            step === 'area' ? 'text-blue-600 font-medium' : 'text-gray-900'
          )}>
            <MapPin className="h-3 w-3" />
            {selectedArea?.name || '区域'}
          </span>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className={cn(
            'flex items-center gap-1',
            step === 'building' ? 'text-blue-600 font-medium' : selectedBuilding ? 'text-gray-900' : 'text-gray-400'
          )}>
            <Building2 className="h-3 w-3" />
            {selectedBuilding?.name || '楼栋'}
          </span>
          <ChevronRight className="h-4 w-4 text-gray-400" />
          <span className={cn(
            'flex items-center gap-1',
            step === 'room' ? 'text-blue-600 font-medium' : 'text-gray-400'
          )}>
            <Home className="h-3 w-3" />
            房间
          </span>
        </div>
      </div>

      {/* 选项列表 */}
      <div className="p-4">
        <div className="bg-white rounded-xl overflow-hidden">
          {currentItems.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              暂无数据
            </div>
          ) : (
            currentItems.map((item, index) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className={cn(
                  'w-full flex items-center justify-between p-4 text-left',
                  index !== currentItems.length - 1 && 'border-b border-gray-100',
                  'active:bg-gray-50'
                )}
              >
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center',
                    step === 'area' ? 'bg-blue-50' : step === 'building' ? 'bg-green-50' : 'bg-purple-50'
                  )}>
                    {step === 'area' && <MapPin className="h-4 w-4 text-blue-500" />}
                    {step === 'building' && <Building2 className="h-4 w-4 text-green-500" />}
                    {step === 'room' && <Home className="h-4 w-4 text-purple-500" />}
                  </div>
                  <span className="font-medium text-gray-900">{item.name}</span>
                </div>
                <ChevronRight className="h-5 w-5 text-gray-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
