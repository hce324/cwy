// 数据切片：业务领域数据（角色、风险异常、月结任务、审批阈值）
// 与界面瞬时状态分离，便于后续对接真实数据源时只替换本切片。
import type { StateCreator } from 'zustand';
import type { AppState, DataSlice, RiskItem, Role } from './types';
import { makeSetter } from './types';

// 风险异常初始数据（与原始页面保持一致）
export const initialRisks: RiskItem[] = [
  { id: 1, type: '应收逾期', title: '华东优选商贸逾期32天', desc: '逾期金额 ¥680,000，超过高风险阈值', owner: '李晓雯', time: '今天 09:24', level: '高' },
  { id: 2, type: '资金风险', title: '未来7天预计出现资金缺口', desc: '7月18日预计缺口 ¥420,000，建议调整付款计划', owner: '财务负责人', time: '今天 08:40', level: '高' },
  { id: 3, type: '付款异常', title: '新程广告传媒付款超预算', desc: '本次申请使项目预算超出12%', owner: '王思雨', time: '昨天 16:18', level: '中' },
  { id: 4, type: '数据迟报', title: '费用明细未按时上传', desc: '市场部7月12日费用明细仍未提交', owner: '市场部接口人', time: '昨天 14:32', level: '中' },
  { id: 5, type: '应收逾期', title: '星禾电子商务逾期18天', desc: '逾期金额 ¥416,800，客户近期经营异常', owner: '王思雨', time: '今天 10:15', level: '高' },
  { id: 6, type: '资金风险', title: '资产负债率突破警戒线', desc: '当前资产负债率52.3%，接近行业参考上限60%', owner: '财务负责人', time: '昨天 17:20', level: '中' },
  { id: 7, type: '付款异常', title: '恒创信息技术缺少发票', desc: '付款申请缺少增值税发票，无法进入审批流程', owner: '陈洁', time: '今天 11:02', level: '中' },
  { id: 8, type: '数据迟报', title: '银行流水与台账不一致', desc: '工商银行账户7月12日流水存在3笔未匹配记录', owner: '出纳', time: '今天 08:10', level: '低' },
  { id: 9, type: '产销偏差', title: '夏季个护系列产销匹配率仅83.1%', desc: '排产额¥224.0万、销售额¥186.2万，库存周转已升至42天', owner: '供应链负责人', time: '今天 11:36', level: '高' },
  { id: 10, type: '直播ROI', title: '新品精华自播ROI低于目标', desc: '当前ROI 4.97，低于目标5.50；退货率8.9%同步偏高', owner: '直播运营负责人', time: '今天 10:48', level: '中' },
  { id: 11, type: '直播ROI', title: '达人D场次出现经营亏损', desc: '达播ROI仅2.94，贡献毛利率12.6%，退货率达到18.8%', owner: '达人商务负责人', time: '今天 10:22', level: '高' },
  { id: 12, type: 'SKU经营', title: 'SKU-076进入低效清退观察', desc: '经营ROI 1.82、毛利率21.4%，库存周转63天', owner: '商品负责人', time: '今天 09:56', level: '高' },
  { id: 13, type: '供应链', title: '两家供应商交付率低于目标', desc: '清源原料准时率91.4%，新远物流包材仅86.5%，可能影响后续排产', owner: '采购负责人', time: '今天 09:18', level: '中' }
];

export const createDataSlice: StateCreator<AppState, [], [], DataSlice> = (set, get) => ({
  role: '财务负责人' as Role,
  setRole: makeSetter<Role>(set, get, 'role'),

  done: [3],
  setDone: makeSetter<number[]>(set, get, 'done'),

  risks: initialRisks,
  setRisks: makeSetter<RiskItem[]>(set, get, 'risks'),

  autoApproveThreshold: 200000,
  setAutoApproveThreshold: makeSetter<number>(set, get, 'autoApproveThreshold')
});
