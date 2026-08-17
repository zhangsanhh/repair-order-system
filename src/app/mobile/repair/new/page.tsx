'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  trackPageView,
  trackButtonClick,
  trackFormSubmit,
  trackFormError,
} from '@/lib/track';
import {
  ChevronLeft,
  Plus,
  X,
  Camera,
  Image as ImageIcon,
  ChevronRight,
  MapPin,
  Tag,
  Loader2,
  Upload,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

// ==================== 类型定义 ====================

interface RepairFormData {
  area: string;
  building: string;
  room: string;
  type: string;
  description: string;
  images: string[];
  contactName: string;
  contactPhone: string;
  isUrgent: boolean;
}

// 示例图片
const sampleImages = [
  'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=400&h=400&fit=crop',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop',
];

// 区域选项
const areaOptions = [
  { value: '南昌员工宿舍楼', label: '南昌员工宿舍楼' },
  { value: '长沙员工宿舍楼', label: '长沙员工宿舍楼' },
  { value: '上海员工宿舍楼', label: '上海员工宿舍楼' },
  { value: '北京员工宿舍楼', label: '北京员工宿舍楼' },
];

// 楼栋选项
const buildingOptions = ['1栋', '2栋', '3栋', '4栋', '5栋'];

// 房间号选项
const roomOptions = Array.from({ length: 120 }, (_, i) => {
  const floor = Math.floor(i / 20) + 1;
  const room = (i % 20) + 1;
  return `${floor}${String(room).padStart(2, '0')}`;
});

// 报修类型
const typeOptions = ['水务', '电类', '家具', '其他'];

// ==================== 主组件 ====================

export default function RepairNewPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof RepairFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof RepairFormData, boolean>>>({});
  const [showAreaPicker, setShowAreaPicker] = useState(false);
  const [showBuildingPicker, setShowBuildingPicker] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);
  const [showTypePicker, setShowTypePicker] = useState(false);
  
  const [formData, setFormData] = useState<RepairFormData>({
    area: '',
    building: '',
    room: '',
    type: '',
    description: '',
    images: [],
    contactName: '',
    contactPhone: '',
    isUrgent: false,
  });

  // 页面埋点
  useEffect(() => {
    trackPageView('mobile', 'repair_new');
  }, []);

  // 表单验证
  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof RepairFormData, string>> = {};

    if (!formData.area) {
      newErrors.area = '请选择区域';
    }
    if (!formData.building) {
      newErrors.building = '请选择楼栋';
    }
    if (!formData.room) {
      newErrors.room = '请选择房间号';
    }
    if (!formData.type) {
      newErrors.type = '请选择报修类型';
    }
    if (!formData.description.trim()) {
      newErrors.description = '请描述问题';
    } else if (formData.description.trim().length < 5) {
      newErrors.description = '描述至少需要5个字符';
    } else if (formData.description.trim().length > 200) {
      newErrors.description = '描述不能超过200个字符';
    }
    if (!formData.contactName.trim()) {
      newErrors.contactName = '请输入联系人姓名';
    }
    if (!formData.contactPhone.trim()) {
      newErrors.contactPhone = '请输入联系人电话';
    } else if (!/^1[3-9]\d{9}$/.test(formData.contactPhone)) {
      newErrors.contactPhone = '请输入正确的手机号格式';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 字段级验证
  const validateField = (field: keyof RepairFormData, value: any) => {
    let error = '';
    
    switch (field) {
      case 'description':
        if (!value.trim()) {
          error = '请描述问题';
        } else if (value.trim().length < 5) {
          error = '描述至少需要5个字符';
        } else if (value.trim().length > 200) {
          error = '描述不能超过200个字符';
        }
        break;
      case 'contactName':
        if (!value.trim()) {
          error = '请输入联系人姓名';
        }
        break;
      case 'contactPhone':
        if (!value.trim()) {
          error = '请输入联系人电话';
        } else if (!/^1[3-9]\d{9}$/.test(value)) {
          error = '请输入正确的手机号格式';
        }
        break;
    }
    
    setErrors(prev => ({ ...prev, [field]: error }));
    return !error;
  };

  // 提交表单
  const handleSubmit = async () => {
    // 标记所有字段为已触碰
    setTouched({
      area: true,
      building: true,
      room: true,
      type: true,
      description: true,
      contactName: true,
      contactPhone: true,
    });

    if (!validate()) {
      toast.error('请完善报修信息');
      trackFormError('mobile', 'repair_form', 'validation', '表单验证失败');
      return;
    }

    setIsSubmitting(true);
    trackButtonClick('mobile', 'submit_repair', { 
      type: formData.type,
      hasImages: formData.images.length > 0,
      isUrgent: formData.isUrgent,
    });
    
    // 模拟提交
    setTimeout(() => {
      setIsSubmitting(false);
      trackFormSubmit('mobile', 'repair_form', true, {
        type: formData.type,
        imageCount: formData.images.length,
      });
      toast.success('报修申请提交成功', {
        description: '工单号：WO20250223007',
      });
      router.push('/mobile/repair');
    }, 1500);
  };

  // 删除图片
  const removeImage = (index: number) => {
    trackButtonClick('mobile', 'remove_image', { index });
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  // 模拟上传图片
  const handleImageUpload = () => {
    if (formData.images.length >= 5) {
      toast.error('最多上传5张图片');
      return;
    }
    
    trackButtonClick('mobile', 'upload_image', { currentCount: formData.images.length });
    toast.success('正在选择图片...');
    
    // 模拟添加图片
    setTimeout(() => {
      const availableImages = sampleImages.filter(img => !formData.images.includes(img));
      if (availableImages.length > 0) {
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, availableImages[0]],
        }));
        toast.success('图片已添加');
      } else {
        const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, `${randomImage}&t=${Date.now()}`],
        }));
        toast.success('图片已添加');
      }
    }, 500);
  };

  // 选择器组件
  const PickerModal = ({
    isOpen,
    onClose,
    title,
    options,
    onSelect,
    selectedValue,
  }: {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    options: string[] | { value: string; label: string }[];
    onSelect: (value: string) => void;
    selectedValue: string;
  }) => {
    if (!isOpen) return null;
    
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50">
        <div className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-sm max-h-[70vh] flex flex-col">
          <div className="flex items-center justify-between p-4 border-b">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button onClick={onClose} className="p-1">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
          <div className="overflow-y-auto p-2">
            {options.map((option) => {
              const value = typeof option === 'string' ? option : option.value;
              const label = typeof option === 'string' ? option : option.label;
              return (
                <button
                  key={value}
                  onClick={() => {
                    onSelect(value);
                    onClose();
                  }}
                  className={cn(
                    'w-full px-4 py-3 text-left rounded-lg mb-1 flex items-center justify-between',
                    selectedValue === value 
                      ? 'bg-blue-50 text-blue-600' 
                      : 'hover:bg-gray-50'
                  )}
                >
                  <span>{label}</span>
                  {selectedValue === value && <CheckCircle2 className="h-5 w-5" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="sticky top-0 z-50 bg-white border-b">
        <div className="flex items-center justify-between px-4 h-14">
          <Link 
            href="/mobile/repair" 
            className="flex items-center text-gray-600 active:opacity-70"
            onClick={() => trackButtonClick('mobile', 'back_from_new')}
          >
            <ChevronLeft className="h-5 w-5" />
            <span className="text-sm">返回</span>
          </Link>
          <h1 className="text-lg font-semibold text-gray-900">申请报修</h1>
          <div className="w-10" />
        </div>
      </div>

      {/* 表单内容 */}
      <div className="p-4 space-y-4 pb-32">
        {/* 报修区域选择 */}
        <div className="bg-white rounded-xl overflow-hidden">
          <button 
            onClick={() => setShowAreaPicker(true)}
            className="w-full flex items-center justify-between p-4 text-left active:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                <MapPin className="h-4 w-4 text-blue-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  报修区域 <span className="text-red-500">*</span>
                </p>
                <p className={cn(
                  'text-xs mt-0.5',
                  errors.area && touched.area ? 'text-red-500' : 'text-gray-400'
                )}>
                  {formData.area || (errors.area && touched.area ? errors.area : '请选择区域')}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </button>
          
          {/* 楼栋和房间号 */}
          {formData.area && (
            <div className="border-t">
              <div className="flex">
                <button
                  onClick={() => setShowBuildingPicker(true)}
                  className="flex-1 p-4 text-left border-r active:bg-gray-50"
                >
                  <p className="text-xs text-gray-400 mb-1">楼栋</p>
                  <p className={cn(
                    'text-sm font-medium',
                    errors.building && touched.building ? 'text-red-500' : 'text-gray-900'
                  )}>
                    {formData.building || '请选择'}
                  </p>
                </button>
                <button
                  onClick={() => setShowRoomPicker(true)}
                  className="flex-1 p-4 text-left active:bg-gray-50"
                >
                  <p className="text-xs text-gray-400 mb-1">房间号</p>
                  <p className={cn(
                    'text-sm font-medium',
                    errors.room && touched.room ? 'text-red-500' : 'text-gray-900'
                  )}>
                    {formData.room || '请选择'}
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 报修类型选择 */}
        <div className="bg-white rounded-xl overflow-hidden">
          <button 
            onClick={() => setShowTypePicker(true)}
            className="w-full flex items-center justify-between p-4 text-left active:bg-gray-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-50 rounded-lg flex items-center justify-center">
                <Tag className="h-4 w-4 text-orange-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  报修类型 <span className="text-red-500">*</span>
                </p>
                <p className={cn(
                  'text-xs mt-0.5',
                  errors.type && touched.type ? 'text-red-500' : 'text-gray-400'
                )}>
                  {formData.type || (errors.type && touched.type ? errors.type : '请选择报修类型')}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* 联系人信息 */}
        <div className="bg-white rounded-xl p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              联系人姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.contactName}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, contactName: e.target.value }));
                if (touched.contactName) {
                  validateField('contactName', e.target.value);
                }
              }}
              onBlur={() => {
                setTouched(prev => ({ ...prev, contactName: true }));
                validateField('contactName', formData.contactName);
              }}
              placeholder="请输入联系人姓名"
              className={cn(
                'w-full px-3 py-2.5 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2',
                errors.contactName && touched.contactName
                  ? 'ring-2 ring-red-500 focus:ring-red-500'
                  : 'focus:ring-blue-500'
              )}
            />
            {errors.contactName && touched.contactName && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.contactName}
              </p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              联系电话 <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              value={formData.contactPhone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 11);
                setFormData(prev => ({ ...prev, contactPhone: value }));
                if (touched.contactPhone) {
                  validateField('contactPhone', value);
                }
              }}
              onBlur={() => {
                setTouched(prev => ({ ...prev, contactPhone: true }));
                validateField('contactPhone', formData.contactPhone);
              }}
              placeholder="请输入11位手机号"
              maxLength={11}
              className={cn(
                'w-full px-3 py-2.5 bg-gray-50 rounded-lg text-sm focus:outline-none focus:ring-2',
                errors.contactPhone && touched.contactPhone
                  ? 'ring-2 ring-red-500 focus:ring-red-500'
                  : 'focus:ring-blue-500'
              )}
            />
            {errors.contactPhone && touched.contactPhone && (
              <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {errors.contactPhone}
              </p>
            )}
          </div>
        </div>

        {/* 问题描述 */}
        <div className="bg-white rounded-xl p-4">
          <label className="block text-sm font-medium text-gray-900 mb-2">
            问题描述 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => {
              const value = e.target.value.slice(0, 200);
              setFormData(prev => ({ ...prev, description: value }));
              if (touched.description) {
                validateField('description', value);
              }
            }}
            onBlur={() => {
              setTouched(prev => ({ ...prev, description: true }));
              validateField('description', formData.description);
            }}
            placeholder="请详细描述问题，方便维修人员快速定位..."
            rows={4}
            className={cn(
              'w-full p-3 bg-gray-50 rounded-lg text-sm resize-none focus:outline-none focus:ring-2',
              errors.description && touched.description
                ? 'ring-2 ring-red-500 focus:ring-red-500'
                : 'focus:ring-blue-500'
            )}
          />
          {errors.description && touched.description ? (
            <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
              <AlertCircle className="h-3 w-3" />
              {errors.description}
            </p>
          ) : (
            <p className="text-xs text-gray-400 mt-1 text-right">
              {formData.description.length}/200
            </p>
          )}
        </div>

        {/* 图片上传 */}
        <div className="bg-white rounded-xl p-4">
          <label className="block text-sm font-medium text-gray-900 mb-3">
            上传图片 <span className="text-gray-400 font-normal">(最多5张，选填)</span>
          </label>
          
          {/* 图片网格 */}
          <div className="grid grid-cols-4 gap-3">
            {formData.images.map((image, index) => (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                <img 
                  src={image} 
                  alt={`上传图片 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                >
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            ))}
            
            {/* 添加图片按钮 */}
            {formData.images.length < 5 && (
              <button
                onClick={handleImageUpload}
                className="aspect-square border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-1 hover:border-blue-400 hover:bg-blue-50 transition-colors active:scale-95"
              >
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                  <Camera className="h-4 w-4 text-gray-400" />
                </div>
                <span className="text-xs text-gray-400">{formData.images.length}/5</span>
              </button>
            )}
          </div>

          {/* 提示 */}
          <div className="flex items-start gap-2 mt-3 p-3 bg-blue-50 rounded-lg">
            <ImageIcon className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-blue-600 leading-relaxed">
              上传清晰的照片有助于维修人员更准确地判断问题。建议拍摄：故障全景、故障细节、设备型号等。
            </p>
          </div>
        </div>

        {/* 紧急标记 */}
        <div className="bg-white rounded-xl p-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={formData.isUrgent}
              onChange={(e) => {
                setFormData(prev => ({ ...prev, isUrgent: e.target.checked }));
                trackButtonClick('mobile', 'toggle_urgent', { isUrgent: e.target.checked });
              }}
              className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <div>
              <p className="text-sm font-medium text-gray-900">标记为紧急</p>
              <p className="text-xs text-gray-400">水管爆裂、电路故障等紧急情况请勾选</p>
            </div>
          </label>
        </div>

        {/* 提示信息 */}
        <div className="bg-amber-50 rounded-xl p-4">
          <p className="text-xs text-amber-700 leading-relaxed">
            <span className="font-medium">温馨提示：</span><br />
            1. 请准确填写区域信息，以便维修人员快速定位；<br />
            2. 问题描述请尽量详细，包含故障现象、发生时间等；<br />
            3. 紧急情况请联系宿管：400-123-4567
          </p>
        </div>
      </div>

      {/* 底部提交按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t max-w-md mx-auto">
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className={cn(
            'w-full py-3.5 rounded-xl font-medium flex items-center justify-center gap-2 transition-colors active:scale-[0.98]',
            isSubmitting 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-blue-600 text-white active:bg-blue-700'
          )}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              提交中...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5" />
              提交报修
            </>
          )}
        </button>
      </div>

      {/* 选择器弹窗 */}
      <PickerModal
        isOpen={showAreaPicker}
        onClose={() => setShowAreaPicker(false)}
        title="选择区域"
        options={areaOptions}
        selectedValue={formData.area}
        onSelect={(value) => {
          setFormData(prev => ({ ...prev, area: value, building: '', room: '' }));
          setTouched(prev => ({ ...prev, area: true }));
        }}
      />
      
      <PickerModal
        isOpen={showBuildingPicker}
        onClose={() => setShowBuildingPicker(false)}
        title="选择楼栋"
        options={buildingOptions}
        selectedValue={formData.building}
        onSelect={(value) => {
          setFormData(prev => ({ ...prev, building: value }));
          setTouched(prev => ({ ...prev, building: true }));
        }}
      />
      
      <PickerModal
        isOpen={showRoomPicker}
        onClose={() => setShowRoomPicker(false)}
        title="选择房间号"
        options={roomOptions}
        selectedValue={formData.room}
        onSelect={(value) => {
          setFormData(prev => ({ ...prev, room: value }));
          setTouched(prev => ({ ...prev, room: true }));
        }}
      />
      
      <PickerModal
        isOpen={showTypePicker}
        onClose={() => setShowTypePicker(false)}
        title="选择报修类型"
        options={typeOptions}
        selectedValue={formData.type}
        onSelect={(value) => {
          setFormData(prev => ({ ...prev, type: value }));
          setTouched(prev => ({ ...prev, type: true }));
        }}
      />
    </div>
  );
}
