// 数据埋点工具 - 用于追踪用户行为和业务数据

/**
 * 埋点事件类型
 */
export type TrackEventType = 
  // 页面访问
  | 'page_view'
  // 按钮点击
  | 'button_click'
  // 表单提交
  | 'form_submit'
  // 表单验证错误
  | 'form_error'
  // 状态变更
  | 'status_change'
  // 搜索
  | 'search'
  // 筛选
  | 'filter'
  // 导出
  | 'export'
  // 导入
  | 'import'
  // 错误
  | 'error'
  // 性能
  | 'performance';

/**
 * 埋点数据接口
 */
export interface TrackData {
  event: TrackEventType;
  eventId: string;
  timestamp: number;
  page: string;
  module: 'admin' | 'mobile' | 'staff' | 'common';
  action: string;
  data?: Record<string, any>;
  userAgent?: string;
  sessionId: string;
}

/**
 * 生成唯一ID
 */
function generateEventId(): string {
  return `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 获取或创建会话ID
 */
function getSessionId(): string {
  if (typeof window === 'undefined') return 'server';
  
  let sessionId = sessionStorage.getItem('track_session_id');
  if (!sessionId) {
    sessionId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('track_session_id', sessionId);
  }
  return sessionId;
}

/**
 * 埋点队列
 */
const trackQueue: TrackData[] = [];
let flushTimer: NodeJS.Timeout | null = null;

/**
 * 刷新埋点数据到存储
 */
function flushTrackData() {
  if (trackQueue.length === 0) return;
  
  if (typeof window !== 'undefined') {
    // 存储到 localStorage 用于本地查看
    const existing = JSON.parse(localStorage.getItem('track_data') || '[]');
    const updated = [...existing, ...trackQueue];
    localStorage.setItem('track_data', JSON.stringify(updated.slice(-1000))); // 保留最近1000条
    
    // 控制台输出（开发环境）
    if (process.env.NODE_ENV === 'development') {
      console.log('[Track]', trackQueue);
    }
    
    // 这里可以发送到服务端
    // sendToServer(trackQueue);
  }
  
  trackQueue.length = 0;
}

/**
 * 延迟刷新
 */
function scheduleFlush() {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(flushTrackData, 5000); // 5秒刷新一次
}

/**
 * 埋点方法
 */
export function track(
  event: TrackEventType,
  module: 'admin' | 'mobile' | 'staff' | 'common',
  action: string,
  data?: Record<string, any>
) {
  const trackData: TrackData = {
    event,
    eventId: generateEventId(),
    timestamp: Date.now(),
    page: typeof window !== 'undefined' ? window.location.pathname : '',
    module,
    action,
    data,
    userAgent: typeof window !== 'undefined' ? navigator.userAgent : '',
    sessionId: getSessionId(),
  };
  
  trackQueue.push(trackData);
  scheduleFlush();
  
  // 立即刷新关键事件
  if (['form_submit', 'status_change', 'error'].includes(event)) {
    flushTrackData();
  }
}

/**
 * 页面访问埋点
 */
export function trackPageView(module: 'admin' | 'mobile' | 'staff' | 'common', pageName: string) {
  track('page_view', module, 'view', { pageName });
}

/**
 * 按钮点击埋点
 */
export function trackButtonClick(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  buttonName: string,
  data?: Record<string, any>
) {
  track('button_click', module, buttonName, data);
}

/**
 * 表单提交埋点
 */
export function trackFormSubmit(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  formName: string,
  success: boolean,
  data?: Record<string, any>
) {
  track('form_submit', module, formName, { success, ...data });
}

/**
 * 表单错误埋点
 */
export function trackFormError(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  formName: string,
  errorField: string,
  errorMessage: string
) {
  track('form_error', module, formName, { errorField, errorMessage });
}

/**
 * 状态变更埋点
 */
export function trackStatusChange(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  entityType: string,
  entityId: string,
  fromStatus: string,
  toStatus: string
) {
  track('status_change', module, 'status_change', {
    entityType,
    entityId,
    fromStatus,
    toStatus,
  });
}

/**
 * 搜索埋点
 */
export function trackSearch(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  searchType: string,
  keyword: string,
  resultCount: number
) {
  track('search', module, searchType, { keyword, resultCount });
}

/**
 * 筛选埋点
 */
export function trackFilter(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  filterType: string,
  filterValue: string
) {
  track('filter', module, filterType, { filterValue });
}

/**
 * 导出埋点
 */
export function trackExport(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  exportType: string,
  recordCount: number
) {
  track('export', module, exportType, { recordCount });
}

/**
 * 导入埋点
 */
export function trackImport(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  importType: string,
  success: boolean,
  recordCount?: number,
  errorCount?: number
) {
  track('import', module, importType, { success, recordCount, errorCount });
}

/**
 * 错误埋点
 */
export function trackError(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  errorType: string,
  errorMessage: string,
  stack?: string
) {
  track('error', module, errorType, { errorMessage, stack });
}

/**
 * 性能埋点
 */
export function trackPerformance(
  module: 'admin' | 'mobile' | 'staff' | 'common',
  metric: string,
  value: number
) {
  track('performance', module, metric, { value });
}

/**
 * 获取埋点数据（用于分析展示）
 */
export function getTrackData(): TrackData[] {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem('track_data') || '[]');
}

/**
 * 清空埋点数据
 */
export function clearTrackData() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('track_data');
  }
}

/**
 * 获取埋点统计
 */
export function getTrackStats() {
  const data = getTrackData();
  
  return {
    total: data.length,
    byEvent: data.reduce((acc, item) => {
      acc[item.event] = (acc[item.event] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byModule: data.reduce((acc, item) => {
      acc[item.module] = (acc[item.module] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    byPage: data.reduce((acc, item) => {
      acc[item.page] = (acc[item.page] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
  };
}

export default {
  track,
  trackPageView,
  trackButtonClick,
  trackFormSubmit,
  trackFormError,
  trackStatusChange,
  trackSearch,
  trackFilter,
  trackExport,
  trackImport,
  trackError,
  trackPerformance,
  getTrackData,
  clearTrackData,
  getTrackStats,
};
