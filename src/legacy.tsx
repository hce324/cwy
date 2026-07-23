
// @ts-nocheck
// 本文件由原始 index_final.html 的机械迁移生成（纯 React.createElement 写法）。
// 为保证「展示内容、布局、交互逻辑完全不变」并快速获得可构建产物，
// 此处豁免逐行严格类型检查；新增模块（store / main / charts）均保持完整类型。
import React, { useState, useMemo, useRef, useEffect, useCallback, Suspense, useTransition } from 'react';
import ReactDOM from 'react-dom/client';
import { useAppStore } from './store';
import { CaishuViewLazy } from './lazyViews';
import { EChart } from './charts/EChart';
import * as echarts from 'echarts/core';
import { buildDonut, buildLineArea } from './charts/options';
import { Icon } from './components/icons';





const fmtWan = (v) => {
  const n = typeof v === "string" ? Number(v.replace(/[¥,]/g, "")) : v;
  const w = n / 10000;
  return "¥" + (w % 1 === 0 ? w.toFixed(0) : w.toFixed(1)) + "万";
};

const fmtWanSmall = (v) => {
  const n = typeof v === "string" ? Number(v.replace(/[¥,]/g, "")) : v;
  const w = n / 10000;
  return "¥" + (w % 1 === 0 ? w.toFixed(0) : w.toFixed(2)) + "万";
};

const navGroups = [
{ label: "首页", items: [{ id: "overview", icon: "dashboard", label: "财务总览" }, { id: "workbench", icon: "briefcase", label: "我的工作台" }] },
{ label: "业务管理", items: [
  { id: "cash", icon: "wallet", label: "资金管理" },
  { id: "receivable", icon: "coins-in", label: "应收管理", count: 6 },
  { id: "payable", icon: "coins-out", label: "应付与付款", count: 4 },
  { id: "inventory", icon: "factory", label: "产销管理" },
  { id: "budget", icon: "pie", label: "预算执行" }, { id: "profit", icon: "trending", label: "利润管理" }]
},
{ label: "协同工作", items: [
  { id: "closing", icon: "calendar-check", label: "月结任务", count: 3 },
  { id: "risk", icon: "alert", label: "风险与异常", count: 13 },
  { id: "import", icon: "upload", label: "数据导入" }]
},
{ label: "HR管理", items: [
  { id: "hr-overview", icon: "users", label: "HR总览" },
  { id: "hr-org", icon: "org-chart", label: "组织架构" },
  { id: "hr-staff", icon: "user-list", label: "员工花名册", count: 121 },
  { id: "hr-attendance", icon: "calendar", label: "考勤管理" },
  { id: "hr-payroll", icon: "salary", label: "薪酬管理" },
  { id: "hr-recruit", icon: "briefcase-plus", label: "招聘管理", count: 8 },
  { id: "hr-perf", icon: "star", label: "绩效管理" }]
},
{ label: "方案与验收", items: [
  { id: "blueprint", icon: "users", label: "角色与流程" },
  { id: "data", icon: "database", label: "数据需求" },
  { id: "boundary", icon: "shield", label: "系统边界" }]
}];


const roleScene = {
  HR负责人: { focus: "管组织、控编制、看人效", tasks: "查看人员结构与人效指标，审批薪酬预算，统筹招聘与绩效", entry: "hr-overview" },
  HR专员: { focus: "管花名册、录考勤、跟招聘", tasks: "维护员工档案，统计考勤，跟进候选人面试与入职流程", entry: "hr-staff" },
  财务负责人: { focus: "看全局、管风险、做审批", tasks: "查看资金与经营风险，审批大额付款，复核会计报表与异常闭环", entry: "risk" },
  财务专员: { focus: "核数据、催回款、推月结", tasks: "维护应收台账，记录催收，完成凭证、对账和月结任务", entry: "receivable" },
  出纳: { focus: "管账户、办收付、做对账", tasks: "导入银行流水，执行已审批付款，登记回款并上传回单", entry: "cash" }
};

const roleAccess = {
  HR负责人: ["hr-overview", "hr-org", "hr-staff", "hr-attendance", "hr-payroll", "hr-recruit", "hr-perf"],
  HR专员: ["hr-overview", "hr-staff", "hr-attendance", "hr-recruit"],
  财务负责人: ["workbench", "overview", "cash", "receivable", "payable", "inventory", "budget", "profit", "risk"],
  财务专员: ["workbench", "receivable", "closing", "profit", "import"],
  出纳: ["workbench", "cash", "import"]
};

const roleHome = { 财务负责人: "workbench", 财务专员: "workbench", 出纳: "workbench", HR负责人: "hr-overview", HR专员: "hr-overview" };

const workbenchSubnav = [
  { id: "workbench", label: "工作台首页", roles: ["财务负责人", "财务专员", "出纳"] },
  { id: "hz-documents", label: "智能采集", roles: ["财务负责人", "财务专员", "出纳"] },
  { id: "hz-sourcevoucher", label: "原始凭证", roles: ["财务负责人", "财务专员"] },
  { id: "hz-cashmanagement", label: "资金收付", roles: ["财务负责人", "出纳"] },
  { id: "hz-voucher", label: "记账凭证", roles: ["财务专员", "出纳"] },
  { id: "hz-voucherorganize", label: "整理凭证", roles: ["财务专员"] },
  { id: "hz-vouchervoid", label: "作废凭证", roles: ["财务专员"] },
  { id: "hz-voucherquery", label: "查询凭证", roles: ["财务负责人", "财务专员"] },
  { id: "hz-reconcile", label: "平台对账", roles: ["财务负责人"] },
  { id: "hz-bankrecon", label: "银行对账", roles: ["财务负责人", "出纳"] },
  { id: "hz-ledger", label: "会计账簿", roles: ["财务负责人", "财务专员", "出纳"] },
  { id: "hz-balance", label: "科目余额表", roles: ["财务负责人", "财务专员"] },
  { id: "subjects", label: "会计科目", roles: ["财务专员"] },
  { id: "opening-balance", label: "期初余额", roles: ["财务专员"] },
  { id: "business-entry", label: "业务录入", roles: ["财务专员", "出纳"] },
  { id: "asset-management", label: "固定资产管理", roles: ["财务专员"] },
  { id: "inventory-management", label: "库存管理", roles: ["财务专员"] },
  { id: "accounting-check", label: "凭证与期间校验", roles: ["财务负责人", "财务专员"] },
  { id: "hz-reports", label: "报表管理", roles: ["财务负责人", "财务专员"] },
  { id: "hz-closing", label: "期末结转", roles: ["财务专员"] },
  { id: "hz-tax", label: "纳税申报", roles: ["财务负责人", "财务专员"] },
  { id: "hz-settings", label: "系统连接", roles: ["财务负责人"] }
];

const receivables = [
{ customer: "华东优选商贸", amount: "¥68.00万", days: 32, owner: "李晓雯", due: "2026-06-11", level: "高风险" },
{ customer: "星禾电子商务", amount: "¥41.68万", days: 18, owner: "王思雨", due: "2026-06-25", level: "高风险" },
{ customer: "嘉品生活馆", amount: "¥23.85万", days: 9, owner: "陈  洁", due: "2026-07-04", level: "关注" },
{ customer: "云栖供应链", amount: "¥18.62万", days: 5, owner: "周文昊", due: "2026-07-08", level: "关注" },
{ customer: "优客零售", amount: "¥9.24万", days: 2, owner: "李晓雯", due: "2026-07-11", level: "一般" }];


const payments = [
{ id: "FK2026071308", vendor: "迅达物流服务", category: "物流服务费", amount: "¥28.64万", applicant: "赵晨", status: "待负责人审批", flag: "大额付款", stage: "待处理" },
{ id: "FK2026071307", vendor: "华南包装材料", category: "包装耗材", amount: "¥7.86万", applicant: "宋佳", status: "待财务审核", flag: "", stage: "待处理" },
{ id: "FK2026071305", vendor: "恒创信息技术", category: "系统服务费", amount: "¥12.60万", applicant: "许航", status: "资料待补充", flag: "缺少发票", stage: "待处理" },
{ id: "FK2026071209", vendor: "新程广告传媒", category: "市场推广费", amount: "¥19.80万", applicant: "苏芮", status: "预算复核中", flag: "超预算12%", stage: "待处理" },
{ id: "FK2026071102", vendor: "优供原材料", category: "原材料采购", amount: "¥45.60万", applicant: "刘洋", status: "待负责人审批", flag: "", stage: "待处理" },
{ id: "FK2026071003", vendor: "迅达物流服务", category: "物流服务费", amount: "¥18.64万", applicant: "赵晨", status: "已完成", flag: "", stage: "已完成" },
{ id: "FK2026070908", vendor: "华南包装材料", category: "包装耗材", amount: "¥9.82万", applicant: "宋佳", status: "已完成", flag: "", stage: "已完成" },
{ id: "FK2026070805", vendor: "恒创信息技术", category: "系统服务费", amount: "¥6.80万", applicant: "许航", status: "已完成", flag: "", stage: "已完成" }];


const initialRisks = [
{ id: 1, type: "应收逾期", title: "华东优选商贸逾期32天", desc: "逾期金额 ¥680,000，超过高风险阈值", owner: "李晓雯", time: "今天 09:24", level: "高" },
{ id: 2, type: "资金风险", title: "未来7天预计出现资金缺口", desc: "7月18日预计缺口 ¥420,000，建议调整付款计划", owner: "财务负责人", time: "今天 08:40", level: "高" },
{ id: 3, type: "付款异常", title: "新程广告传媒付款超预算", desc: "本次申请使项目预算超出12%", owner: "王思雨", time: "昨天 16:18", level: "中" },
{ id: 4, type: "数据迟报", title: "费用明细未按时上传", desc: "市场部7月12日费用明细仍未提交", owner: "市场部接口人", time: "昨天 14:32", level: "中" },
{ id: 5, type: "应收逾期", title: "星禾电子商务逾期18天", desc: "逾期金额 ¥416,800，客户近期经营异常", owner: "王思雨", time: "今天 10:15", level: "高" },
{ id: 6, type: "资金风险", title: "资产负债率突破警戒线", desc: "当前资产负债率52.3%，接近行业参考上限60%", owner: "财务负责人", time: "昨天 17:20", level: "中" },
{ id: 7, type: "付款异常", title: "恒创信息技术缺少发票", desc: "付款申请缺少增值税发票，无法进入审批流程", owner: "陈洁", time: "今天 11:02", level: "中" },
{ id: 8, type: "数据迟报", title: "银行流水与台账不一致", desc: "工商银行账户7月12日流水存在3笔未匹配记录", owner: "出纳", time: "今天 08:10", level: "低" },
{ id: 9, type: "产销偏差", title: "夏季个护系列产销匹配率仅83.1%", desc: "排产额¥224.0万、销售额¥186.2万，库存周转已升至42天", owner: "供应链负责人", time: "今天 11:36", level: "高" },
{ id: 10, type: "直播ROI", title: "新品精华自播ROI低于目标", desc: "当前ROI 4.97，低于目标5.50；退货率8.9%同步偏高", owner: "直播运营负责人", time: "今天 10:48", level: "中" },
{ id: 11, type: "直播ROI", title: "达人D场次出现经营亏损", desc: "达播ROI仅2.94，贡献毛利率12.6%，退货率达到18.8%", owner: "达人商务负责人", time: "今天 10:22", level: "高" },
{ id: 12, type: "SKU经营", title: "SKU-076进入低效清退观察", desc: "经营ROI 1.82、毛利率21.4%，库存周转63天", owner: "商品负责人", time: "今天 09:56", level: "高" },
{ id: 13, type: "供应链", title: "两家供应商交付率低于目标", desc: "清源原料准时率91.4%，新远物流包材仅86.5%，可能影响后续排产", owner: "采购负责人", time: "今天 09:18", level: "中" }];


function MiniBars({ values, tone = "blue" }) {
  return /*#__PURE__*/React.createElement("div", { className: `mini-bars ${tone}` }, values.map((v, i) => /*#__PURE__*/React.createElement("i", { key: i, style: { height: `${v}%` } })));
}
MiniBars = React.memo(MiniBars);

function Sparkline({ data, tone = "blue" }) {
  const w = 120, h = 34;
  const { pts, line, area } = React.useMemo(() => {
    const max = Math.max.apply(null, data), min = Math.min.apply(null, data);
    const range = (max - min) || 1;
    const step = w / (data.length - 1);
    const pts = data.map((v, i) => [+(i * step).toFixed(1), +(h - 3 - ((v - min) / range) * (h - 8)).toFixed(1)]);
    const line = pts.map((p) => p[0] + "," + p[1]).join(" ");
    const area = "0," + h + " " + line + " " + w + "," + h;
    return { pts, line, area };
  }, [data.join(','), w, h]);
  return /*#__PURE__*/React.createElement("svg", { className: `sparkline ${tone}`, viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: "none", "aria-hidden": "true", role: "img", "aria-label": `趋势图: ${data[data.length - 1]}%` }, /*#__PURE__*/
  React.createElement("polyline", { className: "spark-area", points: area, fill: "currentColor", stroke: "none", opacity: "0.12" }), /*#__PURE__*/
  React.createElement("polyline", { className: "spark-line", points: line, fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round" }), /*#__PURE__*/
  React.createElement("circle", { cx: pts[pts.length - 1][0], cy: pts[pts.length - 1][1], r: "2.4", fill: "currentColor" }));
}
Sparkline = React.memo(Sparkline);

function MetricCard({ label, value, note, trend, tone, onClick, spark }) {
  // 把 "12张" / "98.6%" / "¥842.66万" 拆成「数字 + 单位」，让单位字号更小、更轻盈
  const m = typeof value === "string" ? value.match(/^(.+?)([\u4e00-\u9fff%‰]+)$/) : null;
  const num = m ? m[1] : value;
  const unit = m ? m[2] : null;
  return /*#__PURE__*/React.createElement("button", { className: "metric-card", onClick: onClick, "aria-label": `${label}: ${value}, ${trend || ''} ${note || ''}` }, /*#__PURE__*/
  React.createElement("div", { className: "metric-head" }, /*#__PURE__*/React.createElement("span", null, label), /*#__PURE__*/React.createElement("i", { className: `metric-dot ${tone}`, "aria-hidden": "true" })), /*#__PURE__*/
  React.createElement("strong", null, num, unit ? /*#__PURE__*/React.createElement("span", { className: "metric-unit", "aria-hidden": "true" }, unit) : null), /*#__PURE__*/
  spark ? /*#__PURE__*/React.createElement("div", { className: "metric-spark" }, /*#__PURE__*/React.createElement(Sparkline, { data: spark, tone: tone })) : null, /*#__PURE__*/
  React.createElement("div", { className: "metric-foot" }, /*#__PURE__*/React.createElement("span", { className: trend && trend.startsWith("+") ? "up" : "muted" }, trend), /*#__PURE__*/React.createElement("span", null, note))
  );
}
MetricCard = React.memo(MetricCard);

function Status({ children, tone = "blue" }) {
  return /*#__PURE__*/React.createElement("span", { className: `status ${tone}` }, children);
}
Status = React.memo(Status);

function AiDiagnosisBar({ onClick, tone, summary }) {
  if (!onClick) return null;
  const label = tone === "green" ? "整体健康" : tone === "amber" ? "需关注" : "有风险";
  return /*#__PURE__*/React.createElement("div", { className: "ai-module-bar" }, /*#__PURE__*/React.createElement("div", { className: "ai-module-status" }, /*#__PURE__*/React.createElement("i", { className: `ai-pulse-dot ${tone}`, "aria-hidden": "true" }), /*#__PURE__*/React.createElement("span", null, "AI 诊断：", label), /*#__PURE__*/React.createElement("p", null, summary)), /*#__PURE__*/React.createElement("button", { className: "ai-module-btn", onClick: onClick }, /*#__PURE__*/React.createElement("i", { "aria-hidden": "true" }, React.createElement(Icon, { name: "sparkles", size: 14 })), /*#__PURE__*/React.createElement("span", null, "查看 AI 诊断")));
}
AiDiagnosisBar = React.memo(AiDiagnosisBar);

function PageHeader({ eyebrow, title, description, action }) {
  return /*#__PURE__*/React.createElement("div", { className: "page-header" }, /*#__PURE__*/React.createElement("div", { className: "page-header-text" }, /*#__PURE__*/React.createElement("p", null, eyebrow), /*#__PURE__*/React.createElement("h1", null, title), /*#__PURE__*/React.createElement("span", null, description)), action ? /*#__PURE__*/React.createElement("div", { className: "page-actions" }, action) : null);
}

function Overview({ navigate, role }) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/
  React.createElement(PageHeader, { eyebrow: "2026年7月13日 · 数据更新至 10:30", title: role === "财务负责人" ? "上午好，林总" : `上午好，${role}`, description: "这里是公司当前的财务运行情况与今日待办。", action: /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => navigate("risk") }, "查看今日风险") }), /*#__PURE__*/
  React.createElement("section", { className: "role-context" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "当前角色场景"), /*#__PURE__*/React.createElement("strong", null, roleScene[role].focus), /*#__PURE__*/React.createElement("p", null, roleScene[role].tasks)), /*#__PURE__*/React.createElement("button", { className: "secondary", onClick: () => navigate(roleScene[role].entry) }, "进入主要工作")), /*#__PURE__*/
  React.createElement("section", { className: "metrics-grid profit-grid" }, /*#__PURE__*/
  React.createElement(MetricCard, { label: "可用资金", value: "¥842.66万", trend: "+3.2%", note: "较昨日", tone: "teal", spark: [40, 42, 41, 45, 48, 50, 53, 56], onClick: () => navigate("cash") }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "本月收入", value: "¥1,268.04万", trend: "+8.6%", note: "同比上月", tone: "blue", spark: [60, 62, 64, 63, 66, 70, 72, 75] }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "净利润", value: "¥214.68万", trend: "+12.4%", note: "同比上月", tone: "green", spark: [30, 33, 35, 40, 42, 48, 52, 58] }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "ROE(净资产收益率)", value: "18.6%", trend: "+1.2pp", note: "同比上期", tone: "purple", spark: [12, 13, 13.5, 14, 15, 16, 17, 18.6] }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "应收账款", value: "¥384.26万", trend: "¥161.43万", note: "已逾期", tone: "amber", spark: [30, 32, 31, 34, 33, 35, 36, 38], onClick: () => navigate("receivable") }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "近7日应付", value: "¥276.08万", trend: "4笔", note: "待审批", tone: "red", spark: [3, 4, 3, 5, 4, 4, 4, 4], onClick: () => navigate("payable") })
  ), /*#__PURE__*/
  React.createElement("section", { className: "profit-analysis" }, /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "利润分析"), /*#__PURE__*/React.createElement("p", null, "本月利润结构与同比趋势")), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "利润率 16.9%")), /*#__PURE__*/
  React.createElement("div", { className: "profit-waterfall" }, /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step" }, /*#__PURE__*/React.createElement("span", null, "营业收入"), /*#__PURE__*/React.createElement("strong", null, "¥1,268.04万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar blue", style: { height: '100%' } })), /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step" }, /*#__PURE__*/React.createElement("span", null, "营业成本"), /*#__PURE__*/React.createElement("strong", null, "-¥760.82万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar red", style: { height: '60%' } })), /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step" }, /*#__PURE__*/React.createElement("span", null, "期间费用"), /*#__PURE__*/React.createElement("strong", null, "-¥214.26万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar amber", style: { height: '17%' } })), /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step" }, /*#__PURE__*/React.createElement("span", null, "税金及附加"), /*#__PURE__*/React.createElement("strong", null, "-¥38.05万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar amber", style: { height: '3%' } })), /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step" }, /*#__PURE__*/React.createElement("span", null, "所得税"), /*#__PURE__*/React.createElement("strong", null, "-¥40.22万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar amber", style: { height: '3.2%' } })), /*#__PURE__*/
  React.createElement("div", { className: "waterfall-step result" }, /*#__PURE__*/React.createElement("span", null, "净利润"), /*#__PURE__*/React.createElement("strong", null, "¥214.68万"), /*#__PURE__*/React.createElement("div", { className: "waterfall-bar green", style: { height: '17%' } }))
  )
  )
  ), /*#__PURE__*/
  React.createElement("section", { className: "overview-grid" }, /*#__PURE__*/
  React.createElement("article", { className: "panel cash-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "资金收支趋势"), /*#__PURE__*/React.createElement("p", null, "近7日实际及未来7日预测")), /*#__PURE__*/React.createElement("button", { className: "text-btn", onClick: () => navigate("cash") }, "查看资金明细 →")), /*#__PURE__*/
  React.createElement("div", { className: "cash-summary" }, /*#__PURE__*/React.createElement("span", null, "本期流入", /*#__PURE__*/React.createElement("strong", null, "¥428.60万")), /*#__PURE__*/React.createElement("span", null, "本期流出", /*#__PURE__*/React.createElement("strong", null, "¥374.24万")), /*#__PURE__*/React.createElement("span", null, "净现金流", /*#__PURE__*/React.createElement("strong", { className: "positive" }, "+¥54.36万"))), /*#__PURE__*/
  React.createElement("div", { className: "cash-chart" },
  [42, 58, 49, 74, 62, 88, 68, 56, 45, 32, 54, 48, 37, 28].map((v, i) => /*#__PURE__*/React.createElement("div", { className: "bar-pair", key: i }, /*#__PURE__*/React.createElement("i", { style: { height: `${v}%` } }), /*#__PURE__*/React.createElement("b", { style: { height: `${Math.max(12, v - 18)}%` } }), /*#__PURE__*/React.createElement("small", null, i % 2 === 0 ? `${7 + i}日` : ""))), /*#__PURE__*/
  React.createElement("div", { className: "forecast-line" }, /*#__PURE__*/React.createElement("span", null, "预测"))
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel attention-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "需要关注"), /*#__PURE__*/React.createElement("p", null, "按影响程度排序")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, "4项")), /*#__PURE__*/
  React.createElement("button", { className: "attention-item", onClick: () => navigate("cash") }, /*#__PURE__*/React.createElement("i", { className: "risk-icon red" }, "!"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "未来7天预计资金缺口"), /*#__PURE__*/React.createElement("small", null, "7月18日预计缺口 ¥42.00万")), /*#__PURE__*/React.createElement("b", null, "›")), /*#__PURE__*/
  React.createElement("button", { className: "attention-item", onClick: () => navigate("receivable") }, /*#__PURE__*/React.createElement("i", { className: "risk-icon amber" }, "收"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "2位客户逾期超过15天"), /*#__PURE__*/React.createElement("small", null, "合计逾期金额 ¥109.68万")), /*#__PURE__*/React.createElement("b", null, "›")), /*#__PURE__*/
  React.createElement("button", { className: "attention-item", onClick: () => navigate("payable") }, /*#__PURE__*/React.createElement("i", { className: "risk-icon blue" }, "付"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "大额付款等待审批"), /*#__PURE__*/React.createElement("small", null, "迅达物流服务 · ¥28.64万")), /*#__PURE__*/React.createElement("b", null, "›")), /*#__PURE__*/
  React.createElement("button", { className: "attention-item", onClick: () => navigate("closing") }, /*#__PURE__*/React.createElement("i", { className: "risk-icon purple" }, "✓"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "月结任务进度落后"), /*#__PURE__*/React.createElement("small", null, "3项任务将在今天到期")), /*#__PURE__*/React.createElement("b", null, "›"))
  )
  ), /*#__PURE__*/
  React.createElement("section", { className: "overview-grid lower" }, /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "应收账龄结构"), /*#__PURE__*/React.createElement("p", null, "应收余额 ¥384.26万")), /*#__PURE__*/React.createElement("button", { className: "text-btn", onClick: () => navigate("receivable") }, "查看应收 →")), /*#__PURE__*/
  React.createElement("div", { className: "aging-bar" }, /*#__PURE__*/React.createElement("i", { style: { width: "42%" } }), /*#__PURE__*/React.createElement("i", { style: { width: "26%" } }), /*#__PURE__*/React.createElement("i", { style: { width: "19%" } }), /*#__PURE__*/React.createElement("i", { style: { width: "13%" } })), /*#__PURE__*/
  React.createElement("div", { className: "legend" }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", { className: "l1" }), "未到期 ", /*#__PURE__*/React.createElement("b", null, "42%")), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", { className: "l2" }), "1-30天 ", /*#__PURE__*/React.createElement("b", null, "26%")), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", { className: "l3" }), "31-60天 ", /*#__PURE__*/React.createElement("b", null, "19%")), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", { className: "l4" }), "60天以上 ", /*#__PURE__*/React.createElement("b", null, "13%")))
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "本月预算执行"), /*#__PURE__*/React.createElement("p", null, "总体执行率 67.8%")), /*#__PURE__*/React.createElement("button", { className: "text-btn", onClick: () => navigate("budget") }, "查看预算 →")),
  [['市场推广', 84, '¥126万 / ¥150万'], ['仓储物流', 72, '¥86.4万 / ¥120万'], ['行政办公', 51, '¥25.5万 / ¥50万']].map(([n, v, t]) => /*#__PURE__*/React.createElement("div", { className: "budget-row", key: String(n) }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, n), /*#__PURE__*/React.createElement("b", null, t)), /*#__PURE__*/React.createElement("div", { className: "progress" }, /*#__PURE__*/React.createElement("i", { style: { width: `${v}%` } })), /*#__PURE__*/React.createElement("small", null, v, "%")))
  )
  ), /*#__PURE__*/
  React.createElement("section", { className: "ai-overview-banner" }, /*#__PURE__*/
  React.createElement("div", { className: "ai-overview-content" }, /*#__PURE__*/
  React.createElement("i", { className: "ai-banner-icon" }, React.createElement(Icon, { name: "sparkles", size: 16 })), /*#__PURE__*/
  React.createElement("div", { className: "ai-banner-text" }, /*#__PURE__*/
  React.createElement("h2", null, "AI 智能诊断分析"), /*#__PURE__*/
  React.createElement("p", null, "基于当前财务数据，AI 已对 6 个核心模块完成分析，发现 ", /*#__PURE__*/React.createElement("b", { className: "red" }, "2"), " 项预警、", /*#__PURE__*/React.createElement("b", { style: { color: "#e99a20" } }, "4"), " 项需关注事项。"), /*#__PURE__*/
  React.createElement("div", { className: "ai-preview-chips" }, /*#__PURE__*/
  React.createElement("span", { className: "ai-chip red" }, "应收逾期占比58%超警戒线"), /*#__PURE__*/
  React.createElement("span", { className: "ai-chip amber" }, "7月18日预计资金缺口¥42.00万"), /*#__PURE__*/
  React.createElement("span", { className: "ai-chip amber" }, "信息技术费用环比增长31.8%"), /*#__PURE__*/
  React.createElement("span", { className: "ai-chip red" }, "C类辅料积压62天")
  )
  ), /*#__PURE__*/
  React.createElement("button", { className: "primary", style: { fontSize: 13, padding: '0 24px', height: 44, flexShrink: 0 }, onClick: () => navigate("diagnosis") }, "查看完整诊断报告")
  )
  )
  );
}

function BossOverview({ navigate }) {
  const h = React.createElement;
  const cards = [
    ["确认收入", "¥1,268.04万", "+8.6%", "同比", "blue", null, [60, 62, 64, 63, 66, 70, 72, 75]],
    ["净利润", "¥214.68万", "+12.4%", "同比", "green", null, [30, 33, 35, 40, 42, 48, 52, 58]],
    ["净利率", "16.9%", "+0.6pp", "同比", "purple", null, [16, 16.5, 17, 16.8, 17.2, 18, 18.6, 19.5]],
    ["毛利率", "40.0%", "-1.8pp", "同比", "amber", null, [42, 41.6, 41, 40.8, 40.5, 40.3, 40.1, 40.0]],
    ["经营现金流", "¥54.36万", "+18.4%", "同比", "teal", "cash", [40, 42, 41, 45, 48, 50, 53, 56]],
    ["可用现金余额", "¥842.66万", "+3.2%", "较月初", "teal", "cash", [78, 80, 79, 82, 81, 83, 84, 84]],
    ["逾期应收", "¥161.43万", "42.0%", "占应收", "red", "receivable", [30, 32, 31, 34, 33, 35, 36, 38]],
    ["未来30天资金预测", "缺口 ¥42.00万", "中风险", "07-18", "red", "cash", [10, 8, 6, 4, 2, 1, 0, -4]]
  ];
  const riskItems = [["未来30天资金预测低于安全余额", "预计 07-18 出现 ¥42.00万缺口", "cash", "red"], ["90天以上逾期应收超过阈值", "华东优选等2户客户 · ¥109.68万", "receivable", "red"], ["市场投流预算执行率112%", "超预算 ¥18.00万，需复核投放效果", "budget", "amber"], ["未来7天到期应付集中", "需统筹回款与付款计划 · ¥126.00万", "payable", "amber"], ["达人D场次连续亏损", "净利率 -4.8%，建议评估停投", "inventory", "amber"]];
  const rank = (title, rows, cls) => h("article", { className: `panel ${cls || ""}` }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, title), h("p", null, "收入、净利润、净利率及环比变化")), h("button", { className: "text-btn", onClick: () => navigate("inventory") }, "查看全部 →")), rows.map((x, i) => h("button", { className: "boss-rank", key: x[0], onClick: () => navigate("inventory") }, h("i", null, i + 1), h("span", null, h("strong", null, x[0]), h("small", null, x[1])), h("b", { className: x[2] ? "bad" : "" }, x[2] ? x[2] : x[3]))));
  return h("div", { className: "boss-overview" },
    h(PageHeader, { eyebrow: "经营驾驶舱 · 数据截至 2026-07-13 10:30", title: "财务总览", description: "以确认收入为统一口径，快速判断盈利、现金安全、经营风险与关注重点。", action: h("div", { className: "boss-toolbar" }, h("span", null, "期间：2026年7月"), h("span", null, "组织：集团合并"), h("button", { className: "primary", onClick: () => navigate("risk") }, "查看风险明细")) }),
    h("section", { className: "metrics-grid" }, cards.map((x) => h(MetricCard, { key: x[0], label: x[0], value: x[1], trend: x[2], note: x[3], tone: x[4], spark: x[6], onClick: x[5] ? () => navigate(x[5]) : undefined }))),
    h("section", { className: "boss-bento" },
      h("article", { className: "panel bento-trend" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "收入、利润趋势"), h("p", null, "近12个月确认收入、净利润和净利率")), h(Status, { tone: "green" }, "利润向好")), h(EChart, { option: { grid: { top: 45, right: 20, bottom: 40, left: 48 }, tooltip: { trigger: "axis", backgroundColor: "#fff", borderColor: "#e8ecf1", borderWidth: 1, textStyle: { color: "#334155", fontSize: 12 }, axisPointer: { type: "cross", crossStyle: { color: "rgba(0,0,0,.04)" } }, formatter: function(params: any[]) { let s = `<b>${params[0].name}</b>`; params.forEach((p: any) => { const icon = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color};margin-right:6px"></span>`; s += `<br/>${icon}${p.seriesName}：<span style="font-weight:700;color:${p.color}">¥${p.value}万</span>`; }); return s; } }, legend: { bottom: 0, itemWidth: 14, itemHeight: 3, itemGap: 24, textStyle: { fontSize: 12, color: "#64748b" } }, xAxis: { type: "category", data: ["8月","9月","10月","11月","12月","1月","2月","3月","4月","5月","6月","7月"], boundaryGap: false, axisLine: { show: false }, axisTick: { show: false }, axisLabel: { fontSize: 11, color: "#8e99a8" } }, yAxis: { type: "value", min: 0, splitNumber: 5, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: "#f0f2f5", type: "dashed" as const } }, axisLabel: { fontSize: 10, color: "#94a3b8", formatter: "{value}" } }, series: [{ name: "确认收入", type: "line", smooth: true, symbol: "circle", symbolSize: 6, data: [968, 1120, 1045, 1218, 1156, 1280, 1220, 1340, 1290, 1410, 1360, 1480], lineStyle: { width: 2.5, color: "#246bfd" }, itemStyle: { borderColor: "#246bfd", borderWidth: 2, color: "#fff" }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(36,107,253,.12)" }, { offset: 1, color: "rgba(36,107,253,0)" }]) }, emphasis: { focus: "series" as any, itemStyle: { shadowBlur: 12, shadowColor: "rgba(36,107,253,.25)" } } }, { name: "净利润", type: "line", smooth: true, symbol: "circle", symbolSize: 5, data: [142, 198, 168, 238, 205, 280, 248, 320, 290, 358, 322, 382], lineStyle: { width: 2.5, color: "#10a88a" }, itemStyle: { borderColor: "#10a88a", borderWidth: 2, color: "#fff" }, areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "rgba(16,168,138,.12)" }, { offset: 1, color: "rgba(16,168,138,0)" }]) }, emphasis: { focus: "series" as any, itemStyle: { shadowBlur: 12, shadowColor: "rgba(16,168,138,.25)" } } }], animationEasing: "cubicOut" as any, animationDuration: 1200 }, style: { width: "100%", height: 260 } })),
      /* ── 利润结构瀑布图（ECharts）── */
      h("article", { className: "panel bento-waterfall" },
        h("div", { className: "panel-title" },
          h("div", null, h("h2", null, "利润结构瀑布"), h("p", null, "确认收入到净利润的主要影响因素")),
          h("button", { className: "text-btn", onClick: () => navigate("inventory") }, "利润分析 →")
        ),
        h(EChart, {
          option: {
            tooltip: {
              trigger: 'axis',
              axisPointer: { type: 'shadow' },
              formatter: function(params: any) {
                const p = Array.isArray(params) ? params[0] : params;
                const idx = p?.dataIndex ?? 0;
                const labels = ['确认收入','商品成本','平台佣金','投流营销','物流售后','净利润'];
                const vals = [1268,-761,-92,-76,-38,215];
                const v = vals[idx];
                return `<b>${labels[idx]}</b><br/>金额：<span style="font-weight:700;color:${v>=0?'#246bfd':'#e74c3c'}">${v>0?'+':''}${v}万</span>`;
              }
            },
            grid: { top: 20, right: 20, bottom: 40, left: 80 },
            xAxis: {
              type: 'category',
              data: ['确认收入', '商品成本', '平台佣金', '投流营销', '物流售后', '净利润'],
              axisLine: { show: false },
              axisTick: { show: false },
              axisLabel: { color: '#6b7a8c', fontSize: 11, interval: 0 }
            },
            yAxis: {
              type: 'value',
              splitLine: { lineStyle: { color: '#f0f2f5', type: 'dashed' } },
              axisLabel: { color: '#94a3b8', fontSize: 10, formatter: '{value}' }
            },
            series: [
              /* 隐藏的基准柱（支撑瀑布图的底部） */
              {
                name: '基准',
                type: 'bar',
                stack: 'waterfall',
                barWidth: '48%',
                itemStyle: { color: 'transparent' },
                data: [0, 507, 415, 339, 301, 301]
              },
              /* 可见数值柱 — 按类型着色 */
              {
                name: '金额',
                type: 'bar',
                stack: 'waterfall',
                barWidth: '48%',
                label: {
                  show: true,
                  position: 'top',
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#304057',
                  formatter: function(p: any) {
                    const v = p.value as number;
                    return v >= 0 ? `+${v}万` : `${v}万`;
                  }
                },
                itemStyle: {
                  borderRadius: [4, 4, 0, 0],
                  color: function(params: any) {
                    const colors = ['#246bfd','#f59e0b','#ef4444','#ef4444','#f59e0b','#10a88a'];
                    return colors[params.dataIndex] || '#246bfd';
                  }
                },
                data: [
                  { value: 1268, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#3b82f6'},{offset:1,color:'#246bfd'}]) } },
                  { value: -761, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#fbbf24'},{offset:1,color:'#f59e0b'}]) } },
                  { value: -92,  itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#f87171'},{offset:1,color:'#ef4444'}]) } },
                  { value: -76,  itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#f87171'},{offset:1,color:'#ef4444'}]) } },
                  { value: -38,  itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#fbbf24'},{offset:1,color:'#f59e0b'}]) } },
                  { value: 215,  itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{offset:0,color:'#34d399'},{offset:1,color:'#10a88a'}]) } }
                ]
              }
            ],
            animationDuration: 800,
            animationEasing: 'elasticOut'
          },
          style: { height: 280, width: '100%' }
        }),
        h("p", { className: "boss-note" }, "默认展示本期，点击可下钻业务、成本和费用归因。")
      )),
    h("section", { className: "boss-grid" },
      h("article", { className: "panel bento-cash" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "现金余额及30天预测"), h("p", null, "现金余额实绩与未来资金安全线")), h("button", { className: "text-btn", onClick: () => navigate("cash") }, "现金管理 →")), h("div", { className: "boss-cash-summary" }, [["期初现金","¥788.30万"],["本期流入","¥428.60万"],["本期流出","¥374.24万"],["期末可用现金","¥842.66万"]].map((x) => h("div", { key: x[0] }, h("small", null, x[0]), h("strong", null, x[1])))), h(EChart, { option: { grid: { top: 40, right: 16, bottom: 30, left: 42 }, tooltip: { trigger: "axis", backgroundColor: "#fff", borderColor: "#e8ecf1", borderWidth: 1, textStyle: { color: "#334155", fontSize: 12 }, axisPointer: { type: "shadow", shadowStyle: { color: "rgba(0,0,0,.04)" } }, formatter: function(params: any[]) { const d = params[0]; const idx = d.dataIndex; const val = d.value; const phase = idx < 8 ? "实绩" : "预测"; return `<b>${d.name}</b><br/>现金余额：<span style="color:${d.color};font-weight:700">¥${val}万</span><br/><span style="font-size:11px;color:#94a3b8">${phase}</span>`; } }, xAxis: { type: "category", data: ["07-01","07-03","07-05","07-07","07-09","07-11","07-13","07-15","07-17","07-19","07-21","07-23"], axisLine: { show: false }, axisTick: { show: false }, axisLabel: { fontSize: 10, color: "#94a3b8", interval: 1 } }, yAxis: { type: "value", min: 300, max: 950, splitNumber: 5, axisLine: { show: false }, axisTick: { show: false }, splitLine: { lineStyle: { color: "#f0f2f5", type: "dashed" as const } }, axisLabel: { fontSize: 10, color: "#94a3b8", formatter: "{value}" } }, series: [{ type: "bar", data: [788, 812, 790, 835, 802, 862, 818, 756, 682, 548, 618, 658], barWidth: "45%", itemStyle: { borderRadius: [4, 4, 0, 0], color: function(params: any) { return params.dataIndex < 8 ? new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#34d399" }, { offset: 1, color: "#10a88a" }]) : new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#fbbf24" }, { offset: 1, color: "#e99a20" }]); } }, emphasis: { itemStyle: { shadowBlur: 12, shadowColor: "rgba(0,0,0,.12)" } }, markLine: { silent: true, symbol: "none", lineStyle: { color: "#ef4444", type: "dashed" as const, width: 1.5 }, label: { show: true, position: "insideEndTop" as const, formatter: "安全线 ¥600万", fontSize: 10, color: "#ef4444", fontWeight: 500 as any }, data: [{ yAxis: 600 }] }, animationDelay: function(idx: number) { return idx * 80; } }], animationEasing: "elasticOut" as any, animationDuration: 800 }, style: { width: "100%", height: 220 } }), h("p", { className: "boss-note" }, "07-18预计最低点低于安全余额 ¥42.00万，建议优先锁定回款或调整付款计划。"))),
      h("article", { className: "panel bento-risk" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "经营风险 / 异常 Top 5"), h("p", null, "仅展示需要决策或关注的事项")), h(Status, { tone: "red" }, "5项")), h("div", { className: "boss-risk-list" }, riskItems.map((x) => h("button", { className: `boss-risk ${x[3]}`, key: x[0], onClick: () => navigate(x[2]) }, h("i", null, "!"), h("span", null, h("strong", null, x[0]), h("small", null, x[1])), h("b", null, "查看详情 →"))))),
    h("section", { className: "boss-grid equal" },
      rank("直播间利润排行", [["自播·夏季护肤专场","收入 ¥186万 · 净利率 24.6%",null,"¥45.8万"],["达人A·新品精华场","收入 ¥132万 · 净利率 18.3%",null,"¥24.2万"],["达人D·清仓场","收入 ¥86万 · 净利率 -4.8%","-¥4.1万",null]], "bento-rank-a"),
      rank("产品利润排行", [["精华液 30ml","收入 ¥228万 · 净利率 31.2%",null,"¥71.1万"],["防晒套装","收入 ¥164万 · 净利率 22.8%",null,"¥37.4万"],["SKU-076 辅料","收入 ¥12万 · 净利率 -8.4%","-¥1.0万",null]], "bento-rank-b")
    )
  );
}

/* 以下为旧版总览实现，保留在源文件中但不参与执行。
function BossOverviewLegacy({ navigate }) {
  const h = React.createElement;
  const metric = [
    ["确认收入", "¥1,268.04万", "+8.6%", "同比", "blue", "收入以会计确认口径计量"],
    ["净利润", "¥214.68万", "+12.4%", "同比", "green", "确认收入扣除成本、费用和税费后"],
    ["净利率", "16.9%", "+0.6pp", "同比", "purple", "净利润 ÷ 确认收入"],
    ["毛利率", "40.0%", "-1.8pp", "同比", "amber", "毛利 ÷ 确认收入"],
    ["经营现金流", "¥54.36万", "+18.4%", "同比", "teal", "经营活动现金净流量"],
    ["可用现金余额", "¥842.66万", "+3.2%", "较月初", "teal", "高于安全余额 ¥600万"],
    ["逾期应收", "¥161.43万", "42.0%", "占应收", "red", "较上期增加 ¥18.6万"],
    ["未来30天资金预测", "缺口 ¥42.00万", "中风险", "07-18", "red", "预计最低余额低于安全线"]
  ];
  const waterfall = [["确认收入", "¥1,268万", 100, ""], ["商品成本", "-¥761万", 60, "cost"], ["平台佣金", "-¥92万", 34, "loss"], ["投流营销", "-¥76万", 28, "loss"], ["主播/达人", "-¥46万", 18, "cost"], ["物流售后", "-¥38万", 15, "loss"], ["净利润", "¥215万", 32, "result"]];
  const risks = [
    ["利润风险", "净利率环比下降 1.2pp", "投流费用增加 ¥21.8万", "¥21.8万", "inventory", "amber"],
    ["现金风险", "07-18 预计资金缺口", "低于安全余额 ¥42.0万", "¥42.0万", "cash", "red"],
    ["应收风险", "90天以上逾期应收超阈值", "华东优选等 2 户客户", "¥109.68万", "receivable", "red"],
    ["应付风险", "未来7天到期付款集中", "需统筹付款计划与回款", "¥126.00万", "payable", "amber"],
    ["预算风险", "市场投流预算执行率 112%", "超预算需复核投放效果", "超 ¥18.0万", "budget", "amber"]
  ];
  const rooms = [["1", "自播·夏季护肤专场", "收入 ¥186万 · 净利率 24.6%", "¥45.8万", false], ["2", "达人A·新品精华场", "收入 ¥132万 · 净利率 18.3%", "¥24.2万", false], ["3", "达人D·清仓场", "收入 ¥86万 · 净利率 -4.8%", "-¥4.1万", true]];
  const products = [["1", "精华液 30ml", "收入 ¥228万 · 净利率 31.2%", "¥71.1万", false], ["2", "防晒套装", "收入 ¥164万 · 净利率 22.8%", "¥37.4万", false], ["3", "SKU-076 辅料", "收入 ¥12万 · 净利率 -8.4%", "-¥1.0万", true]];
  return h("div", { className: "boss-overview" },
    h(PageHeader, { eyebrow: "经营驾驶舱 · 数据截至 2026-07-13 10:30", title: "财务总览", description: "以确认收入为统一口径，快速判断盈利、现金安全与经营风险。", action: h("div", { className: "boss-toolbar" }, h("span", null, "期间：2026年7月"), h("span", null, "组织：集团合并"), h("button", { className: "primary", onClick: () => navigate("risk") }, "查看风险明细")) }),
    h("section", { className: "metrics-grid" }, metric.map((m) => h("div", { key: m[0], title: m[5] }, h(MetricCard, { label: m[0], value: m[1], trend: m[2], note: m[3], tone: m[4], onClick: () => m[0].includes("现金") || m[0].includes("预测") ? navigate("cash") : m[0].includes("应收") ? navigate("receivable") : null }))),
    h("section", { className: "boss-grid" },
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "收入、利润趋势"), h("p", null, "近12个月确认收入、净利润与净利率；增长是否带来利润")), h("div", { className: "boss-trend-legend" }, h("span", null, h("i"), "确认收入"), h("span", null, h("i", { className: "profit" }), "净利润"), h("span", null, h("i", { className: "rate" }), "净利率"))),
        h("div", { className: "boss-trend" }, h("svg", { viewBox: "0 0 640 210", preserveAspectRatio: "none" }, [35, 72, 106, 142, 177].map((y) => h("line", { key: y, x1: "25", y1: y, x2: "620", y2: y, stroke: "#edf1f5" })), h("polyline", { fill: "none", stroke: "#246bfd", strokeWidth: "3", points: "30,146 84,132 138,138 192,112 246,119 300,96 354,101 408,74 462,82 516,61 570,54 620,37" }), h("polyline", { fill: "none", stroke: "#10a88a", strokeWidth: "3", points: "30,169 84,163 138,166 192,147 246,153 300,139 354,143 408,126 462,133 516,117 570,120 620,105" }), h("polyline", { fill: "none", stroke: "#7656d6", strokeWidth: "2", strokeDasharray: "5 4", points: "30,156 84,151 138,159 192,145 246,150 300,141 354,149 408,135 462,143 516,132 570,138 620,130" }), ["8月", "10月", "12月", "2月", "4月", "6月", "7月"].map((x, i) => h("text", { key: x, x: 30 + i * 98, y: 202, fontSize: "10", fill: "#8390a0" }, x))))),
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "利润结构瀑布"), h("p", null, "本期确认收入到净利润的主要影响因素")), h("button", { className: "text-btn", onClick: () => navigate("inventory") }, "查看利润分析 →")), h("div", { className: "boss-waterfall" }, waterfall.map((x) => h("div", { key: x[0] }, h("strong", null, x[1]), h("i", { className: x[3], style: { height: `${x[2] * 1.65}px` } }), h("span", null, x[0])))), h("p", { className: "boss-note" }, "主要压力来自商品成本、平台佣金与投流营销费用；点击进入经营分析查看业务归因。"))),
    h("section", { className: "boss-grid" },
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "现金余额及未来30天预测"), h("p", null, "已确认收付款计划下的资金安全边界")), h("button", { className: "text-btn", onClick: () => navigate("cash") }, "进入现金管理 →")), h("div", { className: "boss-cash-summary" }, [["期初现金", "¥788.30万"], ["本期流入", "¥428.60万"], ["本期流出", "¥374.24万"], ["期末可用现金", "¥842.66万"]].map((x) => h("div", { key: x[0] }, h("small", null, x[0]), h("strong", null, x[1])))), h("div", { className: "boss-cash-chart" }, h("div", { className: "boss-safe-line" }, h("span", null, "安全余额 ¥600万")), h("svg", { viewBox: "0 0 600 170", preserveAspectRatio: "none" }, h("polyline", { fill: "rgba(16,168,138,.12)", stroke: "none", points: "0,48 65,56 130,37 195,61 260,52 325,72 390,66 455,90 520,127 600,118 600,170 0,170" }), h("polyline", { fill: "none", stroke: "#10a88a", strokeWidth: "3", points: "0,48 65,56 130,37 195,61 260,52 325,72 390,66" }), h("polyline", { fill: "none", stroke: "#e99a20", strokeWidth: "3", strokeDasharray: "6 4", points: "390,66 455,90 520,127 600,118" }), [0, 120, 240, 360, 480, 600].map((x) => h("line", { key: x, x1: x, y1: "0", x2: x, y2: "170", stroke: "#f6f8fb" })))), h("p", { className: "boss-note" }, "预测最低点在 07-18，预计低于安全余额 ¥42.00万；请优先锁定回款或调整付款计划。"))),
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "经营风险 / 异常 Top 5"), h("p", null, "按严重程度排序，仅展示需要决策或关注的事项")), h(Status, { tone: "red" }, "5项")), h("div", { className: "boss-risk-list" }, risks.map((r) => h("button", { className: `boss-risk ${r[5]}`, key: r[0], onClick: () => navigate(r[4]) }, h("i", null, r[5] === "red" ? "!" : "!"), h("span", null, h("strong", null, r[1]), h("small", null, `${r[0]} · ${r[2]}`)), h("b", null, r[3]))))),
    h("section", { className: "boss-grid equal" },
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "直播间利润排行"), h("p", null, "Top 赚钱直播间与亏损直播间")), h("button", { className: "text-btn", onClick: () => navigate("inventory") }, "查看全部 →")), rooms.map((x) => h("button", { className: "boss-rank", key: x[1], onClick: () => navigate("inventory") }, h("i", null, x[0]), h("span", null, h("strong", null, x[1]), h("small", null, x[2])), h("b", { className: x[4] ? "bad" : "" }, x[3])))),
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "产品利润排行"), h("p", null, "Top 高利润产品与低利润/亏损产品")), h("button", { className: "text-btn", onClick: () => navigate("inventory") }, "查看全部 →")), products.map((x) => h("button", { className: "boss-rank", key: x[1], onClick: () => navigate("inventory") }, h("i", null, x[0]), h("span", null, h("strong", null, x[1]), h("small", null, x[2])), h("b", { className: x[4] ? "bad" : "" }, x[3]))))
  ));
}

*/

function CashView({ onDiagnosis, role }) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "资金管理", title: "资金账户与预测", description: "统一查看账户余额、资金流动与近期资金缺口。", action: /*#__PURE__*/React.createElement("button", { className: "secondary" }, "导入银行流水") }), /*#__PURE__*/
  role === "出纳" && /*#__PURE__*/React.createElement("div", { className: "access-notice" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "出纳付款执行权限"), /*#__PURE__*/React.createElement("small", null, "¥20万元以下的已授权付款可直接执行；¥20万元及以上须财务负责人审批后才进入执行队列。出纳仅核验支付资料与执行付款，不确认应付账款、不审批付款。"))), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "amber", summary: "现金流整体健康，但7月18日存在短期缺口需提前安排。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("section", { className: "metrics-grid cash-kpi-grid" }, /*#__PURE__*/
  React.createElement(MetricCard, { label: "可用资金", value: "¥842.66万", trend: "+3.2%", note: "较昨日", tone: "teal" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "7日资金缺口", value: "¥42.00万", trend: "7月18日", note: "需关注", tone: "red" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "本月净流入", value: "+¥54.36万", trend: "+18.4%", note: "同比上月", tone: "green" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "现金周转天数", value: "24天", trend: "-2天", note: "较上月", tone: "blue" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "现金收入比", value: "1.28", trend: "+0.04", note: "经营现金/收入", tone: "purple" })
  ), /*#__PURE__*/
  React.createElement("div", { className: "account-grid" }, [
  ["基本户 · 招商银行", "6225 **** 7812", "¥528.64万", "正常"], ["一般户 · 工商银行", "6212 **** 3390", "¥274.02万", "正常"], ["支付宝企业账户", "yd-finance@demo.cn", "¥40.00万", "正常"]].
  map((a, i) => /*#__PURE__*/React.createElement("article", { className: "account-card", key: a[0] }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", { className: `bank-mark b${i}` }, "¥"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, a[3])), /*#__PURE__*/React.createElement("p", null, a[0]), /*#__PURE__*/React.createElement("small", null, a[1]), /*#__PURE__*/React.createElement("strong", null, a[2]), /*#__PURE__*/React.createElement("span", null, "可用余额")))), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "资金余额历史趋势"), /*#__PURE__*/React.createElement("p", null, "近6个月月末资金余额")), /*#__PURE__*/React.createElement("div", { style: { display: 'flex', gap: 8, alignItems: 'center' } }, /*#__PURE__*/React.createElement(Status, { tone: "teal" }, "单位：万元"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "趋势上升"))), /*#__PURE__*/
  React.createElement("div", { className: "cash-line-chart" }, /*#__PURE__*/
  React.createElement(EChart, { option: buildLineArea([{ label: "2月", value: 682 }, { label: "3月", value: 714 }, { label: "4月", value: 658 }, { label: "5月", value: 786 }, { label: "6月", value: 818 }, { label: "7月", value: 843 }]), style: { width: "100%", height: 200 } })
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" },
  React.createElement("div", { className: "panel-title" },
    React.createElement("div", null,
      React.createElement("h2", null, "现金流结构分析"),
      React.createElement("p", null, "经营 / 投资 / 筹资 现金流分布（堆叠柱状图）")
    ),
    React.createElement("div", { style: { display: 'flex', gap: 8, alignItems: 'center' } },
      React.createElement(Status, { tone: "teal" }, "单位：万元"),
      React.createElement(Status, { tone: "blue" }, "本月净流 +¥54.36万")
    )
  ),
  React.createElement(EChart, { option: {
    grid: { top: 55, right: 16, bottom: 50, left: 50 },
    tooltip: {
      trigger: "axis",
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(0,0,0,.04)" } },
      formatter: function(params: any[]) {
        let total = 0;
        let s = `<b>${params[0].name}</b>`;
        params.forEach((p: any) => {
          const v = p.value;
          const sign = v >= 0 ? "+" : "";
          s += `<br/><span style="display:inline-block;width:8px;height:8px;border-radius:2px;background:${p.color};margin-right:6px"></span>${p.seriesName}：<span style="font-weight:700;color:${v>=0?'#10a88a':'#ef4444'}">${sign}${v}万</span>`;
          total += v;
        });
        s += `<br/><hr style="margin:4px 0;border-color:#eee"/><b>净现金流：<span style="color:${total>=0?'#10a88a':'#ef4444'}">${total>=0?'+':''}${total}万</span></b>`;
        return s;
      }
    },
    legend: {
      bottom: 0,
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 24,
      textStyle: { fontSize: 12, color: "#64748b" },
      data: ["经营活动", "投资活动", "筹资活动"]
    },
    xAxis: {
      type: "category",
      data: ["3月","4月","5月","6月","7月"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { fontSize: 11, color: "#8e99a8" }
    },
    yAxis: {
      type: "value",
      min: -150,
      max: 400,
      splitNumber: 5,
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: "#f0f2f5", type: "dashed" as const } },
      axisLabel: {
        fontSize: 10,
        color: "#94a3b8",
        formatter: function(v: any) { return v + ""; }
      }
    },
    series: [
      {
        name: "经营活动",
        type: "bar",
        barGap: "20%",
        barCategoryGap: "35%",
        data: [286, 214, 328, 298, 342],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "#60a5fa" },
            { offset: 1, color: "#246bfd" }
          ]),
          borderRadius: [4, 4, 0, 0]
        },
        label: {
          show: true,
          position: "top",
          formatter: "{c}",
          fontSize: 11,
          fontWeight: "bold" as any,
          color: "#246bfd"
        }
      },
      {
        name: "投资活动",
        type: "bar",
        data: [-68, -92, -54, -38, -86],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "#fdba74" },
            { offset: 1, color: "#e99a20" }
          ]),
          borderRadius: [0, 0, 4, 4]
        },
        label: {
          show: true,
          position: "bottom",
          formatter: function(p: any) { return p.value + ""; },
          fontSize: 11,
          fontWeight: "bold" as any,
          color: "#e99a20"
        }
      },
      {
        name: "筹资活动",
        type: "bar",
        data: [-42, 30, -20, -15, -20],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "#c4b5fd" },
            { offset: 1, color: "#7c3aed" }
          ]),
          borderRadius: function(params: any) {
            const v = params.value;
            return v >= 0 ? [4, 4, 0, 0] : [0, 0, 4, 4];
          }
        },
        label: {
          show: true,
          position: function(params: any) {
            return params.value >= 0 ? "top" : "bottom";
          },
          formatter: function(p: any) {
            return p.value >= 0 ? "+" + p.value : p.value;
          },
          fontSize: 11,
          fontWeight: "bold" as any,
          color: "#7c3aed"
        }
      }
    ],
    animationEasing: "elasticOut" as any,
    animationDuration: 800,
    animationDelay: function(idx: number) { return idx * 100; }
  }, style: { width: "100%", height: 280 } })
  ), /*#__PURE__*/
  React.createElement("div", { className: "two-columns" }, /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "资金缺口预测（近1个月）"), /*#__PURE__*/React.createElement("p", null, "基于已确认收付款计划")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, "18日有缺口")), /*#__PURE__*/
  React.createElement("div", { className: "forecast-list" }, [["07-14", "+ ¥68.00万", "客户回款", "green"], ["07-15", "- ¥126.00万", "供应商集中付款", "red"], ["07-18", "- ¥42.00万", "预计资金缺口", "red"], ["07-22", "+ ¥184.00万", "计划回款", "green"], ["07-28", "- ¥86.00万", "月度付款", "red"], ["08-02", "+ ¥126.00万", "大客户回款", "green"], ["08-08", "- ¥52.00万", "税费缴纳", "red"]].map((x) => /*#__PURE__*/React.createElement("div", { key: x[0] }, /*#__PURE__*/React.createElement("time", null, x[0]), /*#__PURE__*/React.createElement("span", null, x[2]), /*#__PURE__*/React.createElement("strong", { className: x[3] }, x[1]))))
  ), /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "今日账户动态"), /*#__PURE__*/React.createElement("p", null, "共12笔流水")), /*#__PURE__*/React.createElement("button", { className: "text-btn" }, "全部流水 →")), /*#__PURE__*/
  React.createElement("div", { className: "transaction-list" }, [["华东优选商贸", "销售回款", "+ ¥32.00万"], ["迅达物流服务", "物流服务费", "- ¥18.64万"], ["员工费用报销", "批次 BX0713", "- ¥4.29万"], ["星禾电子商务", "销售回款", "+ ¥18.00万"]].map((x, i) => /*#__PURE__*/React.createElement("div", { key: x[0] }, /*#__PURE__*/React.createElement("i", null, i % 2 === 0 ? '收' : '付'), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, x[0]), /*#__PURE__*/React.createElement("small", null, x[1])), /*#__PURE__*/React.createElement("b", { className: x[2].startsWith('+') ? 'green' : 'red' }, x[2]))))
  )), /*#__PURE__*/
  React.createElement("article", { className: "panel biz-finance-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "业财融合与穿透分析"), /*#__PURE__*/React.createElement("p", null, "从资金视角穿透业务源头")), /*#__PURE__*/React.createElement(Status, { tone: "purple" }, "业财一体")), /*#__PURE__*/
  React.createElement("div", { className: "biz-finance-grid" }, /*#__PURE__*/
  React.createElement("div", { className: "biz-finance-card" }, /*#__PURE__*/React.createElement("i", { className: "bf-icon blue" }, "收"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "回款穿透"), /*#__PURE__*/React.createElement("p", null, "本月回款 ¥286.00万 → 关联销售订单 42笔 → 客户 18家"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "匹配率 96%"))), /*#__PURE__*/
  React.createElement("div", { className: "biz-finance-card" }, /*#__PURE__*/React.createElement("i", { className: "bf-icon red" }, "付"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "付款穿透"), /*#__PURE__*/React.createElement("p", null, "本月付款 ¥374.20万 → 关联采购合同 28份 → 供应商 15家"), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "待匹配 2笔"))), /*#__PURE__*/
  React.createElement("div", { className: "biz-finance-card" }, /*#__PURE__*/React.createElement("i", { className: "bf-icon teal" }, "费"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "费用穿透"), /*#__PURE__*/React.createElement("p", null, "本月费用 ¥246.00万 → 关联预算项 56个 → 部门 5个"), /*#__PURE__*/React.createElement(Status, { tone: "red" }, "超预算 3项"))), /*#__PURE__*/
  React.createElement("div", { className: "biz-finance-card" }, /*#__PURE__*/React.createElement("i", { className: "bf-icon purple" }, "利"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "利润穿透"), /*#__PURE__*/React.createElement("p", null, "本月净利 ¥214.60万 → 收入结构 6类 → 成本中心 12个"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "同比+12.4%")))
  )
  ));
}

function ReceivableView({ onCollect, role, onDiagnosis }) {
  const [tab, setTab] = useState("全部应收");
  const allReceivables = [
  { customer: "华东优选商贸", amount: "¥68.00万", days: 32, owner: "李晓雯", due: "2026-06-11", level: "高风险", overdue: true },
  { customer: "星禾电子商务", amount: "¥41.68万", days: 18, owner: "王思雨", due: "2026-06-25", level: "高风险", overdue: true },
  { customer: "嘉品生活馆", amount: "¥23.85万", days: 9, owner: "陈  洁", due: "2026-07-04", level: "关注", overdue: true },
  { customer: "云栖供应链", amount: "¥18.62万", days: 5, owner: "周文昊", due: "2026-07-08", level: "关注", overdue: true },
  { customer: "优客零售", amount: "¥9.24万", days: 2, owner: "李晓雯", due: "2026-07-11", level: "一般", overdue: false },
  { customer: "锦绣贸易", amount: "¥32.86万", days: 0, owner: "王思雨", due: "2026-07-16", level: "一般", overdue: false },
  { customer: "德昌实业", amount: "¥45.60万", days: 0, owner: "周文昊", due: "2026-07-17", level: "一般", overdue: false }];

  const filtered = tab === "全部应收" ? allReceivables : tab === "逾期应收" ? allReceivables.filter((r) => r.overdue) : allReceivables.filter((r) => {
    const d = new Date(r.due);const now = new Date("2026-07-14");const diff = (d.getTime() - now.getTime()) / 86400000;return diff >= 0 && diff <= 7;
  });
  const ownerKpis = [
  { owner: "李晓雯", total: "¥77.24万", count: 2, recovered: "¥42.00万", rate: "54.4%" },
  { owner: "王思雨", total: "¥74.54万", count: 2, recovered: "¥28.60万", rate: "38.4%" },
  { owner: "周文昊", total: "¥64.22万", count: 2, recovered: "¥38.00万", rate: "59.2%" },
  { owner: "陈  洁", total: "¥23.85万", count: 1, recovered: "¥12.00万", rate: "50.3%" }];

  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "应收管理", title: "客户应收与催收", description: "关注回款进度、账龄结构与逾期催收闭环。", action: /*#__PURE__*/React.createElement("button", { className: "primary" }, "新建应收记录") }), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "amber", summary: "逾期占比较高，2位客户超15天，回款压力集中在王思雨名下。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("div", { className: "summary-strip" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "应收总额"), /*#__PURE__*/React.createElement("strong", null, "¥384.26万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "逾期金额"), /*#__PURE__*/React.createElement("strong", { className: "red" }, "¥161.43万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "本月已回款"), /*#__PURE__*/React.createElement("strong", null, "¥286.00万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "应收周转天数"), /*#__PURE__*/React.createElement("strong", null, "52天"))), /*#__PURE__*/
  React.createElement("div", { className: "two-columns receivable-layout" }, /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "应收账龄分布"), /*#__PURE__*/React.createElement("p", null, "按账龄区间统计金额占比")), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "逾期占比 58%"), /*#__PURE__*/
  React.createElement(EChart, { option: {
    grid: { top: 20, right: 80, bottom: 30, left: 10 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(0,0,0,.04)" } },
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      formatter: function(params: any) {
        const p = params[0];
        const pct = [42, 26, 19, 13][p.dataIndex];
        return `<b>${p.name}</b><br/>金额：<b>${p.value}万</b><br/>占比：<b>${pct}%</b>`;
      }
    },
    xAxis: {
      type: "value",
      max: 180,
      show: false
    },
    yAxis: {
      type: "category",
      data: ["未到期", "1-30天", "31-60天", "60天以上"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        fontSize: 12,
        color: "#334155",
        fontWeight: 500 as any,
        margin: 8
      }
    },
    series: [{
      type: "bar",
      barWidth: 28,
      data: [
        { value: 161.38, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#60a5fa" }, { offset: 1, color: "#246bfd" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 99.90, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#93c5fd" }, { offset: 1, color: "#3b82f6" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 73.00, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#fdba74" }, { offset: 1, color: "#e99a20" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 49.98, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#fca5a5" }, { offset: 1, color: "#ef4444" }]), borderRadius: [0, 6, 6, 0] } }
      ],
      label: {
        show: true,
        position: "right",
        formatter: function(params: any) {
          const idx = params.dataIndex;
          const vals = [["¥161.38万","42%"],["¥99.90万","26%"],["¥73.00万","19%"],["¥49.98万","13%"]];
          return `{amount|${vals[idx][0]}}\n{pct|${vals[idx][1]}}`;
        },
        rich: {
          amount: { fontSize: 13, fontWeight: "bold" as any, color: "#1e293b", lineHeight: 20 },
          pct: { fontSize: 11, color: "#94a3b8", lineHeight: 16 }
        }
      }
    }],
    animationEasing: "elasticOut" as any,
    animationDuration: 800,
    animationDelay: function(idx: number) { return idx * 120; }
  }, style: { width: "100%", height: 220 } })
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "应收周转趋势"), /*#__PURE__*/React.createElement("p", null, "近6个月应收周转天数")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "行业均值 48天")), /*#__PURE__*/
  React.createElement(EChart, { option: {
    grid: { top: 20, right: 20, bottom: 35, left: 10, containLabel: true },
    tooltip: {
      trigger: "axis",
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      formatter: function(params: any) { const p = params[0]; return `<b>${p.name}</b><br/>周转天数：<b>${p.value}天</b>`; }
    },
    xAxis: {
      type: "category",
      data: ["2月", "3月", "4月", "5月", "6月", "7月"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { fontSize: 12, color: "#64748b" }
    },
    yAxis: {
      type: "value",
      min: 40,
      max: 64,
      splitLine: { lineStyle: { color: "#f1f5f9", type: "dashed" as any } },
      axisLabel: { fontSize: 11, color: "#94a3b8", formatter: "{value}天" }
    },
    series: [{
      type: "bar",
      barWidth: "45%",
      data: [58, 56, 55, 54, 53, 52],
      itemStyle: {
        borderRadius: [6, 6, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: "#3b82f6" },
          { offset: 1, color: "#93c5fd" }
        ])
      },
      label: {
        show: true,
        position: "top",
        formatter: "{c}天",
        fontSize: 13,
        fontWeight: "bold" as any,
        color: "#1e293b"
      },
      markLine: {
        silent: true,
        symbol: "none",
        lineStyle: { color: "#f59e0b", type: "dashed" as any, width: 1.5 },
        label: { formatter: "行业均值 48天", fontSize: 11, color: "#f59e0b" as any },
        data: [{ yAxis: 48 }]
      }
    }],
    animationEasing: "elasticOut" as any,
    animationDuration: 800,
    animationDelay: function(idx: number) { return idx * 100; }
  }, style: { width: "100%", height: 240 } })
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel table-panel" }, /*#__PURE__*/React.createElement("div", { className: "table-tools" }, /*#__PURE__*/React.createElement("div", { className: "tabs" }, ["全部应收", "逾期应收", "本周到期"].map((t) => /*#__PURE__*/React.createElement("button", { key: t, className: tab === t ? 'active' : '', onClick: () => setTab(t) }, t))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", { placeholder: "搜索客户名称" }), /*#__PURE__*/React.createElement("button", { className: "secondary small" }, "筛选"))), /*#__PURE__*/
  React.createElement("div", { className: "data-table" }, /*#__PURE__*/React.createElement("div", { className: "tr th" }, /*#__PURE__*/React.createElement("span", null, "客户名称"), /*#__PURE__*/React.createElement("span", null, "应收金额（万元）"), /*#__PURE__*/React.createElement("span", null, "逾期天数"), /*#__PURE__*/React.createElement("span", null, "负责人"), /*#__PURE__*/React.createElement("span", null, "到期日期"), /*#__PURE__*/React.createElement("span", null, "风险"), /*#__PURE__*/React.createElement("span", null, "操作")),
  filtered.map((r, i) => /*#__PURE__*/React.createElement("div", { className: "tr", key: r.customer }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", { className: "avatar mini" }, r.customer[0]), /*#__PURE__*/React.createElement("b", null, r.customer)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, r.amount)), /*#__PURE__*/React.createElement("span", { className: r.days > 15 ? 'red' : '' }, r.days, "天"), /*#__PURE__*/React.createElement("span", null, r.owner), /*#__PURE__*/React.createElement("span", null, r.due), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Status, { tone: r.level === '高风险' ? 'red' : r.level === '关注' ? 'amber' : 'gray' }, r.level)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("button", { className: "link", onClick: () => onCollect(r.customer) }, "记录催收")))),
  !filtered.length && /*#__PURE__*/React.createElement("div", { className: "empty" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("h3", null, "当前分类无应收记录"))
  )
  ),
  role !== "财务专员" && /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "回款负责人KPI"), /*#__PURE__*/React.createElement("p", null, "按催收负责人统计回款绩效")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "4位负责人")), /*#__PURE__*/
  React.createElement("div", { className: "owner-kpi-grid" },
  ownerKpis.map((o, i) => /*#__PURE__*/React.createElement("div", { className: "owner-kpi-card", key: i }, /*#__PURE__*/React.createElement("div", { className: "owner-kpi-head" }, /*#__PURE__*/React.createElement("i", { className: "avatar mini" }, o.owner[0]), /*#__PURE__*/React.createElement("strong", null, o.owner)), /*#__PURE__*/React.createElement("div", { className: "owner-kpi-stats" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "负责应收"), /*#__PURE__*/React.createElement("strong", null, o.total)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "笔数"), /*#__PURE__*/React.createElement("strong", null, o.count, "笔")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "已回款"), /*#__PURE__*/React.createElement("strong", null, o.recovered))), /*#__PURE__*/React.createElement("div", { className: "owner-kpi-rate" }, /*#__PURE__*/React.createElement("div", { className: "progress" }, /*#__PURE__*/React.createElement("i", { style: { width: o.rate }, className: Number(o.rate.replace('%', '')) < 50 ? 'warn' : '' })), /*#__PURE__*/React.createElement("span", null, "回款达成率 ", /*#__PURE__*/React.createElement("b", { className: Number(o.rate.replace('%', '')) < 50 ? 'red' : '' }, o.rate)))))
  )
  )
  );
}

function PayableView({ onDetail, onDiagnosis }) {
  const [tab, setTab] = useState("待处理");
  const allPayments = payments;

  const filtered = tab === "待处理" ? allPayments.filter((p) => p.stage === "待处理") : tab === "已完成" ? allPayments.filter((p) => p.stage === "已完成") : allPayments;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "应付与付款", title: "付款申请与审批", description: "在付款前完成合同、发票、预算和重复付款检查。", action: /*#__PURE__*/React.createElement("button", { className: "primary" }, "＋ 新建付款申请") }), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "green", summary: "偿付能力整体充足，速动比率与流动比率均达标，支付能力充足。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("section", { className: "metrics-grid payable-kpi-grid" }, /*#__PURE__*/
  React.createElement(MetricCard, { label: "应付总额", value: "¥584.23万", trend: "+4.8%", note: "较上月", tone: "blue" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "30天到期", value: "¥276.08万", trend: "8笔", note: "待安排", tone: "amber" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "逾期金额", value: "¥82.64万", trend: "2笔", note: "需处理", tone: "red" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "应付周转天数", value: "38天", trend: "-3天", note: "较上月", tone: "teal" })
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel solvency-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "偿付能力分析"), /*#__PURE__*/React.createElement("p", null, "评估短期偿债与整体负债结构")), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "整体健康")), /*#__PURE__*/
  React.createElement("div", { className: "solvency-grid" }, /*#__PURE__*/
  React.createElement("div", { className: "solvency-item" }, /*#__PURE__*/React.createElement("div", { className: "solvency-ring green", style: { "--solv": '85%' } }, /*#__PURE__*/React.createElement("span", null, "1.28")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "速动比率"), /*#__PURE__*/React.createElement("p", null, "合理区间 ≥1.0"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "达标"))), /*#__PURE__*/
  React.createElement("div", { className: "solvency-item" }, /*#__PURE__*/React.createElement("div", { className: "solvency-ring green", style: { "--solv": '78%' } }, /*#__PURE__*/React.createElement("span", null, "1.82")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "流动比率"), /*#__PURE__*/React.createElement("p", null, "合理区间 ≥1.5"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "达标"))), /*#__PURE__*/
  React.createElement("div", { className: "solvency-item" }, /*#__PURE__*/React.createElement("div", { className: "solvency-ring amber", style: { "--solv": '62%' } }, /*#__PURE__*/React.createElement("span", null, "52.3%")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "资产负债率"), /*#__PURE__*/React.createElement("p", null, "行业参考 ≤60%"), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "偏高"))), /*#__PURE__*/
  React.createElement("div", { className: "solvency-item" }, /*#__PURE__*/React.createElement("div", { className: "solvency-ring green", style: { "--solv": '90%' } }, /*#__PURE__*/React.createElement("span", null, "108%")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "到期应付覆盖率"), /*#__PURE__*/React.createElement("p", null, "可用资金/到期应付"), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "充足")))
  )
  ), /*#__PURE__*/
  React.createElement("div", { className: "two-columns payable-layout" }, /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "供应商应付明细"), /*#__PURE__*/React.createElement("p", null, "按供应商排名前5")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "合计 ¥426.00万")), /*#__PURE__*/
  React.createElement("div", { className: "vendor-payable-list" },
  [["迅达物流服务", "¥128.64万", "物流服务费", "32天"], ["华南包装材料", "¥89.62万", "包装耗材", "18天"], ["恒创信息技术", "¥72.60万", "系统服务费", "45天"], ["新程广告传媒", "¥69.80万", "市场推广费", "28天"], ["优供原材料", "¥65.38万", "原材料采购", "12天"]].map((v, i) => /*#__PURE__*/React.createElement("div", { key: i, className: "vendor-payable-row" }, /*#__PURE__*/React.createElement("span", { className: "rank" }, i + 1), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, v[0]), /*#__PURE__*/React.createElement("small", null, v[2])), /*#__PURE__*/React.createElement("strong", null, v[1]), /*#__PURE__*/React.createElement("span", { className: "muted" }, "周转 ", v[3])))
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "应付账龄分布"), /*#__PURE__*/React.createElement("p", null, "按账龄区间统计（单位：万元）")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "应付 ¥584.23万")), /*#__PURE__*/
  React.createElement(EChart, { option: {
    grid: { top: 20, right: 80, bottom: 30, left: 10 },
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow", shadowStyle: { color: "rgba(0,0,0,.04)" } },
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      formatter: function(params: any) {
        const p = params[0];
        const pct = [55, 22, 14, 9][p.dataIndex];
        return `<b>${p.name}</b><br/>金额：<b>${p.value}万</b><br/>占比：<b>${pct}%</b>`;
      }
    },
    xAxis: {
      type: "value",
      max: 360,
      show: false
    },
    yAxis: {
      type: "category",
      data: ["未到期", "1-30天", "31-60天", "60天以上"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        fontSize: 12,
        color: "#334155",
        fontWeight: 500 as any,
        margin: 8
      }
    },
    series: [{
      type: "bar",
      barWidth: 28,
      data: [
        { value: 321.33, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#60a5fa" }, { offset: 1, color: "#246bfd" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 128.53, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#93c5fd" }, { offset: 1, color: "#3b82f6" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 81.79, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#fdba74" }, { offset: 1, color: "#e99a20" }]), borderRadius: [0, 6, 6, 0] } },
        { value: 52.58, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: "#fca5a5" }, { offset: 1, color: "#ef4444" }]), borderRadius: [0, 6, 6, 0] } }
      ],
      label: {
        show: true,
        position: "right",
        formatter: function(params: any) {
          const idx = params.dataIndex;
          const vals = [["¥321.33万","55%"],["¥128.53万","22%"],["¥81.79万","14%"],["¥52.58万","9%"]];
          return `{amount|${vals[idx][0]}}\n{pct|${vals[idx][1]}}`;
        },
        rich: {
          amount: { fontSize: 13, fontWeight: "bold" as any, color: "#1e293b", lineHeight: 20 },
          pct: { fontSize: 11, color: "#94a3b8", lineHeight: 16 }
        }
      }
    }],
    animationEasing: "elasticOut" as any,
    animationDuration: 800,
    animationDelay: function(idx: number) { return idx * 120; }
  }, style: { width: "100%", height: 220 } })
  )
  ), /*#__PURE__*/
  React.createElement("div", { className: "workflow" }, /*#__PURE__*/React.createElement("div", { className: "done" }, /*#__PURE__*/React.createElement("i", null, "1"), /*#__PURE__*/React.createElement("span", null, "提交申请", /*#__PURE__*/React.createElement("small", null, "业务申请人"))), /*#__PURE__*/React.createElement("b", null), /*#__PURE__*/React.createElement("div", { className: "done" }, /*#__PURE__*/React.createElement("i", null, "2"), /*#__PURE__*/React.createElement("span", null, "财务审核", /*#__PURE__*/React.createElement("small", null, "资料与合规检查"))), /*#__PURE__*/React.createElement("b", null), /*#__PURE__*/React.createElement("div", { className: "current" }, /*#__PURE__*/React.createElement("i", null, "3"), /*#__PURE__*/React.createElement("span", null, "负责人审批", /*#__PURE__*/React.createElement("small", null, "资金安排与决策"))), /*#__PURE__*/React.createElement("b", null), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", null, "4"), /*#__PURE__*/React.createElement("span", null, "出纳付款", /*#__PURE__*/React.createElement("small", null, "付款及回单"))), /*#__PURE__*/React.createElement("b", null), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", null, "5"), /*#__PURE__*/React.createElement("span", null, "完成归档", /*#__PURE__*/React.createElement("small", null, "记账与资料归档")))), /*#__PURE__*/
  React.createElement("article", { className: "panel table-panel" }, /*#__PURE__*/React.createElement("div", { className: "table-tools" }, /*#__PURE__*/React.createElement("div", { className: "tabs" }, ["待处理", "全部申请", "已完成"].map((t) => /*#__PURE__*/React.createElement("button", { key: t, className: tab === t ? 'active' : '', onClick: () => setTab(t) }, t, t === "待处理" && /*#__PURE__*/React.createElement("i", { className: "tab-count" }, allPayments.filter((p) => p.stage === "待处理").length)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", { placeholder: "搜索单号或供应商" }))), /*#__PURE__*/
  React.createElement("div", { className: "data-table payment-table" }, /*#__PURE__*/React.createElement("div", { className: "tr th" }, /*#__PURE__*/React.createElement("span", null, "申请单号"), /*#__PURE__*/React.createElement("span", null, "供应商 / 用途"), /*#__PURE__*/React.createElement("span", null, "付款金额（万元）"), /*#__PURE__*/React.createElement("span", null, "申请人"), /*#__PURE__*/React.createElement("span", null, "风险提示"), /*#__PURE__*/React.createElement("span", null, "当前状态"), /*#__PURE__*/React.createElement("span", null, "操作")),
  filtered.map((p) => /*#__PURE__*/React.createElement("div", { className: "tr", key: p.id }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, p.id)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, p.vendor), /*#__PURE__*/React.createElement("small", null, p.category)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, p.amount)), /*#__PURE__*/React.createElement("span", null, p.applicant), /*#__PURE__*/React.createElement("span", null, p.flag ? /*#__PURE__*/React.createElement(Status, { tone: p.flag.includes('超') || p.flag.includes('缺') ? 'amber' : 'red' }, p.flag) : /*#__PURE__*/React.createElement("span", { className: "muted" }, "无")), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Status, { tone: p.status === '已完成' ? 'green' : 'blue' }, p.status)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("button", { className: "link", onClick: () => onDetail(p.id) }, p.status === '已完成' ? '查看记录' : '查看处理')))),
  !filtered.length && /*#__PURE__*/React.createElement("div", { className: "empty" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("h3", null, "当前分类无付款记录"))
  )
  ));
}

function InventoryView({ role, onDiagnosis }) {
  const [selected, setSelected] = useState("全部存货");
  const inventoryItems = [
  { name: "原材料-A类钢材", category: "原材料", amount: "¥186.00万", days: 28, turnover: "28天", status: "在库", qty: "320吨", warn: "" },
  { name: "半成品-包装组件", category: "半成品", amount: "¥68.00万", days: 42, turnover: "42天", status: "在库", qty: "1,200套", warn: "周转偏慢" },
  { name: "产成品-标准件A", category: "产成品", amount: "¥124.00万", days: 18, turnover: "18天", status: "在库", qty: "8,600件", warn: "" },
  { name: "原材料-B类塑料", category: "原材料", amount: "¥42.00万", days: 8, turnover: "8天", status: "验收中", qty: "85吨", warn: "" },
  { name: "产成品-定制件B", category: "产成品", amount: "¥86.00万", days: 35, turnover: "35天", status: "生产中", qty: "2,400件", warn: "周转偏慢" },
  { name: "半成品-电子模块", category: "半成品", amount: "¥53.00万", days: 15, turnover: "15天", status: "在库", qty: "680套", warn: "" },
  { name: "原材料-C类辅料", category: "原材料", amount: "¥18.60万", days: 62, turnover: "62天", status: "在库", qty: "4,200kg", warn: "积压预警" },
  { name: "产成品-高端系列", category: "产成品", amount: "¥158.00万", days: 22, turnover: "22天", status: "在库", qty: "1,800件", warn: "" }];

  const categories = ["全部存货", "原材料", "半成品", "产成品"];
  const filtered = selected === "全部存货" ? inventoryItems : inventoryItems.filter((r) => r.category === selected);
  const totalAmount = inventoryItems.reduce((s, r) => s + Number(r.amount.replace(/[¥,万]/g, '')) * 10000, 0);
  const inStock = inventoryItems.filter((r) => r.status === "在库").length;
  const inspecting = inventoryItems.filter((r) => r.status === "验收中").length;
  const producing = inventoryItems.filter((r) => r.status === "生产中").length;
  const warnCount = inventoryItems.filter((r) => r.warn).length;
  const aiWarnings = [
  { level: "高", item: "原材料-C类辅料", desc: "存货积压62天，建议尽快消化或处置", action: "建议促销清理" },
  { level: "中", item: "半成品-包装组件", desc: "周转天数42天，超过行业均值30天", action: "建议调整采购批次" },
  { level: "中", item: "产成品-定制件B", desc: "周转天数35天，周转偏慢", action: "建议优化排产计划" }];

  const statusData = [
  { label: "在库", count: inStock, color: "#246bfd", pct: Math.round(inStock / inventoryItems.length * 100) },
  { label: "验收中", count: inspecting, color: "#e99a20", pct: Math.round(inspecting / inventoryItems.length * 100) },
  { label: "生产中", count: producing, color: "#7656d6", pct: Math.round(producing / inventoryItems.length * 100) }];

  const ringPct = statusData.map((s) => s.pct);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "库存管理", title: role === "财务专员" ? "存货查询" : "存货监控与分析", description: role === "财务专员" ? "查询存货情况、库存状态与周转信息。" : "监控存货规模、周转效率与库存状态分布，AI智能预警异常。", action: role === "财务专员" ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", { className: "diag-btn", onClick: onDiagnosis }, "AI诊断"), /*#__PURE__*/React.createElement("button", { className: "secondary" }, "导出明细")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", { className: "diag-btn", onClick: onDiagnosis }, "AI诊断"), /*#__PURE__*/React.createElement("button", { className: "secondary" }, "库存盘点"), /*#__PURE__*/React.createElement("button", { className: "primary" }, "入库登记")) }), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "amber", summary: "整体周转尚可，但C类辅料严重积压62天，存在减值风险。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("section", { className: "metrics-grid inventory-kpi-grid" }, /*#__PURE__*/
  React.createElement(MetricCard, { label: "存货总额", value: `¥${(totalAmount / 10000).toFixed(1)}万`, trend: "+5.6%", note: "较上月", tone: "blue" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "存货周转天数", value: "28天", trend: "+3天", note: "较上月", tone: "amber" }), /*#__PURE__*/
  React.createElement(MetricCard, { label: "AI分析预警", value: `${warnCount}项`, trend: "需关注", note: "积压/周转", tone: "red" })
  ), /*#__PURE__*/
  React.createElement("div", { className: "two-columns inventory-layout" }, /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "存货库存状态分布"), /*#__PURE__*/React.createElement("p", null, "在库 / 验收中 / 生产中")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "共", inventoryItems.length, "项")), /*#__PURE__*/
  React.createElement("div", { className: "inventory-ring-wrap" }, /*#__PURE__*/
  React.createElement(EChart, { option: buildDonut([String(inventoryItems.length), "存货项"], statusData.map((s) => ({ name: s.label, value: s.pct, color: s.color }))), style: { width: 160, height: 160 } }), /*#__PURE__*/
  React.createElement("div", { className: "inventory-ring-legend" },
  statusData.map((s, i) => /*#__PURE__*/React.createElement("div", { key: i, className: "inv-legend-item" }, /*#__PURE__*/React.createElement("span", { className: "inv-dot", style: { background: s.color } }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, s.count, "项"), /*#__PURE__*/React.createElement("small", null, s.label, " · ", s.pct, "%"))))
  )
  )
  ),
  role !== "财务专员" && /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "AI智能预警"), /*#__PURE__*/React.createElement("p", null, "基于周转天数与库存趋势分析")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, warnCount, "项预警")), /*#__PURE__*/
  React.createElement("div", { className: "ai-warn-list" },
  aiWarnings.map((w, i) => /*#__PURE__*/React.createElement("div", { className: "ai-warn-row", key: i }, /*#__PURE__*/React.createElement("i", { className: w.level === '高' ? 'red' : 'amber' }, "AI"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", { className: "ai-warn-head" }, /*#__PURE__*/React.createElement(Status, { tone: w.level === '高' ? 'red' : 'amber' }, w.level, "风险"), /*#__PURE__*/React.createElement("strong", null, w.item)), /*#__PURE__*/React.createElement("p", null, w.desc), /*#__PURE__*/React.createElement("span", { className: "ai-warn-action" }, "→ ", w.action))))
  )
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel table-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "table-tools" }, /*#__PURE__*/React.createElement("div", { className: "tabs" }, categories.map((c) => /*#__PURE__*/React.createElement("button", { key: c, className: selected === c ? 'active' : '', onClick: () => setSelected(c) }, c))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("input", { placeholder: "搜索存货名称" }), /*#__PURE__*/React.createElement("button", { className: "secondary small" }, "筛选"))), /*#__PURE__*/
  React.createElement("div", { className: "data-table" }, /*#__PURE__*/React.createElement("div", { className: "tr th" }, /*#__PURE__*/React.createElement("span", null, "存货名称"), /*#__PURE__*/React.createElement("span", null, "分类"), /*#__PURE__*/React.createElement("span", null, "存货金额（万元）"), /*#__PURE__*/React.createElement("span", null, "数量"), /*#__PURE__*/React.createElement("span", null, "周转天数"), /*#__PURE__*/React.createElement("span", null, "库存状态"), /*#__PURE__*/React.createElement("span", null, "预警")),
  filtered.map((r, i) => /*#__PURE__*/React.createElement("div", { className: "tr", key: i }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, r.name)), /*#__PURE__*/React.createElement("span", null, r.category), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, r.amount)), /*#__PURE__*/React.createElement("span", null, r.qty), /*#__PURE__*/React.createElement("span", { className: r.days > 30 ? 'red' : '' }, r.turnover), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Status, { tone: r.status === '在库' ? 'green' : r.status === '验收中' ? 'amber' : 'purple' }, r.status)), /*#__PURE__*/React.createElement("span", null, r.warn ? /*#__PURE__*/React.createElement(Status, { tone: r.warn.includes('积压') ? 'red' : 'amber' }, r.warn) : /*#__PURE__*/React.createElement("span", { className: "muted" }, "正常")))),
  !filtered.length && /*#__PURE__*/React.createElement("div", { className: "empty" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("h3", null, "当前分类无存货记录"))
  ))
  );
}

function ProductionSalesView({ role, onDiagnosis }) {
  const h = React.createElement;
  const isLead = role === "财务负责人";
  const allTabs = [
    ["overview", "产销经营总览"], ["channel", "渠道销售分析"],
    ["self", "自播ROI分析"], ["creator", "达播ROI分析"],
    ["sku", "SKU经营分析"], ["supply", "供应链采购分析"],
    ["inventory", "库存健康分析"]
  ];
  const tabs = isLead ? allTabs : allTabs.filter((t) => ["overview", "channel", "inventory"].includes(t[0]));
  const [tab, setTab] = useState("overview");
  const [inventoryCategory, setInventoryCategory] = useState("全部存货");
  const [inventorySearch, setInventorySearch] = useState("");
  const labels = Object.fromEntries(allTabs);
  const kpis = {
    overview: [["本月销售额", "¥1,286.4万", "+12.8% 同比", "good"], ["综合毛利率", "42.6%", "+2.1pct 同比", "good"], ["产销匹配率", "96.4%", "目标 ≥ 95%", "good"], ["库存销售比", "1.18", "健康区间 0.8–1.3", "good"], ["经营贡献利润", "¥214.7万", "+12.4% 环比", "good"], ["整体投放ROI", "4.62", "+0.38 环比", "good"]],
    channel: [["全渠道销售额", "¥1,286.4万", "+12.8% 同比", "good"], ["线上占比", "71.3%", "+5.4pct", "good"], ["渠道毛利率", "42.6%", "直播渠道承压", ""], ["退货率", "6.8%", "+0.9pct", ""], ["整体复购率", "38.4%", "+3.2pct", "good"], ["综合获客成本", "¥53", "-6.8% 环比", "good"]],
    self: [["自播GMV", "¥486.2万", "+18.6% 环比", "good"], ["投流费用", "¥82.6万", "占GMV 17.0%", ""], ["自播ROI", "5.89", "目标 5.50", "good"], ["贡献毛利", "¥104.8万", "毛利率 21.6%", "good"], ["直播转化率", "3.8%", "+0.3pct", "good"], ["场均观看", "2.4万人", "+8.0% 环比", "good"]],
    creator: [["达播GMV", "¥358.6万", "+9.2% 环比", "good"], ["达人佣金", "¥71.4万", "佣金率 19.9%", ""], ["达播ROI", "3.72", "目标 4.00", ""], ["净贡献", "¥48.2万", "2场次亏损", ""], ["合作达人", "42位", "+6位 本月", "good"], ["达播退货率", "11.2%", "+1.4pct", ""]],
    sku: [["在售SKU", "128", "核心SKU 24个", ""], ["单SKU均销", "¥10.1万", "+8.6% 环比", "good"], ["盈利SKU占比", "82.0%", "105个SKU盈利", "good"], ["低效SKU", "11", "需清退/调价", ""], ["Top20销售贡献", "68.4%", "集中度合理", "good"], ["SKU库存资金", "¥735.6万", "低效占用8.8%", ""]],
    supply: [["采购金额", "¥642.8万", "+6.4% 环比", ""], ["采购降本率", "4.8%", "节约 ¥32.4万", "good"], ["准时交付率", "94.2%", "目标 ≥ 96%", ""], ["来料合格率", "98.6%", "+0.4pct", "good"], ["采购账期", "38天", "+3天 环比", "good"], ["供应商集中度", "46.2%", "Top3采购占比", ""]],
    inventory: [["库存金额", "¥735.6万", "+5.6% 环比", ""], ["库存周转天数", "28天", "+3天 环比", ""], ["滞销库存", "¥64.8万", "占比 8.8%", ""], ["缺货风险SKU", "6", "预计影响 ¥38万", ""]]
  };
  const overviewRows = [
    ["美妆精华系列", "¥326.8万", "¥312.0万", "104.7%", "46.2%", "24天", "正常"],
    ["轻食代餐系列", "¥258.4万", "¥276.0万", "93.6%", "39.8%", "31天", "关注"],
    ["家清组合装", "¥218.6万", "¥205.0万", "106.6%", "43.5%", "18天", "正常"],
    ["夏季个护系列", "¥186.2万", "¥224.0万", "83.1%", "37.1%", "42天", "预警"]
  ];
  const inventoryItems = [
    { name: "原材料-A类钢材", category: "原材料", amount: "¥186.00万", days: 28, turnover: "28天", status: "在库", qty: "320吨", warn: "" },
    { name: "半成品-包装组件", category: "半成品", amount: "¥68.00万", days: 42, turnover: "42天", status: "在库", qty: "1,200套", warn: "周转偏慢" },
    { name: "产成品-标准件A", category: "产成品", amount: "¥124.00万", days: 18, turnover: "18天", status: "在库", qty: "8,600件", warn: "" },
    { name: "原材料-B类塑料", category: "原材料", amount: "¥42.00万", days: 8, turnover: "8天", status: "验收中", qty: "85吨", warn: "" },
    { name: "产成品-定制件B", category: "产成品", amount: "¥86.00万", days: 35, turnover: "35天", status: "生产中", qty: "2,400件", warn: "周转偏慢" },
    { name: "半成品-电子模块", category: "半成品", amount: "¥53.00万", days: 15, turnover: "15天", status: "在库", qty: "680套", warn: "" },
    { name: "原材料-C类辅料", category: "原材料", amount: "¥18.60万", days: 62, turnover: "62天", status: "在库", qty: "4,200kg", warn: "积压预警" },
    { name: "产成品-高端系列", category: "产成品", amount: "¥158.00万", days: 22, turnover: "22天", status: "在库", qty: "1,800件", warn: "" }
  ];
  const inventoryCategories = ["全部存货", "原材料", "半成品", "产成品"];
  const filteredInventory = inventoryItems.filter((r) =>
    (inventoryCategory === "全部存货" || r.category === inventoryCategory) &&
    (!inventorySearch.trim() || r.name.includes(inventorySearch.trim()))
  );
  const inventoryStatusData = [
    { label: "在库", count: inventoryItems.filter((r) => r.status === "在库").length, color: "#246bfd" },
    { label: "验收中", count: inventoryItems.filter((r) => r.status === "验收中").length, color: "#e99a20" },
    { label: "生产中", count: inventoryItems.filter((r) => r.status === "生产中").length, color: "#7656d6" }
  ].map((s) => ({ ...s, pct: Math.round(s.count / inventoryItems.length * 100) }));
  const detailRows = {
    channel: [["天猫旗舰店", "¥328.6万", "25.5%", "48.2%", "3.1%", "¥62", "+14.8%"], ["抖音自播", "¥486.2万", "37.8%", "35.6%", "7.2%", "¥49", "+18.6%"], ["抖音达播", "¥358.6万", "27.9%", "31.4%", "12.8%", "¥44", "+9.2%"], ["线下经销", "¥113.0万", "8.8%", "41.7%", "1.2%", "¥85", "-3.4%"]],
    self: [["7月品牌日专场", "¥126.8万", "¥18.6万", "6.82", "24.6%", "5.8%", "盈利"], ["新品精华首发", "¥98.4万", "¥19.8万", "4.97", "18.2%", "8.9%", "关注"], ["会员复购专场", "¥86.2万", "¥11.4万", "7.56", "28.1%", "3.6%", "盈利"], ["日常矩阵直播", "¥174.8万", "¥32.8万", "5.33", "17.5%", "7.8%", "盈利"]],
    creator: [["达人A·头部美妆", "¥118.6万", "¥29.7万", "3.24", "28.0%", "16.2%", "关注"], ["达人B·成分测评", "¥92.4万", "¥16.6万", "4.18", "19.2%", "8.1%", "盈利"], ["达人C·生活方式", "¥76.8万", "¥13.1万", "4.62", "17.5%", "6.4%", "盈利"], ["达人D·垂类新秀", "¥70.8万", "¥12.0万", "2.94", "12.6%", "18.8%", "亏损"]],
    sku: [["SKU-001 焕亮精华30ml", "¥168.6万", "48.2%", "¥42.8", "6.89", "19天", "核心"], ["SKU-014 轻食代餐7袋", "¥126.4万", "39.1%", "¥18.6", "4.26", "26天", "成长"], ["SKU-028 家清组合3件套", "¥98.2万", "44.8%", "¥31.2", "5.14", "22天", "稳定"], ["SKU-076 夏季身体乳", "¥28.6万", "21.4%", "¥6.8", "1.82", "63天", "低效"]],
    supply: [["华东包装科技", "¥186.4万", "-5.2%", "96.8%", "99.2%", "32天", "A"], ["清源原料有限公司", "¥158.6万", "-3.8%", "91.4%", "98.8%", "45天", "B"], ["卓越日化制造", "¥142.8万", "-6.1%", "97.2%", "97.9%", "28天", "A"], ["新远物流包材", "¥68.4万", "+1.6%", "86.5%", "96.2%", "52天", "预警"]],
    inventory: [["焕亮精华30ml", "¥124.0万", "8,600件", "19天", "1.24", "18天", "正常"], ["轻食代餐7袋", "¥86.0万", "2,400件", "35天", "0.82", "12天", "关注"], ["夏季身体乳", "¥42.6万", "4,800件", "63天", "0.46", "—", "滞销"], ["家清组合3件套", "¥68.2万", "1,120件", "12天", "2.18", "7天", "缺货风险"]]
  };
  const headers = {
    channel: ["渠道", "销售额", "销售占比", "毛利率", "退货率", "获客成本", "同比"],
    self: ["直播场次", "GMV", "投流费用", "ROI", "贡献毛利率", "退货率", "结论"],
    creator: ["达人/场次", "GMV", "佣金+坑位费", "ROI", "贡献毛利率", "退货率", "结论"],
    sku: ["SKU", "销售额", "毛利率", "单件贡献", "经营ROI", "周转天数", "分层"],
    supply: ["供应商", "采购额", "价格变动", "准时交付", "合格率", "账期", "评级"],
    inventory: ["SKU", "库存金额", "可售库存", "周转天数", "库存销售比", "预计售罄", "状态"]
  };
  const KPI = (x, i) => h("article", { className: "ps-kpi", key: i }, h("span", null, x[0]), h("strong", null, x[1]), h("small", { className: x[3] || "" }, x[2]));
  const Table = (head, rows) => h("article", { className: "panel table-panel" },
    h("div", { className: "panel-title", style: { padding: "18px 18px 0" } }, h("div", null, h("h2", null, labels[tab] + "明细"), h("p", null, "数据口径：2026年7月 · 单位含税"))),
    h("div", { className: "ps-table" }, h("div", { className: "ps-row head" }, head.map((x) => h("span", { key: x }, x))),
      rows.map((r, i) => h("div", { className: "ps-row", key: i }, r.map((x, j) => h("span", { key: j, className: String(x).includes("亏损") || String(x).includes("预警") || String(x).includes("滞销") || String(x).startsWith("-") ? "bad" : String(x).includes("盈利") || String(x).includes("正常") ? "good" : "" }, j === 0 ? h("strong", null, x) : x))))
    )
  );
  const ChartPanel = (title, subtitle, content, tag) => h("article", { className: "panel" },
    h("div", { className: "panel-title" }, h("div", null, h("h2", null, title), h("p", null, subtitle)), tag ? h(Status, { tone: tag[1] || "blue" }, tag[0]) : null),
    content
  );
  const Trend = (rows, legend) => h(React.Fragment, null,
    h("div", { className: "ps-trend-chart" }, rows.map((x) =>
      h("div", { className: "ps-trend-col", key: x[0] },
        h("i", { style: { height: x[1] + "%" } }), h("b", { style: { height: x[2] + "%" } }),
        h("span", null, x[0]), x[3] ? h("em", null, x[3]) : null
      )
    )),
    h("div", { className: "ps-chart-note" }, h("span", null, h("i"), legend[0]), h("span", null, h("i"), legend[1]))
  );
  const Ranks = (rows) => h("div", { className: "ps-ranks" }, rows.map((x) =>
    h("div", { key: x[0] },
      h("div", { className: "ps-rank-head" }, h("span", null, x[0]), h("b", null, x[1])),
      h("div", { className: "ps-rank-track" }, h("i", { className: x[3] || "", style: { width: x[2] + "%" } }))
    )
  ));
  const Donut = (center, items) => {
    return h("div", { className: "ps-donut-layout" },
      h(EChart, { option: buildDonut(center, items.map((x) => ({ name: x[0], value: x[1], color: x[2] }))), style: { width: 150, height: 150 } }),
      h("div", { className: "ps-donut-legend" }, items.map((x) => h("span", { key: x[0] }, h("i", { style: { background: x[2] } }), x[0], " ", x[1], "%")))
    );
  };
  const AnalysisCharts = () => {
    const charts = {
      channel: [
        ChartPanel("渠道销售趋势", "近6个月GMV与毛利贡献", Trend([["2月",48,42],["3月",55,47],["4月",63,54],["5月",69,58],["6月",77,64],["7月",88,72]], ["渠道GMV", "毛利贡献"]), ["连续增长", "green"]),
        ChartPanel("渠道健康度", "增长、盈利、复购综合评分", Ranks([["天猫旗舰店","86分",86,"green"],["抖音自播","82分",82,"green"],["抖音达播","68分",68,"amber"],["线下经销","61分",61,"amber"]]), ["达播需关注", "amber"])
      ],
      self: [
        ChartPanel("自播ROI月度趋势", "GMV / 投流费用；顶部为ROI", Trend([["2月",48,24,"4.82"],["3月",55,26,"5.06"],["4月",62,28,"5.28"],["5月",70,31,"5.46"],["6月",79,34,"5.68"],["7月",88,36,"5.89"]], ["GMV", "投流费用"]), ["ROI 5.89", "green"]),
        ChartPanel("自播投流费用结构", "按投放目标拆分", h("div", { className: "ps-donut-layout" },
    h("div", { className: "ps-donut-left" }, h("b", null, "¥82.6万"), h("span", null, "本月投流")),
    h(EChart, { option: {
      title: { show: false },
      tooltip: {
        trigger: "item",
        backgroundColor: "#fff",
        borderColor: "#e8ecf1",
        borderWidth: 1,
        textStyle: { color: "#334155", fontSize: 12 },
        formatter: function(params: any) { return `<b>${params.name}</b><br/>金额：<b>${(82.6 * params.percent / 100).toFixed(1)}万</b><br/>占比：<b>${params.percent}%</b>`; }
      },
      legend: {
        orient: "vertical",
        right: 0,
        top: "center",
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 14,
        textStyle: { fontSize: 12, color: "#475569" },
        formatter: function(name: string) {
          const map: Record<string, string> = { "拉新投放": "42%", "直播间加热": "28%", "商品推广": "19%", "复购召回": "11%" };
          return `{name|${name}}  {pct|${map[name] || ""}}`;
        },
        textStyle: { rich: { name: { fontSize: 12, color: "#475569" }, pct: { fontSize: 12, fontWeight: "bold" as any, color: "#1e293b" } } } as any
      },
      series: [{
        type: "pie",
        radius: ["50%", "75%"],
        center: ["48%", "50%"],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" as any },
          itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,.15)" }
        },
        data: [
          { value: 42, name: "拉新投放", itemStyle: { color: "#246bfd" } },
          { value: 28, name: "直播间加热", itemStyle: { color: "#10a88a" } },
          { value: 19, name: "商品推广", itemStyle: { color: "#e99a20" } },
          { value: 11, name: "复购召回", itemStyle: { color: "#7656d6" } }
        ],
        animationType: "scale",
        animationEasing: "elasticOut" as any,
        animationDuration: 1000
      }]
    }, className: "ps-donut-chart", style: { width: "100%", height: 200 } })
  ), ["费用率17.0%", "blue"])
      ],
      creator: [
        ChartPanel("达播ROI月度趋势", "GMV / 合作费用；顶部为ROI", Trend([["2月",46,28,"3.26"],["3月",54,31,"3.42"],["4月",61,35,"3.54"],["5月",67,38,"3.61"],["6月",75,42,"3.66"],["7月",84,46,"3.72"]], ["达播GMV", "佣金及坑位费"]), ["低于目标4.0", "amber"]),
        ChartPanel("达人合作效率", "按ROI与退货风险综合评价", Ranks([["达人C·生活方式","ROI 4.62",92,"green"],["达人B·成分测评","ROI 4.18",84,"green"],["达人A·头部美妆","ROI 3.24",65,"amber"],["达人D·垂类新秀","ROI 2.94",48,"amber"]]), ["1位亏损", "red"])
      ],
      sku: [
        ChartPanel("SKU销售贡献集中度", "核心、成长、稳定与低效分层", h("div", { className: "ps-donut-layout" },
    h("div", { className: "ps-donut-left" }, h("b", null, "128个"), h("span", null, "在售SKU")),
    h(EChart, { option: {
      title: { show: false },
      tooltip: {
        trigger: "item",
        backgroundColor: "#fff",
        borderColor: "#e8ecf1",
        borderWidth: 1,
        textStyle: { color: "#334155", fontSize: 12 },
        formatter: function(params: any) { return `<b>${params.name}</b><br/>SKU数：<b>${Math.round(128 * params.percent / 100)}个</b><br/>占比：<b>${params.percent}%</b>`; }
      },
      legend: {
        orient: "vertical",
        right: 0,
        top: "center",
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 14,
        textStyle: { fontSize: 12, color: "#475569" },
        formatter: function(name: string) {
          const map: Record<string, string> = { "核心SKU": "38%", "成长SKU": "27%", "稳定SKU": "26%", "低效SKU": "9%" };
          return `{name|${name}}  {pct|${map[name] || ""}}`;
        },
        textStyle: { rich: { name: { fontSize: 12, color: "#475569" }, pct: { fontSize: 12, fontWeight: "bold" as any, color: "#1e293b" } } } as any
      },
      series: [{
        type: "pie",
        radius: ["50%", "75%"],
        center: ["48%", "50%"],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" as any },
          itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,.15)" }
        },
        data: [
          { value: 38, name: "核心SKU", itemStyle: { color: "#246bfd" } },
          { value: 27, name: "成长SKU", itemStyle: { color: "#10a88a" } },
          { value: 26, name: "稳定SKU", itemStyle: { color: "#e99a20" } },
          { value: 9, name: "低效SKU", itemStyle: { color: "#e24d4d" } }
        ],
        animationType: "scale",
        animationEasing: "elasticOut" as any,
        animationDuration: 1000
      }]
    }, className: "ps-donut-chart", style: { width: "100%", height: 200 } })
  ), ["低效11个", "amber"]),
        ChartPanel("重点SKU经营健康度", "销售、毛利、ROI与周转综合评分", Ranks([["焕亮精华30ml","92分",92,"green"],["家清组合3件套","86分",86,"green"],["轻食代餐7袋","78分",78,"green"],["夏季身体乳","43分",43,"amber"]]), ["SKU-076预警", "red"])
      ],
      supply: [
        ChartPanel("采购与到货趋势", "近6个月采购额 / 按期到货额", Trend([["2月",52,49],["3月",59,55],["4月",63,60],["5月",71,67],["6月",78,72],["7月",86,79]], ["采购金额", "按期到货"]), ["交付率94.2%", "amber"]),
        ChartPanel("供应商综合表现", "价格、交付、质量和账期评分", Ranks([["华东包装科技","96分",96,"green"],["卓越日化制造","93分",93,"green"],["清源原料有限公司","81分",81,"amber"],["新远物流包材","68分",68,"amber"]]), ["2家需改善", "amber"])
      ]
    };
    return charts[tab] ? h("div", { className: "ps-chart-grid" }, charts[tab]) : null;
  };
  const Overview = () => h(React.Fragment, null,
    h("div", { className: "ps-grid" },
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "销售与排产趋势"), h("p", null, "近6个月销售额 / 生产入库额"))), h(EChart, { option: {
    grid: { top: 20, right: 16, bottom: 35, left: 10, containLabel: true },
    tooltip: {
      trigger: "axis",
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      formatter: function(params: any) { return `<b>${params[0].name}</b><br/>销售额：<b>${params[0].value}</b><br/>生产入库：<b>${params[1].value}</b>`; }
    },
    legend: {
      data: ["销售额", "生产入库"],
      top: 0,
      right: 0,
      textStyle: { fontSize: 11, color: "#64748b" },
      itemWidth: 14,
      itemHeight: 10,
      itemGap: 16
    },
    xAxis: {
      type: "category",
      data: ["2月", "3月", "4月", "5月", "6月", "7月"],
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { fontSize: 12, color: "#64748b" }
    },
    yAxis: {
      type: "value",
      max: 100,
      splitLine: { lineStyle: { color: "#f1f5f9", type: "dashed" as any } },
      axisLabel: { fontSize: 11, color: "#94a3b8" }
    },
    series: [
      {
        name: "销售额",
        type: "bar",
        barWidth: "32%",
        barGap: "30%",
        data: [48, 57, 62, 68, 75, 88],
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#3b82f6" }, { offset: 1, color: "#93c5fd" }])
        }
      },
      {
        name: "生产入库",
        type: "bar",
        barWidth: "32%",
        data: [42, 54, 66, 64, 71, 84],
        itemStyle: {
          borderRadius: [4, 4, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: "#bfdbfe" }, { offset: 1, color: "#dbeafe" }])
        }
      }
    ],
    animationEasing: "elasticOut" as any,
    animationDuration: 800,
    animationDelay: function(idx: number) { return idx * 100; }
}, style: { width: "100%", height: 240 } })),
      h("article", { className: "panel" }, h("div", { className: "panel-title" }, h("div", null, h("h2", null, "经营关注"), h("p", null, "影响利润与供货的关键事项")), h(Status, { tone: "red" }, "3项")), h("div", { className: "ps-list" }, [["夏季个护产销差异扩大","计划达成83.1%，库存周转42天"],["达播渠道ROI低于目标","当前3.72，达人D场次已亏损"],["轻食原料交付延迟","供应商准时率91.4%，影响排产"]].map((x) => h("div", { key: x[0] }, h("strong", null, x[0]), h("b", null, "→"), h("small", null, x[1])))))
    ),
    h("div", { className: "ps-chart-grid" },
      ChartPanel("产销协同达成", "生产、订单、交付与回款关键节点", Ranks([["生产计划达成率","92%",92,"green"],["销售订单达成率","88%",88,"green"],["按期交付率","94%",94,"green"],["销售回款达成率","83%",83,"amber"]]), ["整体良好", "green"]),
      ChartPanel("销售渠道结构", "按本月销售额贡献", h("div", { className: "ps-donut-layout" },
    h("div", { className: "ps-donut-left" }, h("b", null, "¥286.4万"), h("span", null, "全渠道销售")),
    h(EChart, { option: {
      title: { show: false },
      tooltip: {
        trigger: "item",
        backgroundColor: "#fff",
        borderColor: "#e8ecf1",
        borderWidth: 1,
        textStyle: { color: "#334155", fontSize: 12 },
        formatter: function(params: any) { return `<b>${params.name}</b><br/>金额：<b>${(286.4 * params.percent / 100).toFixed(1)}万</b><br/>占比：<b>${params.percent}%</b>`; }
      },
      legend: {
        orient: "vertical",
        right: 0,
        top: "center",
        itemWidth: 12,
        itemHeight: 12,
        itemGap: 14,
        textStyle: { fontSize: 12, color: "#475569" },
        formatter: function(name: string) {
          const map: Record<string, string> = { "抖音自播": "38%", "抖音达播": "28%", "天猫旗舰店": "26%", "线下经销": "8%" };
          return `{name|${name}}  {pct|${map[name] || ""}}`;
        },
        textStyle: { rich: { name: { fontSize: 12, color: "#475569" }, pct: { fontSize: 12, fontWeight: "bold" as any, color: "#1e293b" } } } as any
      },
      series: [{
        type: "pie",
        radius: ["50%", "75%"],
        center: ["42%", "50%"],
        avoidLabelOverlap: false,
        label: { show: false },
        emphasis: {
          label: { show: true, fontSize: 14, fontWeight: "bold" as any },
          itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,.15)" }
        },
        data: [
          { value: 38, name: "抖音自播", itemStyle: { color: "#246bfd" } },
          { value: 28, name: "抖音达播", itemStyle: { color: "#10a88a" } },
          { value: 26, name: "天猫旗舰店", itemStyle: { color: "#e99a20" } },
          { value: 8, name: "线下经销", itemStyle: { color: "#7656d6" } }
        ],
        animationType: "scale",
        animationEasing: "elasticOut" as any,
        animationDuration: 1000
      }]
    }, className: "ps-donut-chart", style: { width: "100%", height: 200 } })
  ), ["线上占71.3%", "blue"])
    ),
    Table(["品类", "销售额", "排产额", "产销率", "毛利率", "周转", "状态"], overviewRows)
  );
  const InventoryHealth = () => {
    const p1 = inventoryStatusData[0].pct;
    const p2 = inventoryStatusData[1].pct;
    return h(React.Fragment, null,
      h("article", { className: "panel", style: { marginBottom: "16px" } },
        h("div", { className: "panel-title" },
          h("div", null, h("h2", null, "存货库存状态分布"), h("p", null, "在库 / 验收中 / 生产中")),
          h(Status, { tone: "blue" }, "共", inventoryItems.length, "项")
        ),
        h("div", { className: "inventory-ring-wrap" },
          h(EChart, { option: buildDonut([String(inventoryItems.length), "存货项"], inventoryStatusData.map((s) => ({ name: s.label, value: s.pct, color: s.color }))), style: { width: 160, height: 160 } }),
          h("div", { className: "inventory-ring-legend" }, inventoryStatusData.map((s) =>
            h("div", { className: "inv-legend-item", key: s.label },
              h("span", { className: "inv-dot", style: { background: s.color } }),
              h("div", null, h("strong", null, s.count, "项"), h("small", null, s.label, " · ", s.pct, "%"))
            )
          ))
        )
      ),
      h("article", { className: "panel table-panel" },
        h("div", { className: "table-tools" },
          h("div", { className: "tabs" }, inventoryCategories.map((c) =>
            h("button", { key: c, className: inventoryCategory === c ? "active" : "", onClick: () => setInventoryCategory(c) }, c)
          )),
          h("div", null,
            h("input", { placeholder: "搜索存货名称", value: inventorySearch, onChange: (e) => setInventorySearch(e.target.value) }),
            h("button", { className: "secondary small" }, "筛选")
          )
        ),
        h("div", { className: "data-table" },
          h("div", { className: "tr th" }, ["存货名称", "分类", "存货金额（万元）", "数量", "周转天数", "库存状态", "预警"].map((x) => h("span", { key: x }, x))),
          filteredInventory.map((r) => h("div", { className: "tr", key: r.name },
            h("span", null, h("strong", null, r.name)),
            h("span", null, r.category),
            h("span", null, h("strong", null, r.amount)),
            h("span", null, r.qty),
            h("span", { className: r.days > 30 ? "red" : "" }, r.turnover),
            h("span", null, h(Status, { tone: r.status === "在库" ? "green" : r.status === "验收中" ? "amber" : "purple" }, r.status)),
            h("span", null, r.warn ? h(Status, { tone: r.warn.includes("积压") ? "red" : "amber" }, r.warn) : h("span", { className: "muted" }, "正常"))
          )),
          !filteredInventory.length && h("div", { className: "empty" }, h("i", null, "⌕"), h("h3", null, "未找到匹配的存货"))
        )
      )
    );
  };
  const body = tab === "overview" ? h(Overview) : tab === "inventory" ? h(InventoryHealth) : h(React.Fragment, null, h(AnalysisCharts), Table(headers[tab], detailRows[tab]));
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "产销管理 · 财务经营视角", title: labels[tab], description: "打通销售、直播投放、SKU利润、采购供应与库存周转，支持从收入到现金占用的经营决策。", action: h("button", { className: "secondary" }, "导出经营报表") }),
    h(AiDiagnosisBar, { tone: "red", summary: "整体产销匹配率达标，但达播亏损、低效SKU、供应延迟及库存积压需重点关注。", onClick: onDiagnosis }),
    !isLead && h("div", { className: "ps-empty-note" }, "当前为财务专员权限，仅展示产销总览、渠道销售与库存健康；ROI、SKU经营和供应链采购分析仅财务负责人可见。"),
    h("div", { className: "ps-tabs" }, tabs.map((t) => h("button", { key: t[0], className: tab === t[0] ? "active" : "", onClick: () => setTab(t[0]) }, t[1]))),
    h("section", { className: `ps-kpis ${tab === "inventory" ? "four" : ""}` }, kpis[tab].map(KPI)),
    body
  );
}

function BudgetView({ onDiagnosis }) {
  const rows = [["市场推广部", 1500000, 1260000, 140000, "84%", "预警"], ["仓储物流部", 1200000, 864000, 180000, "72%", "正常"], ["销售运营部", 900000, 594000, 96000, "66%", "正常"], ["行政人事部", 500000, 255000, 42000, "51%", "正常"], ["信息技术部", 680000, 292400, 126000, "43%", "正常"]];
  const costStructure = [["营业成本", "¥760.82万", "61.5%", 0], ["销售费用", "¥184.26万", "14.9%", 1], ["管理费用", "¥126.84万", "10.3%", 2], ["财务费用", "¥48.62万", "3.9%", 3], ["税金及附加", "¥38.05万", "3.1%", 4], ["其他", "¥185.34万", "6.3%", 5]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "预算与费用", title: "预算执行分析", description: "追踪部门预算的使用、占用与异常变化。", action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", { className: "secondary" }, "预算调整记录"), /*#__PURE__*/React.createElement("button", { className: "primary" }, "录入年度预算")) }), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "amber", summary: "执行率整体正常，但信息技术费用环比大幅增长31.8%需关注。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("div", { className: "summary-strip" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "年度总预算"), /*#__PURE__*/React.createElement("strong", null, "¥1,280.00万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "累计已使用"), /*#__PURE__*/React.createElement("strong", null, "¥724.68万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "审批中占用"), /*#__PURE__*/React.createElement("strong", null, "¥58.42万")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "总体执行率"), /*#__PURE__*/React.createElement("strong", null, "56.6%"))), /*#__PURE__*/
  React.createElement("div", { className: "two-columns budget-layout" }, /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "部门预算执行"), /*#__PURE__*/React.createElement("p", null, "截至2026年7月（单位：万元）"))), /*#__PURE__*/React.createElement("div", { className: "budget-detail" }, rows.map((r) => /*#__PURE__*/React.createElement("div", { key: String(r[0]) }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, r[0]), /*#__PURE__*/React.createElement("span", null, "已用 ", fmtWan(r[2]), " · 占用 ", fmtWan(r[3])), /*#__PURE__*/React.createElement("b", null, r[4])), /*#__PURE__*/React.createElement("div", { className: "progress" }, /*#__PURE__*/React.createElement("i", { className: r[5] === '预警' ? 'warn' : '', style: { width: String(r[4]) } })))))), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "费用结构"), /*#__PURE__*/React.createElement("p", null, "本月费用 ¥246.08万"))), /*#__PURE__*/React.createElement("div", { className: "ps-donut-layout" }, /*#__PURE__*/
  React.createElement("div", { className: "ps-donut-left" }, /*#__PURE__*/React.createElement("b", null, "¥246.08万"), /*#__PURE__*/React.createElement("span", null, "本月费用")), /*#__PURE__*/
  React.createElement(EChart, { option: {
    title: { show: false },
    tooltip: {
      trigger: "item",
      backgroundColor: "#fff",
      borderColor: "#e8ecf1",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 12 },
      formatter: function(params: any) { return `<b>${params.name}</b><br/>金额：<b>${(246.08 * params.percent / 100).toFixed(1)}万</b><br/>占比：<b>${params.percent}%</b>`; }
    },
    legend: {
      orient: "vertical",
      right: 0,
      top: "center",
      itemWidth: 12,
      itemHeight: 12,
      itemGap: 14,
      textStyle: { fontSize: 12, color: "#475569" },
      formatter: function(name: string) {
        const map: Record<string, string> = { "市场推广": "36%", "仓储物流": "28%", "人员费用": "21%", "其他费用": "15%" };
        return `{name|${name}}  {pct|${map[name] || ""}}`;
      },
      textStyle: { rich: { name: { fontSize: 12, color: "#475569" }, pct: { fontSize: 12, fontWeight: "bold" as any, color: "#1e293b" } } } as any
    },
    series: [{
      type: "pie",
      radius: ["50%", "75%"],
      center: ["48%", "50%"],
      avoidLabelOverlap: false,
      label: { show: false },
      emphasis: {
        label: { show: true, fontSize: 14, fontWeight: "bold" as any },
        itemStyle: { shadowBlur: 10, shadowColor: "rgba(0,0,0,.15)" }
      },
      data: [
        { value: 36, name: "市场推广", itemStyle: { color: "#2774dc" } },
        { value: 28, name: "仓储物流", itemStyle: { color: "#38a9c5" } },
        { value: 21, name: "人员费用", itemStyle: { color: "#efac43" } },
        { value: 15, name: "其他费用", itemStyle: { color: "#b3bdca" } }
      ],
      animationType: "scale",
      animationEasing: "elasticOut" as any,
      animationDuration: 1000
    }]
  }, className: "ps-donut-chart", style: { width: "100%", height: 200 } })
  ))), /*#__PURE__*/
  React.createElement("article", { className: "panel cost-trend-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "各费用环比趋势"), /*#__PURE__*/React.createElement("p", null, "本月 vs 上月同期费用对比（单位：万元）")), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "整体+5.2%")), /*#__PURE__*/
  React.createElement("div", { className: "cost-trend-chart" },
  [["市场推广", "126万", "108万", 16.7], ["仓储物流", "86万", "92万", -6.5], ["人员费用", "52万", "48万", 8.3], ["行政管理", "26万", "30万", -13.3], ["信息技术", "29万", "22万", 31.8]].map((c, i) => /*#__PURE__*/React.createElement("div", { className: "cost-trend-row", key: i }, /*#__PURE__*/React.createElement("span", { className: "cost-label" }, c[0]), /*#__PURE__*/React.createElement("div", { className: "cost-trend-bars" }, /*#__PURE__*/React.createElement("div", { className: "trend-bar-col" }, /*#__PURE__*/React.createElement("div", { className: "trend-bar prev", style: { height: `${Number(String(c[3]).replace('-', '')) / 40 * 100 + 20}%` } }), /*#__PURE__*/React.createElement("small", null, "上期 ", c[2])), /*#__PURE__*/React.createElement("div", { className: "trend-bar-col" }, /*#__PURE__*/React.createElement("div", { className: `trend-bar curr ${Number(c[3]) > 0 ? 'up' : 'down'}`, style: { height: `${Math.abs(Number(c[3])) / 40 * 100 + 20}%` } }), /*#__PURE__*/React.createElement("small", null, "本期 ", c[1]))), /*#__PURE__*/React.createElement("span", { className: `cost-delta ${Number(c[3]) > 0 ? 'red' : 'green'}` }, Number(c[3]) > 0 ? '+' : '', c[3], "%")))
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "成本费用结构（按会计科目）"), /*#__PURE__*/React.createElement("p", null, "本月成本费用总额 ¥1,238.04万")), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "占收入比 97.6%")), /*#__PURE__*/
  React.createElement("div", { className: "cost-structure-list" },
  costStructure.map((c, i) => /*#__PURE__*/React.createElement("div", { className: "cost-structure-row", key: i }, /*#__PURE__*/React.createElement("div", { className: "cost-structure-head" }, /*#__PURE__*/React.createElement("span", { className: `cost-dot dot${i}` }), /*#__PURE__*/React.createElement("strong", null, c[0]), /*#__PURE__*/React.createElement("b", null, c[1]), /*#__PURE__*/React.createElement("span", { className: "muted" }, c[2])), /*#__PURE__*/React.createElement("div", { className: "progress" }, /*#__PURE__*/React.createElement("i", { className: `bar${i}`, style: { width: String(c[2]).replace('%', '') } }))))
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "超预算费用穿透明细"), /*#__PURE__*/React.createElement("p", null, "超出预算的费用项及审批记录")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, "3项超预算")), /*#__PURE__*/
  React.createElement("div", { className: "data-table over-budget-table" }, /*#__PURE__*/
  React.createElement("div", { className: "tr th" }, /*#__PURE__*/React.createElement("span", null, "费用项目"), /*#__PURE__*/React.createElement("span", null, "部门"), /*#__PURE__*/React.createElement("span", null, "预算金额（万元）"), /*#__PURE__*/React.createElement("span", null, "实际金额（万元）"), /*#__PURE__*/React.createElement("span", null, "超支率"), /*#__PURE__*/React.createElement("span", null, "超支原因"), /*#__PURE__*/React.createElement("span", null, "操作")),
  [["市场推广-线上广告", "市场推广部", "¥80.00万", "¥89.60万", "12.0%", "新增渠道投放"], ["差旅-客户拜访", "销售运营部", "¥12.00万", "¥13.86万", "15.5%", "出差频次增加"], ["软件许可费", "信息技术部", "¥20.00万", "¥22.60万", "13.0%", "新增设计软件"]].map((r, i) => /*#__PURE__*/React.createElement("div", { className: "tr", key: i }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, r[0])), /*#__PURE__*/React.createElement("span", null, r[1]), /*#__PURE__*/React.createElement("span", null, r[2]), /*#__PURE__*/React.createElement("span", { className: "red" }, r[3]), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Status, { tone: "red" }, r[4])), /*#__PURE__*/React.createElement("span", null, r[5]), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("button", { className: "link" }, "查看明细"))))
  )
  )
  );
}

function ClosingView({ done, toggle, role }) {
  const tasks = [
  [1, "复核待审核凭证及 AI 分录建议", "财务负责人工作台 · 原始凭证 / 凭证填制", "财务负责人", "今天 11:30"],
  [2, "审批迅达物流付款申请", "财务负责人工作台 · 资金收付合规复核", "财务负责人", "今天 14:00"],
  [3, "复核平台结算与银行对账差异", "财务负责人工作台 · 平台结算 / 银行对账", "财务负责人", "今天 16:00"],
  [4, "复核本期会计报表口径与关键勾稽关系", "财务负责人工作台 · 会计报表", "财务负责人", "今天 18:00"],
  [5, "复核天猫结算单 AI 拆分结果", "财务专员工作台 · 智能采集 / 原始凭证", "财务专员", "今天 12:00"],
  [6, "复核付款资料中的合同、发票与验收依据", "财务专员工作台 · 原始凭证复核", "财务专员", "今天 16:00"],
  [7, "完成抖音平台佣金、退款与运费险对账", "财务专员工作台 · 平台结算对账", "财务专员", "今天 18:00"],
  [8, "完成期末结转草稿并归档结转依据", "财务专员工作台 · 期末结转", "财务专员", "7月15日"],
  [9, "执行迅达物流已授权付款", "出纳工作台 · 资金收付 / 付款执行", "出纳", "今天 14:00"],
  [10, "导入并匹配招商银行当日流水", "出纳工作台 · 银行流水", "出纳", "今天 16:00"],
  [11, "上传付款回单并登记银行日记账", "出纳工作台 · 资金收付", "出纳", "今天 18:00"],
  [12, "完成工商银行余额调节事项确认", "出纳工作台 · 银行对账", "出纳", "7月15日"]
  ];
  const visibleTasks = tasks.filter((task) => task[3] === role);
  const completedCount = visibleTasks.filter((task) => done.includes(Number(task[0]))).length;
  const progress = visibleTasks.length ? Math.round(completedCount / visibleTasks.length * 100) : 0;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "月结任务", title: "2026年7月月结", description: "通过标准任务清单协同完成月末检查、报表和复核。", action: /*#__PURE__*/React.createElement("button", { className: "secondary" }, "查看月结历史") }), /*#__PURE__*/
  React.createElement("div", { className: "closing-head" }, /*#__PURE__*/React.createElement("div", { className: "ring", style: { "--progress": `${progress * 3.6}deg` } }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, progress, "%"), /*#__PURE__*/React.createElement("small", null, "已完成"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "本期月结进度"), /*#__PURE__*/React.createElement("p", null, "已完成 ", completedCount, " / ", visibleTasks.length, " 项任务；仅显示分配给", role, "的工作台同步任务。"), /*#__PURE__*/React.createElement("div", { className: "people" }, /*#__PURE__*/React.createElement("i", null, role[0]), /*#__PURE__*/React.createElement("span", null, "当前角色任务范围"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "预计完成时间"), /*#__PURE__*/React.createElement("strong", null, "2026年7月18日"), /*#__PURE__*/React.createElement("small", null, "距截止还有 5 天"))), /*#__PURE__*/
  React.createElement("div", { className: "task-list" }, visibleTasks.map((t) => /*#__PURE__*/React.createElement("button", { className: `task-card ${done.includes(Number(t[0])) ? 'completed' : ''}`, key: t[0], onClick: () => toggle(Number(t[0])) }, /*#__PURE__*/React.createElement("i", null, done.includes(Number(t[0])) ? '✓' : ''), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, t[1]), /*#__PURE__*/React.createElement("small", null, t[2])), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "负责人"), /*#__PURE__*/React.createElement("b", null, t[3])), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "截止时间"), /*#__PURE__*/React.createElement("b", null, t[4])), /*#__PURE__*/React.createElement(Status, { tone: done.includes(Number(t[0])) ? 'green' : Number(t[0]) < 3 ? 'red' : 'blue' }, done.includes(Number(t[0])) ? '已完成' : Number(t[0]) < 3 ? '即将到期' : '待处理'), /*#__PURE__*/React.createElement("b", null, "›"))))
  );
}

function RiskView({ risks, resolve, onDiagnosis }) {
  const [tab, setTab] = useState("全部异常");
  const typeMap = { "资金风险": "资金风险", "应收逾期": "应收风险", "付款异常": "付款异常", "数据迟报": "数据质量", "产销偏差": "产销风险", "直播ROI": "产销风险", "SKU经营": "产销风险", "供应链": "产销风险" };
  const tabs = ["全部异常", "产销风险", "资金风险", "应收风险", "付款异常", "数据质量"];
  const filtered = tab === "全部异常" ? risks : risks.filter((r) => typeMap[r.type] === tab);
  const threeDims = [
  { dim: "偿债能力", tone: "amber", warn: 2, items: [["速动比率", "1.28", "≥ 1.0", "达标", "green"], ["流动比率", "1.82", "≥ 1.5", "达标", "green"], ["资产负债率", "52.3%", "≤ 60%", "偏高", "amber"], ["利息保障倍数", "5.8", "≥ 3.0", "达标", "green"]] },
  { dim: "营运能力", tone: "amber", warn: 2, items: [["应收周转天数", "52天", "≤ 48天", "偏慢", "amber"], ["应付周转天数", "38天", "≤ 35天", "偏慢", "amber"], ["存货周转天数", "28天", "≤ 30天", "达标", "green"], ["总资产周转率", "0.82", "≥ 0.7", "达标", "green"]] },
  { dim: "盈利能力", tone: "green", warn: 0, items: [["销售净利率", "16.9%", "≥ 15%", "达标", "green"], ["ROE(净资产收益率)", "18.6%", "≥ 15%", "达标", "green"], ["总资产收益率", "9.2%", "≥ 8%", "达标", "green"], ["毛利率", "39.8%", "≥ 35%", "达标", "green"]] }];

  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "风险与异常", title: "财务与经营风险处理中心", description: "统一处理财务、产销、直播ROI、SKU和供应链异常，形成分派、处理与复核闭环。", action: /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", { className: "diag-btn", onClick: onDiagnosis }, "AI诊断"), /*#__PURE__*/React.createElement("button", { className: "secondary" }, "预警规则设置")) }), /*#__PURE__*/
  React.createElement(AiDiagnosisBar, { tone: "red", summary: "新增5项产销经营异常，其中达人D亏损、低效SKU和产销偏差需优先处理。", onClick: onDiagnosis }), /*#__PURE__*/
  React.createElement("div", { className: "summary-strip" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "待处理风险"), /*#__PURE__*/React.createElement("strong", { className: "red" }, risks.length)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "高风险"), /*#__PURE__*/React.createElement("strong", null, risks.filter((r) => r.level === '高').length)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "本周已关闭"), /*#__PURE__*/React.createElement("strong", null, "12")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "平均处理时长"), /*#__PURE__*/React.createElement("strong", null, "6.4小时"))), /*#__PURE__*/
  React.createElement("article", { className: "panel risk-board" }, /*#__PURE__*/React.createElement("div", { className: "tabs" }, tabs.map((t) => /*#__PURE__*/React.createElement("button", { key: t, className: tab === t ? 'active' : '', onClick: () => setTab(t) }, t, t !== "全部异常" && /*#__PURE__*/React.createElement("i", { className: "tab-count" }, risks.filter((r) => typeMap[r.type] === t).length)))),
  filtered.map((r) => /*#__PURE__*/React.createElement("div", { className: "risk-row", key: r.id }, /*#__PURE__*/React.createElement("i", { className: r.level === '高' ? 'red' : 'amber' }, "!"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Status, { tone: r.level === '高' ? 'red' : 'amber' }, r.type), /*#__PURE__*/React.createElement("small", null, r.time)), /*#__PURE__*/React.createElement("strong", null, r.title), /*#__PURE__*/React.createElement("p", null, r.desc)), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "当前责任人"), /*#__PURE__*/React.createElement("b", null, r.owner)), /*#__PURE__*/React.createElement("button", { className: "secondary small", onClick: () => resolve(r.id) }, "处理异常"))),
  !filtered.length && /*#__PURE__*/React.createElement("div", { className: "empty" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("h3", null, "当前分类无待处理异常"), /*#__PURE__*/React.createElement("p", null, "切换到其他分类查看更多风险项。"))
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel three-dim-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "三维指标明细与风险预警"), /*#__PURE__*/React.createElement("p", null, "偿债能力 · 营运能力 · 盈利能力 — 核心指标分析与风险预警")), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "4项预警")), /*#__PURE__*/
  React.createElement("div", { className: "three-dim-grid" },
  threeDims.map((d) => /*#__PURE__*/React.createElement("div", { className: "three-dim-card", key: d.dim }, /*#__PURE__*/React.createElement("div", { className: "three-dim-head" }, /*#__PURE__*/React.createElement("h3", null, d.dim), /*#__PURE__*/React.createElement(Status, { tone: d.warn > 0 ? 'amber' : 'green' }, d.warn > 0 ? `${d.warn}项预警` : '全部达标')), /*#__PURE__*/React.createElement("div", { className: "three-dim-items" }, d.items.map((it, i) => /*#__PURE__*/React.createElement("div", { className: "three-dim-row", key: i }, /*#__PURE__*/React.createElement("div", { className: "three-dim-name" }, /*#__PURE__*/React.createElement("strong", null, it[0]), /*#__PURE__*/React.createElement("small", null, "合理区间 ", it[2])), /*#__PURE__*/React.createElement("div", { className: "three-dim-val" }, /*#__PURE__*/React.createElement("b", null, it[1]), /*#__PURE__*/React.createElement(Status, { tone: it[4] }, it[3])))))))
  )
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel comp-indicator-panel" }, /*#__PURE__*/
  React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "综合指标预警"), /*#__PURE__*/React.createElement("p", null, "盈余现金保障 · 现金总资产比 · 经营现金流预算 · 销售增长率 · 资本积累率")), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "2项预警")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-grid" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-card warn" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-head" }, /*#__PURE__*/React.createElement("h3", null, "盈余现金保障倍数"), /*#__PURE__*/React.createElement("span", { className: "traffic-light amber" })), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-value" }, /*#__PURE__*/React.createElement("strong", null, "0.42"), /*#__PURE__*/React.createElement("small", null, "阈值 ≥ 0.5")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-formula" }, /*#__PURE__*/React.createElement("span", null, "经营现金净流量 ¥98.00万 ÷ 净利润 ¥214.68万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-rule" }, /*#__PURE__*/React.createElement("i", { className: "amber" }, "!"), /*#__PURE__*/React.createElement("span", null, "低于0.5进入黄灯区，为负数则亮红灯"))
  ), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-card" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-head" }, /*#__PURE__*/React.createElement("h3", null, "现金总资产比"), /*#__PURE__*/React.createElement("span", { className: "traffic-light green" })), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-value" }, /*#__PURE__*/React.createElement("strong", null, "12.4%"), /*#__PURE__*/React.createElement("small", null, "阈值 ≥ 6%")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-formula" }, /*#__PURE__*/React.createElement("span", null, "货币资产 ¥842.66万 ÷ 资产总额 ¥6,820.00万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-rule" }, /*#__PURE__*/React.createElement("i", { className: "green" }, "✓"), /*#__PURE__*/React.createElement("span", null, "高于6%，现金资产充裕"))
  ), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-card warn" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-head" }, /*#__PURE__*/React.createElement("h3", null, "月度经营性现金流"), /*#__PURE__*/React.createElement("span", { className: "traffic-light amber" })), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-value" }, /*#__PURE__*/React.createElement("strong", null, "¥286.00万"), /*#__PURE__*/React.createElement("small", null, "预算阈值 ¥320.00万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-formula" }, /*#__PURE__*/React.createElement("span", null, "本月经营现金净流量低于预算 ¥34.00万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-rule" }, /*#__PURE__*/React.createElement("i", { className: "amber" }, "!"), /*#__PURE__*/React.createElement("span", null, "低于预算阈值触发预警"))
  ), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-card" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-head" }, /*#__PURE__*/React.createElement("h3", null, "销售增长率"), /*#__PURE__*/React.createElement("span", { className: "traffic-light green" })), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-value" }, /*#__PURE__*/React.createElement("strong", null, "8.6%"), /*#__PURE__*/React.createElement("small", null, "行业均值 ≥ 5%")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-formula" }, /*#__PURE__*/React.createElement("span", null, "本期增长额 ¥100.04万 ÷ 上期销售 ¥1,168.00万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-rule" }, /*#__PURE__*/React.createElement("i", { className: "green" }, "✓"), /*#__PURE__*/React.createElement("span", null, "高于行业均值，增长健康"))
  ), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-card" }, /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-head" }, /*#__PURE__*/React.createElement("h3", null, "资本积累率"), /*#__PURE__*/React.createElement("span", { className: "traffic-light green" })), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-value" }, /*#__PURE__*/React.createElement("strong", null, "6.9%"), /*#__PURE__*/React.createElement("small", null, "合理区间 ≥ 5%")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-formula" }, /*#__PURE__*/React.createElement("span", null, "权益增长 ¥74.00万 ÷ 年初权益 ¥1,080.00万")), /*#__PURE__*/
  React.createElement("div", { className: "comp-indicator-rule" }, /*#__PURE__*/React.createElement("i", { className: "green" }, "✓"), /*#__PURE__*/React.createElement("span", null, "所有者权益稳步增长"))
  )
  )
  )
  );
}

function ImportView({ toast, role }) {
  const [imported, setImported] = useState(false);
  const importCards = role === "出纳" ?
  [["银行流水", "用于资金动态、付款回单与银行对账", "每日"]] :
  [["应收明细", "用于账龄、回款与客户往来核对", "每日"], ["费用明细", "用于费用归属、凭证与月结核对", "每周"], ["客户供应商档案", "用于统一业务主体编码", "按需"]];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "数据管理", title: "数据导入中心", description: "通过标准模板归集数据；未来可将相同入口替换为系统接口。", action: /*#__PURE__*/React.createElement("button", { className: "secondary" }, "下载全部模板") }), /*#__PURE__*/
  React.createElement("div", { className: "import-grid" }, importCards.map((x, i) => /*#__PURE__*/React.createElement("article", { className: "import-card", key: x[0] }, /*#__PURE__*/React.createElement("i", null, role === "出纳" ? '银' : ['账', '费', '档'][i]), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, x[0]), /*#__PURE__*/React.createElement("p", null, x[1]), /*#__PURE__*/React.createElement("span", null, "建议更新：", x[2])), /*#__PURE__*/React.createElement("button", { className: "secondary small" }, "下载模板")))), /*#__PURE__*/
  React.createElement("article", { className: "panel upload-panel" }, /*#__PURE__*/React.createElement("div", { className: "upload-zone" }, /*#__PURE__*/React.createElement("i", null, React.createElement(Icon, { name: "upload", size: 22 })), /*#__PURE__*/React.createElement("h2", null, imported ? '文件校验通过' : '拖放文件到这里，或点击选择文件'), /*#__PURE__*/React.createElement("p", null, imported ? '银行流水_20260713.xlsx · 128条记录' : '支持 .xlsx、.xls 和 .csv，单个文件不超过20MB'), /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => {setImported(true);toast('模拟导入成功：128条记录已通过校验');} }, imported ? '重新选择' : '选择文件')), /*#__PURE__*/
  React.createElement("div", { className: "import-history" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "最近导入记录"), /*#__PURE__*/React.createElement("p", null, "可追溯每次数据更新及错误情况"))), [["应收明细_20260712.xlsx", "李晓雯", "成功", "268条"], ["银行流水_20260712.xlsx", "王思雨", "成功", "94条"], ["费用明细_市场部.xlsx", "市场部接口人", "3条错误", "186条"]].map((x) => /*#__PURE__*/React.createElement("div", { key: x[0] }, /*#__PURE__*/React.createElement("i", null, "表"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, x[0]), /*#__PURE__*/React.createElement("small", null, "上传人：", x[1])), /*#__PURE__*/React.createElement(Status, { tone: x[2] === '成功' ? 'green' : 'amber' }, x[2]), /*#__PURE__*/React.createElement("b", null, x[3]), /*#__PURE__*/React.createElement("button", { className: "link" }, "查看记录"))))
  ));
}


/* legacy AssetInventoryView retained for reference; superseded by ASCII-safe implementation below.
function AssetInventoryView({ toast }) {
  const h = React.createElement;
  const host = window.__financialCloudData || (window.__financialCloudData = {});
  if (!host.fixedAssets) host.fixedAssets = [
    {id:"FA-2026-0188",name:"办公笔记本电脑",category:"电子设备",useDate:"2026-07-11",original:22600,accDep:596.39,life:"36个月",method:"年限平均法",department:"财务部",keeper:"林会计",status:"在用"},
    {id:"FA-2025-0038",name:"仓储分拣设备",category:"机器设备",useDate:"2025-01-01",original:186000,accDep:55800,life:"60个月",method:"年限平均法",department:"仓储运营部",keeper:"周主管",status:"在用"},
    {id:"FA-2024-0016",name:"直播间摄影设备",category:"电子设备",useDate:"2024-06-01",original:68000,accDep:44200,life:"48个月",method:"年限平均法",department:"直播运营部",keeper:"陈主播",status:"在用"}
  ];
  if (!host.inventoryItems) host.inventoryItems = [
    {id:"SKU-HP-001",name:"蓝牙耳机 Pro",warehouse:"杭州主仓",bookQty:1260,actualQty:1260,unitCost:128.5,safety:300},
    {id:"SKU-BT-018",name:"保温随行杯",warehouse:"杭州主仓",bookQty:486,actualQty:472,unitCost:46.8,safety:180},
    {id:"SKU-SK-036",name:"修护精华液",warehouse:"上海前置仓",bookQty:208,actualQty:208,unitCost:89.2,safety:120}
  ];
  const [tab, setTab] = React.useState("asset");
  const [assets, setAssets] = React.useState(() => host.fixedAssets);
  const [items, setItems] = React.useState(() => host.inventoryItems);
  const [selected, setSelected] = React.useState(null);
  const [editing, setEditing] = React.useState(null);
  const money = (value) => `¥${Number(value).toLocaleString("zh-CN", {minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const totalOriginal = assets.reduce((sum, item) => sum + item.original, 0);
  const totalDep = assets.reduce((sum, item) => sum + item.accDep, 0);
  const totalStock = items.reduce((sum, item) => sum + item.bookQty * item.unitCost, 0);
  const saveAsset = () => {
    const next = assets.map(item => item.id === editing.id ? {...editing, original:Number(editing.original), accDep:Number(editing.accDep)} : item);
    host.fixedAssets = next; setAssets(next); setEditing(null); toast("资产卡片已保存，变更记录已保留");
  };
  const createDepreciationDraft = () => {
    const queue = host.prepQueueRecords || (host.prepQueueRecords = []);
    queue.push({id:`DEP-${Date.now()}`,sample:"asset",state:"pending",date:"2026-07-31",business:"2026年7月固定资产折旧计提",source:"固定资产折旧",amount:18600,risk:"待财务专员填制凭证"});
    window.dispatchEvent(new CustomEvent("financial-data-change", {detail:{action:"depreciation-draft"}}));
    toast("折旧计提已生成待制证记录，可在“记账凭证”继续填制");
  };
  const confirmCount = () => {
    const changed = items.map(item => item.actualQty === item.bookQty ? item : {...item, bookQty:item.actualQty});
    host.inventoryItems = changed; setItems(changed);
    const queue = host.prepQueueRecords || (host.prepQueueRecords = []);
    queue.push({id:`COUNT-${Date.now()}`,sample:"purchase",state:"pending",date:"2026-07-31",business:"库存盘点差异调整",source:"库存盘点单",amount:655.2,risk:"待财务专员复核并填制凭证"});
    window.dispatchEvent(new CustomEvent("financial-data-change", {detail:{action:"inventory-count"}}));
    toast("盘点差异已确认，调整凭证已进入待制证队列");
  };
  const field = (label, key, type="text") => h("label", {className:"modal-label", key}, label, h("input", {type, value:editing?.[key] ?? "", onChange:e=>setEditing({...editing,[key]:e.target.value})}));
  const tabButton = (id, label) => h("button", {className:`secondary ${tab===id?"active": ""}`, onClick:()=>{setTab(id);setSelected(null);}}, label);
  const metrics = [
    ["资产原值", money(totalOriginal), "3 张在用资产卡片"], ["累计折旧", money(totalDep), `本期应计提 ${money(18600)}`],
    ["资产净值", money(totalOriginal-totalDep), "无减值待处理"], ["库存账面金额", money(totalStock), "1 项待确认盘点差异"]
  ];
  const assetTable = h("article", {className:"panel table-panel"},
    h("div", {className:"table-tools"}, h("div", null, h("strong", null, "资产卡片台账"), h("small", null, "一物一卡；新增、变更、处置均保留业务轨迹")), h("button", {className:"primary", onClick:()=>setEditing({id:`FA-2026-${String(assets.length+189).padStart(4,"0")}`,name:"",category:"电子设备",useDate:"2026-07-31",original:0,accDep:0,life:"36个月",method:"年限平均法",department:"",keeper:"",status:"在用"})}, "+ 新增资产卡片")),
    h("div", {className:"data-table"},
      h("div", {className:"tr th",style:{gridTemplateColumns:".9fr 1.25fr .8fr .9fr .9fr .7fr"}}, h("span",null,"卡片编号"),h("span",null,"资产名称 / 使用部门"),h("span",null,"原值"),h("span",null,"累计折旧"),h("span",null,"净值"),h("span",null,"操作")),
      assets.map(item=>h("div", {className:"tr",key:item.id,style:{gridTemplateColumns:".9fr 1.25fr .8fr .9fr .9fr .7fr"}}, h("span",null,item.id), h("span",null,h("strong",null,item.name),h("small",null,`${item.category} · ${item.department}`)), h("span",null,money(item.original)), h("span",null,money(item.accDep)), h("span",null,money(item.original-item.accDep)), h("span",null,h("button",{className:"link",onClick:()=>setSelected({type:"asset",data:item})},"查看"),h("button",{className:"link",onClick:()=>setEditing({...item})},"修改"))))
    )
  );
  const depreciation = h("section", {className:"two-columns"},
    h("article",{className:"panel"},h("div",{className:"panel-title"},h("div",null,h("h2",null,"2026年7月折旧计提"),h("p",null,"按资产卡片的启用日期、使用年限和折旧方法计算；仅生成草稿，不直接记账")),h(Status,{tone:"amber"},"待生成")),
      h("div",{className:"summary-strip"},h("div",null,h("span",null,"本期折旧"),h("strong",null,money(18600))),h("div",null,h("span",null,"涉及卡片"),h("strong",null,"3 张"))),
      h("div",{className:"ai-reason"},h("strong",null,"入账建议"),h("p",null,"借：管理费用 / 销售费用；贷：累计折旧。生成后进入待制证队列，由财务专员填制并按凭证流程处理。")),h("button",{className:"primary",onClick:createDepreciationDraft},"生成折旧凭证草稿")),
    h("article",{className:"panel"},h("div",{className:"panel-title"},h("div",null,h("h2",null,"资产变更待办"),h("p",null,"变更先维护卡片，再按制度处理会计影响"))),
      [["FA-2026-0188","待补充使用地点","不影响折旧"],["FA-2025-0038","本月无价值变动","正常计提"],["FA-2024-0016","预计使用年限复核","下月生效"]].map(row=>h("div",{className:"attention-item",key:row[0]},h("i",{className:"risk-icon blue"},"资"),h("span",null,h("strong",null,row[0]),h("small",null,row[1])),h(Status,{tone:"green"},row[2]))))
  );
  const inventory = h("article", {className:"panel table-panel"},
    h("div",{className:"table-tools"},h("div",null,h("strong",null,"库存台账"),h("small",null,"账面数量、可用库存与安全库存分开管理；收发存业务进入单据留痕")),h("button",{className:"secondary",onClick:()=>setTab("count")},"进入盘点处理")),
    h("div",{className:"data-table"},h("div",{className:"tr th",style:{gridTemplateColumns:".8fr 1.25fr .85fr .65fr .8fr .8fr"}},h("span",null,"存货编码"),h("span",null,"存货 / 仓库"),h("span",null,"账面数量"),h("span",null,"安全库存"),h("span",null,"单位成本"),h("span",null,"操作")),
      items.map(item=>h("div",{className:"tr",key:item.id,style:{gridTemplateColumns:".8fr 1.25fr .85fr .65fr .8fr .8fr"}},h("span",null,item.id),h("span",null,h("strong",null,item.name),h("small",null,item.warehouse)),h("span",null,`${item.bookQty} 件`),h("span",null,item.bookQty<item.safety?h(Status,{tone:"red"},`${item.safety} 件`):`${item.safety} 件`),h("span",null,money(item.unitCost)),h("span",null,h("button",{className:"link",onClick:()=>setSelected({type:"inventory",data:item})},"查看"),h("button",{className:"link",onClick:()=>setSelected({type:"adjust",data:item})},"调整"))))
  );
  const count = h("section",{className:"two-columns"},h("article",{className:"panel table-panel"},h("div",{className:"panel-title"},h("div",null,h("h2",null,"盘点单 PD-20260731-01"),h("p",null,"盘点差异必须经确认后生成待制证记录，不直接改写账面库存")),h(Status,{tone:"amber"},"待确认")),
    h("div",{className:"data-table"},items.map(item=>h("div",{className:"tr",key:item.id,style:{gridTemplateColumns:"1.3fr .7fr .7fr .7fr"}},h("span",null,h("strong",null,item.name),h("small",null,item.warehouse)),h("span",null,`账面 ${item.bookQty}`),h("span",null,`实盘 ${item.actualQty}`),h("span",null,item.actualQty-item.bookQty===0?h(Status,{tone:"green"},"无差异"):h(Status,{tone:"red"},`差异 ${item.actualQty-item.bookQty}`)))),h("button",{className:"primary",onClick:confirmCount},"确认差异并生成调整草稿")),
    h("article",{className:"panel"},h("div",{className:"panel-title"},h("div",null,h("h2",null,"收发存控制"),h("p",null,"业务单据、成本核算和库存台账按期间闭环"))),h("div",{className:"ai-reason"},h("strong",null,"本期已完成"),h("p",null,"采购入库 12 笔、销售出库 28 笔、调拨 3 笔；存货成本按移动加权平均法核算。")),h("div",{className:"risk-check"},h("span",null,"✓ 单据日期处于开放期间"),h("span",null,"✓ 出库数量不得超过可用库存"),h("span",null,"✓ 盘点差异进入凭证流程")))
  );
  const detail = selected && h("div",{className:"modal show",onClick:()=>setSelected(null)},h("article",{className:"modal-card",onClick:e=>e.stopPropagation()},h("button",{className:"modal-close",onClick:()=>setSelected(null)},"×"),h("h2",null,selected.type==="asset"?"固定资产卡片":"库存明细"),
    selected.type==="asset" ? h("div",{className:"data-table"},[["卡片编号",selected.data.id],["资产名称",selected.data.name],["资产类别",selected.data.category],["启用日期",selected.data.useDate],["原值",money(selected.data.original)],["累计折旧",money(selected.data.accDep)],["折旧方法",selected.data.method],["使用部门 / 保管人",`${selected.data.department} / ${selected.data.keeper}`],["状态",selected.data.status]].map(row=>h("div",{className:"tr",key:row[0],style:{gridTemplateColumns:".8fr 1.2fr"}},h("span",null,row[0]),h("span",null,h("strong",null,row[1]))))) : h("div",{className:"data-table"},[["存货编码",selected.data.id],["存货名称",selected.data.name],["仓库",selected.data.warehouse],["账面数量",`${selected.data.bookQty} 件`],["实盘数量",`${selected.data.actualQty} 件`],["单位成本",money(selected.data.unitCost)],["库存金额",money(selected.data.bookQty*selected.data.unitCost)],["安全库存",`${selected.data.safety} 件`]].map(row=>h("div",{className:"tr",key:row[0],style:{gridTemplateColumns:".8fr 1.2fr"}},h("span",null,row[0]),h("span",null,h("strong",null,row[1]))))),selected.type==="adjust"&&h("button",{className:"primary fully",onClick:()=>{toast("已打开库存调整单；请录入原因并提交复核");setSelected(null);}},"创建库存调整单"))),
  editing && h("div",{className:"modal show",onClick:()=>setEditing(null)},h("article",{className:"modal-card",onClick:e=>e.stopPropagation()},h("button",{className:"modal-close",onClick:()=>setEditing(null)},"×"),h("h2",null,assets.some(x=>x.id===editing.id)?"修改资产卡片":"新增资产卡片"),field("资产名称","name"),field("资产类别","category"),field("启用日期","useDate","date"),field("资产原值","original","number"),field("累计折旧","accDep","number"),field("使用年限","life"),field("使用部门","department"),field("保管人","keeper"),h("button",{className:"primary fully",onClick:saveAsset},"保存资产卡片")));
  return h(React.Fragment,null,h(PageHeader,{eyebrow:"资产与库存核算",title:"固定资产与库存",description:"以资产卡片和库存台账为核心，收发存、盘点和折旧分别处理；会计影响统一进入待制证流程。"}),
    h("section",{className:"summary-strip"},metrics.map(row=>h("div",{key:row[0]},h("span",null,row[0]),h("strong",null,row[1]),h("small",null,row[2])))),
    h("div",{className:"tabs",style:{margin:"18px 0"}},tabButton("asset","资产卡片"),tabButton("depreciation","折旧计提"),tabButton("inventory","库存台账"),tabButton("count","收发存与盘点")),
    tab==="asset"?assetTable:tab==="depreciation"?depreciation:tab==="inventory"?inventory:count,detail
  );
}

*/
function AssetInventoryView2({ toast }) {
  const h=React.createElement;
  const zh={title:"\u56fa\u5b9a\u8d44\u4ea7\u4e0e\u5e93\u5b58",asset:"\u8d44\u4ea7\u5361\u7247",depreciation:"\u6298\u65e7\u8ba1\u63d0",inventory:"\u5e93\u5b58\u53f0\u8d26",count:"\u6536\u53d1\u5b58\u4e0e\u76d8\u70b9",view:"\u67e5\u770b",edit:"\u4fee\u6539",save:"\u4fdd\u5b58",add:"\u65b0\u589e\u8d44\u4ea7\u5361\u7247"};
  const store=window.__financialCloudData||(window.__financialCloudData={});
  if(!store.fixedAssets) store.fixedAssets=[
    {id:"FA-2026-0188",name:"\u529e\u516c\u7b14\u8bb0\u672c\u7535\u8111",dept:"\u8d22\u52a1\u90e8",original:22600,dep:596.39,life:"36\u4e2a\u6708",status:"\u5728\u7528"},
    {id:"FA-2025-0038",name:"\u4ed3\u50a8\u5206\u62e3\u8bbe\u5907",dept:"\u4ed3\u50a8\u8fd0\u8425\u90e8",original:186000,dep:55800,life:"60\u4e2a\u6708",status:"\u5728\u7528"},
    {id:"FA-2024-0016",name:"\u76f4\u64ad\u95f4\u6444\u5f71\u8bbe\u5907",dept:"\u76f4\u64ad\u8fd0\u8425\u90e8",original:68000,dep:44200,life:"48\u4e2a\u6708",status:"\u5728\u7528"}
  ];
  if(!store.inventoryItems) store.inventoryItems=[
    {id:"SKU-HP-001",name:"\u84dd\u7259\u8033\u673a Pro",warehouse:"\u676d\u5dde\u4e3b\u4ed3",book:1260,actual:1260,cost:128.5,safety:300},
    {id:"SKU-BT-018",name:"\u4fdd\u6e29\u968f\u884c\u676f",warehouse:"\u676d\u5dde\u4e3b\u4ed3",book:486,actual:472,cost:46.8,safety:180},
    {id:"SKU-SK-036",name:"\u4fee\u62a4\u7cbe\u534e\u6db2",warehouse:"\u4e0a\u6d77\u524d\u7f6e\u4ed3",book:208,actual:208,cost:89.2,safety:120}
  ];
  const [tab,setTab]=React.useState("asset"); const [assets,setAssets]=React.useState(()=>store.fixedAssets); const [items,setItems]=React.useState(()=>store.inventoryItems); const [detail,setDetail]=React.useState(null); const [edit,setEdit]=React.useState(null);
  const money=n=>`\u00a5${Number(n).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const assetTotal=assets.reduce((n,x)=>n+x.original,0), depTotal=assets.reduce((n,x)=>n+x.dep,0), stockTotal=items.reduce((n,x)=>n+x.book*x.cost,0);
  const draft=(kind)=>{const q=store.prepQueueRecords||(store.prepQueueRecords=[]);q.push({id:`${kind}-${Date.now()}`,sample:kind==="DEP"?"asset":"purchase",state:"pending",date:"2026-07-31",business:kind==="DEP"?"\u56fa\u5b9a\u8d44\u4ea7\u6298\u65e7\u8ba1\u63d0":"\u5e93\u5b58\u76d8\u70b9\u5dee\u5f02\u8c03\u6574",source:kind==="DEP"?"\u56fa\u5b9a\u8d44\u4ea7":"\u5e93\u5b58\u76d8\u70b9",amount:kind==="DEP"?18600:655.2,risk:"\u5f85\u586b\u5236\u51ed\u8bc1"});window.dispatchEvent(new CustomEvent("financial-data-change"));toast(kind==="DEP"?"\u6298\u65e7\u51ed\u8bc1\u8349\u7a3f\u5df2\u8fdb\u5165\u5f85\u5236\u8bc1\u961f\u5217":"\u76d8\u70b9\u8c03\u6574\u51ed\u8bc1\u8349\u7a3f\u5df2\u8fdb\u5165\u5f85\u5236\u8bc1\u961f\u5217");};
  const save=()=>{const list=assets.some(x=>x.id===edit.id)?assets.map(x=>x.id===edit.id?{...edit,original:+edit.original,dep:+edit.dep}:x):[...assets,{...edit,original:+edit.original,dep:+edit.dep}];store.fixedAssets=list;setAssets(list);setEdit(null);toast("\u8d44\u4ea7\u5361\u7247\u5df2\u4fdd\u5b58\uff0c\u53d8\u66f4\u8bb0\u5f55\u5df2\u7559\u75d5");};
  const metric=(label,value,note)=>h("div",{key:label},h("span",null,label),h("strong",null,value),h("small",null,note));
  const actions=(item,type)=>h("span",null,h("button",{className:"link",onClick:()=>setDetail({type,item})},zh.view),type==="asset"&&h("button",{className:"link",onClick:()=>setEdit({...item})},zh.edit));
  const assetPage=h("article",{className:"panel table-panel"},h("div",{className:"table-tools"},h("div",null,h("strong",null,"\u8d44\u4ea7\u5361\u7247\u53f0\u8d26"),h("small",null,"\u4e00\u7269\u4e00\u5361\uff0c\u8d2d\u7f6e\u3001\u53d8\u66f4\u3001\u8c03\u62e8\u548c\u5904\u7f6e\u5747\u7559\u75d5")),h("button",{className:"primary",onClick:()=>setEdit({id:`FA-2026-${assets.length+189}`,name:"",dept:"",original:0,dep:0,life:"36\u4e2a\u6708",status:"\u5728\u7528"})},"+ "+zh.add)),h("div",{className:"data-table"},h("div",{className:"tr th",style:{gridTemplateColumns:".9fr 1.3fr .8fr .8fr .8fr .6fr"}},h("span",null,"\u5361\u7247\u7f16\u53f7"),h("span",null,"\u8d44\u4ea7\u540d\u79f0 / \u90e8\u95e8"),h("span",null,"\u539f\u503c"),h("span",null,"\u7d2f\u8ba1\u6298\u65e7"),h("span",null,"\u51c0\u503c"),h("span",null,"\u64cd\u4f5c")),assets.map(x=>h("div",{className:"tr",key:x.id,style:{gridTemplateColumns:".9fr 1.3fr .8fr .8fr .8fr .6fr"}},h("span",null,x.id),h("span",null,h("strong",null,x.name),h("small",null,x.dept)),h("span",null,money(x.original)),h("span",null,money(x.dep)),h("span",null,money(x.original-x.dep)),actions(x,"asset")))));
  const inventoryPage=h("article",{className:"panel table-panel"},h("div",{className:"table-tools"},h("div",null,h("strong",null,"\u5e93\u5b58\u53f0\u8d26"),h("small",null,"\u8d26\u9762\u6570\u91cf\u3001\u5b9e\u7269\u6570\u91cf\u548c\u5b89\u5168\u5e93\u5b58\u5206\u5f00\u7ba1\u7406")),h("button",{className:"secondary",onClick:()=>setTab("count")},"\u8fdb\u5165\u76d8\u70b9\u5904\u7406")),h("div",{className:"data-table"},h("div",{className:"tr th",style:{gridTemplateColumns:".8fr 1.3fr .8fr .7fr .8fr .6fr"}},h("span",null,"\u5b58\u8d27\u7f16\u7801"),h("span",null,"\u5b58\u8d27 / \u4ed3\u5e93"),h("span",null,"\u8d26\u9762\u6570\u91cf"),h("span",null,"\u5b89\u5168\u5e93\u5b58"),h("span",null,"\u5355\u4f4d\u6210\u672c"),h("span",null,"\u64cd\u4f5c")),items.map(x=>h("div",{className:"tr",key:x.id,style:{gridTemplateColumns:".8fr 1.3fr .8fr .7fr .8fr .6fr"}},h("span",null,x.id),h("span",null,h("strong",null,x.name),h("small",null,x.warehouse)),h("span",null,`${x.book} \u4ef6`),h("span",null,x.safety+" \u4ef6"),h("span",null,money(x.cost)),actions(x,"inventory")))));
  const countPage=h("section",{className:"two-columns"},h("article",{className:"panel table-panel"},h("div",{className:"panel-title"},h("div",null,h("h2",null,"\u76d8\u70b9\u5355 PD-20260731-01"),h("p",null,"\u5dee\u5f02\u786e\u8ba4\u540e\u751f\u6210\u5f85\u5236\u8bc1\u8bb0\u5f55\uff0c\u4e0d\u76f4\u63a5\u6539\u5199\u8d22\u52a1\u8d26\u9762")),h(Status,{tone:"amber"},"\u5f85\u786e\u8ba4")),h("div",{className:"data-table"},items.map(x=>h("div",{className:"tr",key:x.id,style:{gridTemplateColumns:"1.2fr .8fr .8fr .7fr"}},h("span",null,h("strong",null,x.name)),h("span",null,"\u8d26\u9762 "+x.book),h("span",null,"\u5b9e\u76d8 "+x.actual),h("span",null,x.book===x.actual?h(Status,{tone:"green"},"\u65e0\u5dee\u5f02"):h(Status,{tone:"red"},"\u5dee\u5f02 "+(x.actual-x.book))))),h("button",{className:"primary",onClick:()=>{store.inventoryItems=items.map(x=>({...x,book:x.actual}));setItems(store.inventoryItems);draft("COUNT");}},"\u786e\u8ba4\u5dee\u5f02\u5e76\u751f\u6210\u8c03\u6574\u8349\u7a3f")),h("article",{className:"panel"},h("h2",null,"\u6536\u53d1\u5b58\u63a7\u5236"),h("p",null,"\u91c7\u8d2d\u5165\u5e93\u3001\u9500\u552e\u51fa\u5e93\u3001\u8c03\u62e8\u548c\u76d8\u70b9\u4ee5\u5355\u636e\u7559\u75d5\uff1b\u51fa\u5e93\u6570\u91cf\u4e0d\u5f97\u8d85\u8fc7\u53ef\u7528\u5e93\u5b58\uff0c\u6210\u672c\u6309\u79fb\u52a8\u52a0\u6743\u5e73\u5747\u6cd5\u6838\u7b97\u3002"))));
  const assetFieldLabels={id:"\u5361\u7247\u7f16\u53f7",name:"\u8d44\u4ea7\u540d\u79f0",dept:"\u4f7f\u7528\u90e8\u95e8",original:"\u8d44\u4ea7\u539f\u503c",dep:"\u7d2f\u8ba1\u6298\u65e7",life:"\u4f7f\u7528\u5e74\u9650",status:"\u4f7f\u7528\u72b6\u6001"};
  const detailModal=detail&&h("div",{className:"asset-modal",onClick:()=>setDetail(null)},h("article",{className:"asset-modal-card",onClick:e=>e.stopPropagation()},h("button",{className:"asset-modal-close",onClick:()=>setDetail(null)},"×"),h("h2",null,"\u8d44\u4ea7\u5361\u7247\u660e\u7ec6"),h("div",{className:"data-table"},Object.entries(detail.item).map(([k,v])=>h("div",{className:"tr",key:k,style:{gridTemplateColumns:".8fr 1.2fr"}},h("span",null,assetFieldLabels[k]||k),h("strong",null,typeof v==="number"?money(v):v))))));
  const editModal=edit&&h("div",{className:"asset-modal",onClick:()=>setEdit(null)},h("article",{className:"asset-modal-card",onClick:e=>e.stopPropagation()},h("button",{className:"asset-modal-close",onClick:()=>setEdit(null)},"×"),h("h2",null,zh.add),h("div",{className:"asset-form-grid"},["id","name","dept","original","dep","life","status"].map(k=>h("label",{key:k},assetFieldLabels[k],h("input",{value:edit[k],onChange:e=>setEdit({...edit,[k]:e.target.value})}))),h("button",{className:"primary fully",onClick:save},zh.save))));
  return h(React.Fragment,null,h(PageHeader,{eyebrow:"\u8d44\u4ea7\u6838\u7b97",title:"\u56fa\u5b9a\u8d44\u4ea7\u7ba1\u7406",description:"\u7ef4\u62a4\u56fa\u5b9a\u8d44\u4ea7\u5361\u7247\u3001\u6298\u65e7\u4e0e\u53d8\u52a8\u8bb0\u5f55\uff1b\u6298\u65e7\u8ba1\u63d0\u4e0e\u5904\u7f6e\u7edf\u4e00\u751f\u6210\u51ed\u8bc1\u8349\u7a3f\u3002"}),h("section",{className:"summary-strip"},metric("\u8d44\u4ea7\u539f\u503c",money(assetTotal),"3 \u5f20\u5728\u7528\u5361\u7247"),metric("\u7d2f\u8ba1\u6298\u65e7",money(depTotal),"\u4ec5\u4f9b\u8d44\u4ea7\u51c0\u503c\u67e5\u8be2"),metric("\u8d44\u4ea7\u51c0\u503c",money(assetTotal-depTotal),"\u65e0\u51cf\u503c\u5f85\u5904\u7406")),assetPage,detailModal,editModal);
}

function InventoryManagementView({ toast }) {
  const h=React.createElement;
  const store=window.__financialCloudData||(window.__financialCloudData={});
  if(!store.inventoryItems) store.inventoryItems=[{id:"SKU-HP-001",name:"\u84dd\u7259\u8033\u673a Pro",warehouse:"\u676d\u5dde\u4e3b\u4ed3",book:1260,cost:128.5,safety:300},{id:"SKU-BT-018",name:"\u4fdd\u6e29\u968f\u884c\u676f",warehouse:"\u676d\u5dde\u4e3b\u4ed3",book:486,cost:46.8,safety:180},{id:"SKU-SK-036",name:"\u4fee\u62a4\u7cbe\u534e\u6db2",warehouse:"\u4e0a\u6d77\u524d\u7f6e\u4ed3",book:208,cost:89.2,safety:120}];
  const [tab,setTab]=React.useState("\u5e93\u5b58\u53f0\u8d26"); const [selected,setSelected]=React.useState(null); const items=store.inventoryItems; const money=n=>`\u00a5${Number(n).toLocaleString("zh-CN",{minimumFractionDigits:2,maximumFractionDigits:2})}`;
  const tabs=["\u5e93\u5b58\u53f0\u8d26","\u5165\u5e93\u5355","\u51fa\u5e93\u5355","\u76d8\u70b9\u5355","\u8c03\u62e8\u4e0e\u8c03\u6574","\u6536\u53d1\u5b58\u6c47\u603b"];
  const docs={"\u5165\u5e93\u5355":["RK-202607-018","\u91c7\u8d2d\u5165\u5e93","2026-07-31","\u5df2\u5ba1\u6838"],"\u51fa\u5e93\u5355":["CK-202607-056","\u9500\u552e\u51fa\u5e93","2026-07-31","\u5df2\u5ba1\u6838"],"\u76d8\u70b9\u5355":["PD-202607-01","\u6708\u5ea6\u5e93\u5b58\u76d8\u70b9","2026-07-31","\u5f85\u786e\u8ba4"],"\u8c03\u62e8\u4e0e\u8c03\u6574":["DB-202607-03","\u4ed3\u95f4\u8c03\u62e8 / \u76d8\u70b9\u8c03\u6574","2026-07-30","\u5df2\u5ba1\u6838"]};
  const ledger=h("article",{className:"panel table-panel"},
    h("div",{className:"table-tools"},h("div",null,h("strong",null,"\u5b9e\u65f6\u5e93\u5b58\u53f0\u8d26"),h("small",null,"\u6309\u5b58\u8d27\u3001\u4ed3\u5e93\u3001\u6279\u6b21\u3001\u6570\u91cf\u548c\u6210\u672c\u67e5\u8be2")),h("button",{className:"secondary",onClick:()=>toast("\u5df2\u5bfc\u51fa\u5f53\u524d\u5e93\u5b58\u53f0\u8d26")},"\u5bfc\u51fa\u53f0\u8d26")),
    h("div",{className:"data-table"},
      h("div",{className:"tr th",style:{gridTemplateColumns:".9fr 1.3fr .8fr .7fr .7fr .8fr"}},h("span",null,"\u5b58\u8d27\u7f16\u7801"),h("span",null,"\u5b58\u8d27 / \u4ed3\u5e93"),h("span",null,"\u73b0\u5b58\u6570\u91cf"),h("span",null,"\u5b89\u5168\u5e93\u5b58"),h("span",null,"\u5355\u4f4d\u6210\u672c"),h("span",null,"\u64cd\u4f5c")),
      items.map(x=>h("div",{className:"tr",key:x.id,style:{gridTemplateColumns:".9fr 1.3fr .8fr .7fr .7fr .8fr"}},h("span",null,x.id),h("span",null,h("strong",null,x.name),h("small",null,x.warehouse)),h("span",null,x.book+" \u4ef6"),h("span",null,x.safety+" \u4ef6"),h("span",null,money(x.cost)),h("button",{className:"link",onClick:()=>setSelected({title:"\u5b58\u8d27\u6536\u53d1\u5b58\u660e\u7ec6",data:x})},"\u67e5\u770b\u660e\u7ec6")))
    )
  );
  const doc=docs[tab]; const docPage=doc&&h("article",{className:"panel table-panel"},h("div",{className:"table-tools"},h("div",null,h("strong",null,tab),h("small",null,"\u5355\u636e\u7ecf\u5ba1\u6838\u540e\u66f4\u65b0\u5e93\u5b58\u53f0\u8d26\uff0c\u4f1a\u8ba1\u5f71\u54cd\u6309\u6d41\u7a0b\u8fdb\u5165\u51ed\u8bc1")),h("button",{className:"primary",onClick:()=>toast(`\u5df2\u6253\u5f00${tab}\u65b0\u589e\u8868\u5355`)},"+ \u65b0\u589e\u5355\u636e")),h("div",{className:"data-table"},h("div",{className:"tr th",style:{gridTemplateColumns:"1fr 1.4fr .9fr .8fr .7fr"}},h("span",null,"\u5355\u636e\u7f16\u53f7"),h("span",null,"\u4e1a\u52a1\u7c7b\u578b"),h("span",null,"\u65e5\u671f"),h("span",null,"\u72b6\u6001"),h("span",null,"\u64cd\u4f5c")),h("div",{className:"tr",style:{gridTemplateColumns:"1fr 1.4fr .9fr .8fr .7fr"}},h("span",null,doc[0]),h("span",null,doc[1]),h("span",null,doc[2]),h("span",null,h(Status,{tone:doc[3].includes("\u5f85")?"amber":"green"},doc[3])),h("button",{className:"link",onClick:()=>setSelected({title:tab+"\u8be6\u60c5",data:{id:doc[0],name:doc[1],warehouse:"\u676d\u5dde\u4e3b\u4ed3",book:0,safety:doc[3],cost:0}})},"\u67e5\u770b"))));
  const summary=h("article",{className:"panel"},h("h2",null,"\u6536\u53d1\u5b58\u6c47\u603b"),h("p",null,"\u672c\u671f\u5165\u5e93 12 \u7b14\uff0c\u51fa\u5e93 28 \u7b14\uff0c\u4ed3\u95f4\u8c03\u62e8 3 \u7b14\uff0c\u76d8\u70b9\u5dee\u5f02 1 \u9879\u3002\u652f\u6301\u6309\u4ed3\u5e93\u3001\u5b58\u8d27\u548c\u671f\u95f4\u6c47\u603b\u67e5\u8be2\u3002"),h("div",{className:"summary-strip"},h("div",null,h("span",null,"\u5165\u5e93\u91d1\u989d"),h("strong",null,"\u00a5113,000.00")),h("div",null,h("span",null,"\u51fa\u5e93\u6210\u672c"),h("strong",null,"\u00a598,600.00")),h("div",null,h("span",null,"\u5e93\u5b58\u9884\u8b66"),h("strong",null,"1 \u9879"))));
  const detailModal=selected&&h("div",{className:"asset-modal",onClick:()=>setSelected(null)},h("article",{className:"asset-modal-card",onClick:e=>e.stopPropagation()},h("button",{className:"asset-modal-close",onClick:()=>setSelected(null)},"×"),h("h2",null,selected.title),h("div",{className:"data-table"},[["\u5b58\u8d27\u7f16\u7801",selected.data.id],["\u5b58\u8d27\u540d\u79f0",selected.data.name],["\u4ed3\u5e93",selected.data.warehouse],["\u73b0\u5b58\u6570\u91cf",selected.data.book+" \u4ef6"],["\u5b89\u5168\u5e93\u5b58",selected.data.safety+" \u4ef6"],["\u5355\u4f4d\u6210\u672c",money(selected.data.cost)],["\u5e93\u5b58\u91d1\u989d",money(selected.data.book*selected.data.cost)]].map(row=>h("div",{className:"tr",key:row[0],style:{gridTemplateColumns:".8fr 1.2fr"}},h("span",null,row[0]),h("strong",null,row[1]))))));
  return h(React.Fragment,null,h(PageHeader,{eyebrow:"\u5e93\u5b58\u6838\u7b97",title:"\u5e93\u5b58\u7ba1\u7406",description:"\u8bb0\u5f55\u5165\u5e93\u3001\u51fa\u5e93\u3001\u8c03\u62e8\u4e0e\u76d8\u70b9\uff1b\u5b9e\u65f6\u67e5\u8be2\u6536\u53d1\u5b58\u6c47\u603b\u4e0e\u5b89\u5168\u5e93\u5b58\u9884\u8b66\u3002"}),h("div",{className:"tabs",style:{margin:"18px 0"}},tabs.map(x=>h("button",{key:x,className:tab===x?"active":"",onClick:()=>setTab(x)},x))),tab==="\u5e93\u5b58\u53f0\u8d26"?ledger:tab==="\u6536\u53d1\u5b58\u6c47\u603b"?summary:docPage,detailModal);
}

function AccountingOperationsView({ type, role, toast }) {
  const h=React.createElement;
  const config={
    "opening-balance":{title:"期初余额录入",desc:"按已启用会计科目录入期初余额；保存后自动校验借贷平衡，并提交财务负责人复核。",rows:[["1002 银行存款", "842,660.00", "借"],["1122 应收账款", "384,260.00", "借"],["2202 应付账款", "276,080.00", "贷"],["4104 未分配利润", "950,840.00", "贷"]],action:"保存并校验"},
    "business-entry":{title:"业务录入",desc:role==="出纳"?"仅录入已授权的收款、付款及银行手续费；系统自动带入资金账户并生成待签字凭证。":"录入收入、费用、采购、销售及收付款业务；通过基础校验后自动生成凭证草稿。",rows:[["销售结算", "确认收入 / 应收账款", "¥86,392.18"],["采购入库", "库存商品 / 应付账款", "¥113,000.00"],["费用报销", "管理费用 / 银行存款", "¥860.00"],["客户收款", "银行存款 / 应收账款", "¥180,000.00"],["供应商付款", "应付账款 / 银行存款", "¥76,800.00"]],action:"保存并生成凭证草稿"},
    "asset-register":{title:"固定资产、折旧与库存",desc:"维护固定资产卡片、折旧政策、库存收发存与盘点差异；折旧计提生成凭证草稿后由财务专员复核。",rows:[["固定资产原值", "¥566,600.00", "本期折旧 ¥18,600.00"],["累计折旧", "¥128,400.00", "净值 ¥438,200.00"],["库存商品", "¥2,126,000.00", "待盘点 3 项"]],action:"生成折旧/盘点处理"},
    "accounting-check":{title:"凭证与期间控制",desc:"基础控制：借贷平衡、凭证号唯一、会计期间开放状态。异常凭证不得审核、记账或生成报表。",rows:[["借贷平衡", "1,105 张凭证", "全部平衡"],["凭证号唯一", "2026年7月", "未发现重复"],["会计期间", "2026-07", "开放，结账前可记账"]],action:"执行数据校验"}
  }[type];
  const commitOperation = () => {
    const state = window.__financialCloudData || (window.__financialCloudData = {});
    if (type === "business-entry") {
      const queue = state.prepQueueRecords || (state.prepQueueRecords = []);
      queue.push({id:`ENTRY-${Date.now()}`,sample:"office",state:"pending",date:"2026-07-18",business:"日常业务录入待制证",source:role === "出纳" ? "出纳收付款录入" : "财务专员业务录入",amount:860,risk:"待会计专员填制凭证"});
      window.dispatchEvent(new CustomEvent("financial-data-change", {detail:{action:"business-entry"}}));
    }
    toast(`${config.action}完成：相关数据已写入共享账务数据`);
  };
  return h(React.Fragment, null,
    h(PageHeader, {eyebrow:"日常核算", title:config.title, description:config.desc, action:h("button", {className:"primary", onClick:commitOperation}, config.action)}),
    h("section", {className:"access-notice"},
      h("i", null, "✓"),
      h("span", null,
        h("strong", null, role==="出纳" ? "出纳权限边界" : "操作权限与复核控制"),
        h("small", null, role==="出纳" ? "只能处理本人资金职责范围内、已审批的收付款；不得修改会计科目、期初余额、财务报表或审核凭证。" : "保存、修改与提交复核均记录操作人和时间；审核、反审核及结账按岗位权限执行。")
      )
    ),
    h("article", {className:"panel table-panel"},
      h("div", {className:"table-tools"},
        h("div", null, h("strong", null, "待处理数据")),
        h("div", null, h("button", {className:"secondary", onClick:()=>toast("已保存为草稿，可继续修改")}, "保存草稿"))
      ),
      h("div", {className:"data-table"},
        config.rows.map((r,i)=>h("div", {className:"tr",key:i,style:{gridTemplateColumns:"1.1fr 1fr 1fr .8fr"}},
          h("span",null,h("strong",null,r[0])), h("span",null,r[1]), h("span",null,r[2]),
          h("span",null,h("button",{className:"link",onClick:()=>toast(`已打开 ${r[0]} 详情，可修改后保存`)},"查看/修改"))
        ))
      )
    )
  );
}

function AccountSubjectsView({ toast }) {
  const h = React.createElement;
  const rows = [
    ["1001","库存现金","资产","借","一"],["100101","库存现金—人民币","资产","借","二"],["10010101","库存现金—人民币—基本账户备用金","资产","借","三"],
    ["1002","银行存款","资产","借","一"],["100201","银行存款—人民币","资产","借","二"],["10020101","银行存款—人民币—基本户","资产","借","三"],["10020102","银行存款—人民币—一般户","资产","借","三"],["100202","银行存款—外币","资产","借","二"],
    ["1012","其他货币资金","资产","借","一"],["101201","其他货币资金—支付宝","资产","借","二"],["10120101","其他货币资金—支付宝—平台结算户","资产","借","三"],["101202","其他货币资金—微信支付","资产","借","二"],
    ["1121","交易性金融资产","资产","借","一"],["1122","应收账款","资产","借","一"],["112201","应收账款—电商平台","资产","借","二"],["11220101","应收账款—电商平台—天猫","资产","借","三"],["11220102","应收账款—电商平台—抖音","资产","借","三"],["112202","应收账款—客户","资产","借","二"],
    ["1123","预付账款","资产","借","一"],["1221","其他应收款","资产","借","一"],["1231","坏账准备","资产","贷","一"],["1401","材料采购","资产","借","一"],["1402","在途物资","资产","借","一"],["1403","原材料","资产","借","一"],["1405","库存商品","资产","借","一"],["140501","库存商品—数码类","资产","借","二"],["14050101","库存商品—数码类—耳机","资产","借","三"],["140502","库存商品—美妆个护","资产","借","二"],["1471","存货跌价准备","资产","贷","一"],
    ["1601","固定资产","资产","借","一"],["160101","固定资产—办公设备","资产","借","二"],["16010101","固定资产—办公设备—电脑","资产","借","三"],["1602","累计折旧","资产","贷","一"],["1603","固定资产减值准备","资产","贷","一"],["1701","无形资产","资产","借","一"],["1702","累计摊销","资产","贷","一"],["1801","长期待摊费用","资产","借","一"],
    ["2001","短期借款","负债","贷","一"],["2201","应付票据","负债","贷","一"],["2202","应付账款","负债","贷","一"],["220201","应付账款—商品供应商","负债","贷","二"],["22020101","应付账款—商品供应商—上海云仓","负债","贷","三"],["220202","应付账款—物流供应商","负债","贷","二"],["2203","预收账款","负债","贷","一"],["2211","应付职工薪酬","负债","贷","一"],["221101","应付职工薪酬—工资","负债","贷","二"],["2221","应交税费","负债","贷","一"],["222101","应交税费—应交增值税","负债","贷","二"],["22210101","应交税费—应交增值税—进项税额","负债","贷","三"],["22210102","应交税费—应交增值税—销项税额","负债","贷","三"],["2231","应付利息","负债","贷","一"],["2241","其他应付款","负债","贷","一"],
    ["4001","实收资本（或股本）","权益","贷","一"],["4002","资本公积","权益","贷","一"],["4101","盈余公积","权益","贷","一"],["4103","本年利润","权益","贷","一"],["4104","利润分配","权益","贷","一"],["410401","利润分配—未分配利润","权益","贷","二"],
    ["5001","主营业务收入","损益","贷","一"],["500101","主营业务收入—线上零售","损益","贷","二"],["50010101","主营业务收入—线上零售—天猫","损益","贷","三"],["5002","其他业务收入","损益","贷","一"],["5401","主营业务成本","损益","借","一"],["540101","主营业务成本—商品成本","损益","借","二"],["5402","其他业务成本","损益","借","一"],["5601","营业外支出","损益","借","一"],["5701","所得税费用","损益","借","一"],["6001","销售费用","损益","借","一"],["600101","销售费用—平台服务费","损益","借","二"],["600102","销售费用—推广费","损益","借","二"],["600103","销售费用—物流费","损益","借","二"],["6601","管理费用","损益","借","一"],["660101","管理费用—办公费","损益","借","二"],["6602","财务费用","损益","借","一"],["6701","资产减值损失","损益","借","一"],["6711","营业外收入","损益","贷","一"]
  ];
  const [category, setCategory] = React.useState("全部");
  const [keyword, setKeyword] = React.useState("");
  const categoryMap = {"全部":"", "资产":"资产", "负债":"负债", "所有者权益":"权益", "成本":"成本", "损益":"损益"};
  const filteredRows = rows.filter((r) => (!categoryMap[category] || r[2] === categoryMap[category]) && `${r[0]}${r[1]}`.includes(keyword.trim()));
  const filterTabs = ["全部","资产","负债","所有者权益","成本","损益"];
  return h(React.Fragment, null, h(PageHeader,{eyebrow:"会计科目",title:"会计科目表",description:"依据《企业会计准则》通用科目框架维护企业明细科目；新增、修改与停用均保留变更记录。",action:h("div",null,h("button",{className:"secondary",onClick:()=>toast("请先选择科目后调整其使用状态")},"减少（停用）"),h("button",{className:"primary",onClick:()=>toast("已打开新增会计科目表单")},"+ 增加会计科目"))}),h("section",{className:"summary-strip"},h("div",null,h("span",null,"一级科目"),h("strong",null,"67")),h("div",null,h("span",null,"明细科目"),h("strong",null,"238")),h("div",null,h("span",null,"本期已使用"),h("strong",null,"126")),h("div",null,h("span",null,"已停用"),h("strong",null,"4"))),h("article",{className:"panel table-panel"},h("div",{className:"table-tools"},h("div",{className:"tabs"},filterTabs.map((tab)=>h("button",{key:tab,className:category===tab?"active":"",onClick:()=>setCategory(tab)},tab))),h("div",null,h("input",{placeholder:"搜索科目编码或名称",value:keyword,onChange:(e)=>setKeyword(e.target.value)}))),h("div",{className:"data-table"},h("div",{className:"tr th",style:{gridTemplateColumns:".7fr 1.6fr .8fr .6fr 1fr .8fr"}},h("span",null,"科目编码"),h("span",null,"科目名称"),h("span",null,"类别"),h("span",null,"余额方向"),h("span",null,"使用状态"),h("span",null,"操作")),filteredRows.map((r)=>h("div",{className:"tr",key:r[0],style:{gridTemplateColumns:".7fr 1.6fr .8fr .6fr 1fr .8fr"}},h("span",null,r[0]),h("span",null,h("strong",null,r[1])),h("span",null,r[2]),h("span",null,r[3]),h("span",null,h(Status,{tone:"green"},"启用")),h("span",null,h("button",{className:"link",onClick:()=>toast(`已打开 ${r[1]} 修改表单`)},"修改")))),filteredRows.length===0&&h("div",{className:"tr",style:{gridTemplateColumns:"1fr"}},h("span",null,"未找到符合条件的会计科目")))));
}


function DocumentsView({ role }) {
  const h = React.createElement;
  const [filter, setFilter] = React.useState("all");
  const [keyword, setKeyword] = React.useState("");
  const items = [
    ["数电专票 246120…5281","发票","杭州星芒供应链","税务数字账户","¥113,000.00","票面字段完整 · 查验通过","notice","上海云启科技有限公司 · 2026-07-13"],
    ["天猫结算单 TM-202607-A19","平台结算","上海星芒电商","天猫接口","¥428,631.42","订单及到账全部匹配","good","销售、退款、佣金及运费险 · 486笔"],
    ["招商银行电子回单 755901","银行回单","广州星芒贸易","银企直联","¥86,392.18","与结算单差异 ¥186.40","risk","交易日期 2026-07-12 · 单笔"],
    ["数电专票 246120…7196","发票","成都星芒科技","手工上传","¥22,600.00","识别为固定资产采购 · 94%","good","成都星芒科技有限公司 · 2026-07-11"],
    ["抖音结算单 DY-20260712-0831","平台结算","上海星芒电商","抖音接口","¥86,578.58","定位补贴差异 ¥186.40","risk","佣金、退款及运费险 · 132笔"],
    ["工商银行电子回单 3196","银行回单","上海星芒电商","网银导入","¥186.40","银行已付、企业未付","risk","交易日期 2026-07-11 · 单笔"],
    ["差旅电子普票 2456…1048","发票","杭州星芒供应链","移动端拍照","¥3,842.50","8张票据，缺少主管审批单","risk","张晓明 · 2026-07-10"],
    ["采购订单 PO-202607-1842","采购订单","杭州星芒供应链","采购系统","¥113,000.00","与发票、入库单一致","good","杭州星芒供应链 · 2026-07-09"],
    ["商品入库单 RK-202607-0918","入库单","杭州星芒供应链","WMS接口","¥100,000.00","数量及规格与订单一致","good","杭州星芒供应链 · 2026-07-09"],
    ["付款申请 FK-202607-0138","付款审批","杭州星芒供应链","OA审批","¥113,000.00","申请、合同及收款账户一致","good","杭州星芒供应链 · 2026-07-08"],
    ["员工费用报销单 BX-202607-0124","报销单","广州星芒贸易","费控系统","¥3,260.00","预算、标准及发票均通过","good","广州星芒贸易 · 2026-07-08"],
    ["京东结算单 JD-202607-0715","平台结算","广州星芒贸易","京东接口","¥196,820.30","订单、退款及银行到账匹配","good","佣金、退款及运费险 · 215笔"]
  ];
  const filterLabels = {all:["全部采集资料","除发票、平台结算单和银行回单外，还包括订单、入库单、报销单及付款审批资料。"],invoice:["发票资料","展示数电专票、数电普票等票据及其查验、识别和附件完整性结果。"],platform:["平台结算单","展示天猫、抖音、京东等平台结算批次及订单、退款、费用和到账匹配结果。"],bank:["银行回单","展示银企直联或手工导入的收付款回单，以及与日记账、结算单的匹配结果。"],anomaly:["异常资料","跨类别汇总金额差异、未达账项、缺少附件和待确认原因等异常。"]};
  const filtered = items.filter(r => {
    if (filter === "invoice" && r[1] !== "发票") return false;
    if (filter === "platform" && r[1] !== "平台结算") return false;
    if (filter === "bank" && r[1] !== "银行回单") return false;
    if (filter === "anomaly" && r[6] !== "risk") return false;
    return !keyword || r.some(c => String(c).includes(keyword));
  });
  const steps = [
    {n:"1", title:"资料上传", desc:"扫描 / PDF / Excel / OFD"},
    {n:"2", title:"AI识别", desc:"字段提取与主体判断"},
    {n:"3", title:"原始凭证", desc:"业务分类与附件归档"},
    {n:"4", title:"批量制证", desc:"规则校验后生成"}
  ];
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "SMART CAPTURE", title: "智能采集", description: "扫描原始单据，导入发票、平台账单、银行流水和业务附件。", action: h("button", { className: "capture-upload-btn" }, "＋ 扫描或导入") }),
    h("div", { className: "capture-steps" },
      steps.map((s, idx) => h(React.Fragment, { key: s.n },
        h("div", { className: idx === 0 ? "capture-step" : "capture-step future" },
          h("i", null, s.n),
          h("div", null, h("strong", null, s.title), h("small", null, s.desc))
        ),
        idx < steps.length - 1 && h("span", { className: "capture-arrow" }, "→")
      ))
    ),
    h("article", { className: "panel table-panel" },
      h("div", { className: "table-tools" },
        h("div", { className: "capture-tabs" }, [{k:"all",l:"全部 1,284"},{k:"invoice",l:"发票 628"},{k:"platform",l:"平台结算单 342"},{k:"bank",l:"银行回单 296"},{k:"anomaly",l:"异常 18"}].map(t => h("button", { key: t.k, className: filter === t.k ? "active" : "", onClick: () => setFilter(t.k) }, t.l))),
        h("div", null, h("input", { placeholder: "搜索单号、供应商、平台或金额", value: keyword, onChange: e => setKeyword(e.target.value), style: { width: 240 } }))
      ),
      h("div", { style: { padding: "0 18px", borderBottom: "1px solid #edf1f5", display: "flex", justifyContent: "space-between", height: 42, alignItems: "center" } },
        h("div", null, h("strong", { style: { fontSize: 11 } }, filterLabels[filter][0]), h("small", { style: { display: "block", color: "#8b96a5", fontSize: 9, marginTop: 2 } }, filterLabels[filter][1])),
        h("b", { style: { fontSize: 9, color: "#246bfd" } }, "展示 ", filtered.length, " 条示例")
      ),
      h("div", { className: "data-table", style: { overflow: "auto" } },
        h("div", { className: "tr th", style: { gridTemplateColumns: "1.6fr .75fr 1fr .85fr .9fr 1.25fr .7fr", minWidth: 1080 } },
          h("span", null, "资料名称"), h("span", null, "资料类别"), h("span", null, "所属公司"), h("span", null, "采集来源"), h("span", null, "金额"), h("span", null, "识别 / 匹配结果"), h("span", null, "操作")
        ),
        filtered.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: "1.6fr .75fr 1fr .85fr .9fr 1.25fr .7fr", minWidth: 1080 } },
          h("span", null, h("strong", { style: { fontSize: 10 } }, r[0]), h("small", { style: { display: "block", color: "#8b96a5", fontSize: 8, marginTop: 3 } }, r[7])),
          h("span", null, h("span", { style: { display: "inline-block", padding: "3px 6px", borderRadius: 6, fontSize: 9, fontWeight: 700, background: r[1]==="发票"?"#fff0ed":r[1]==="平台结算"?"#eeeaff":r[1]==="银行回单"?"#e8f3ff":"#eef6ee", color: r[1]==="发票"?"#b94f39":r[1]==="平台结算"?"#5a4ccd":r[1]==="银行回单"?"#286cae":"#367a49" } }, r[1])),
          h("span", null, r[2]),
          h("span", null, h("span", { style: { fontSize: 9, background: "#f2f3f6", padding: "3px 6px", borderRadius: 5 } }, r[3])),
          h("span", null, r[4]), h("span", null, h("small", { style: { fontSize: 9 } }, r[5])),
          h("span", null, h("button", { className: "link", style: { fontSize: 9 } }, "查看原件"))
        )),
        filtered.length === 0 && h("div", { className: "tr", style: { gridTemplateColumns: "1fr" } }, h("span", { style: { textAlign: "center", padding: 32, color: "#8b96a5" } }, "没有符合当前筛选条件的采集资料"))
      )
    )
  );
}
function SourceVoucherView({ role }) {
  const h = React.createElement;
  const [view, setView] = React.useState("list");
  const [selectedId, setSelectedId] = React.useState("YSPZ-202607-00128");
  const rows = [
    ["YSPZ-202607-00128","供应商采购业务资料包","2026-07-13","采购蓝牙耳机并验收入库","¥113,000.00","数电专票＋采购订单＋入库单","good"],
    ["YSPZ-202607-00129","平台结算收款资料包","2026-07-12","收到抖音平台结算款","¥86,392.18","平台结算单＋银行电子回单","notice"],
    ["YSPZ-202607-00130","物流服务费资料包","2026-07-11","电商订单仓储配送服务","¥4,280.00","数电发票＋物流服务对账单","good"],
    ["YSPZ-202607-00131","办公设备采购资料包","2026-07-11","购入办公电脑并完成验收","¥22,600.00","数电专票＋采购订单＋验收单","good"],
    ["YSPZ-202607-00132","员工差旅报销资料包","2026-07-10","员工参加平台招商会议差旅","¥3,842.50","报销单＋行程单＋8张票据","risk"]
  ];
  const selectedRow = rows.find(r => r[0] === selectedId) || rows[0];

  const renderList = () => h(React.Fragment, null,
    h(PageHeader, { eyebrow: "SOURCE VOUCHERS", title: "原始凭证", description: "查看原始凭证及附件证据，重点复核异常、大额和高风险业务，不代替会计专员日常制证。" }),
    h("section", { className: "sv-metrics-2x2" },
      [{l:"本期待处理",v:"6",n:"原始凭证"},{l:"识别准确率",v:"97.8%",n:"关键金额100%"},{l:"待补充附件",v:"2",n:"审批单或回单",t:"red"},{l:"待人工复核",v:"6",n:"核对业务事实与原件"}].map(s =>
        h("div", { key: s.l, className: "sv-metric-card" },
          h("span", null, s.l),
          h("strong", { className: s.t === "red" ? "red" : "" }, s.v),
          h("small", null, s.n)
        )
      )
    ),
    h("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14, padding: "13px 16px", border: "1px solid #d7e1ef", borderRadius: 10, background: "#f4f8fd", color: "#52667d", fontSize: 11 } },
      h("span", { style: { flex: "none", padding: "5px 8px", borderRadius: 6, background: "#e1ebf7", color: "#365c83", fontWeight: 700 } }, "原始凭证范围"),
      h("p", { style: { margin: 0, fontSize: 11, lineHeight: 1.6 } }, "本页只呈现业务发生时形成或取得的原始单据及其扫描识别结果，不显示会计科目、借贷方向或会计分录。会计处理在复核通过后的\"凭证填制\"模块完成。")
    ),
    h("article", { className: "panel table-panel", style: { overflow: "auto" } },
      h("div", { className: "data-table", style: { minWidth: 1180 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".4fr 1.6fr .8fr 1.4fr .8fr 1.4fr .7fr .6fr" } },
          h("span", null, h("input", { type: "checkbox", defaultChecked: true, style: { width: 14, height: 14 } })),
          h("span", null, "原始凭证"), h("span", null, "业务日期"), h("span", null, "业务事项"),
          h("span", null, "金额"), h("span", null, "所含原始单据"), h("span", null, "风险"), h("span", null, "操作")
        ),
        rows.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".4fr 1.6fr .8fr 1.4fr .8fr 1.4fr .7fr .6fr", background: selectedId === r[0] ? "#f5f3ff" : "", cursor: "pointer" }, onClick: () => setSelectedId(r[0]) },
          h("span", null, h("input", { type: "checkbox", defaultChecked: r[6] !== "risk", style: { width: 14, height: 14 } })),
          h("span", null, h("strong", { style: { fontSize: 11 } }, r[0]), h("small", { style: { display: "block", color: "#8b96a5", fontSize: 9 } }, r[1])),
          h("span", null, r[2]), h("span", null, r[3]), h("span", null, r[4]), h("span", null, h("small", { style: { fontSize: 9 } }, r[5])),
          h("span", null, h(Status, { tone: r[6] === "good" ? "green" : r[6] === "notice" ? "amber" : "red" }, r[6] === "good" ? "资料完整" : r[6] === "notice" ? "补贴待确认" : "缺主管审批")),
          h("span", null, h("button", { className: "link", style: { fontSize: 10 }, onClick: (e) => { e.stopPropagation(); setSelectedId(r[0]); setView("detail"); } }, "查看详情"))
        ))
      )
    )
  );

  const renderDetail = () => {
    const docs = [
      { num: 1, title: "增值税专用发票", sub: "税务数字账户下载 · OFD/XML/PDF", status: "已查验" },
      { num: 2, title: "采购订单", sub: "采购系统原始订单", status: "已审批" },
      { num: 3, title: "商品入库单", sub: "WMS原始入库记录", status: "已验收" }
    ];
    return h(React.Fragment, null,
      h("button", { className: "sv-back-btn", onClick: () => setView("list") }, "‹ 返回原始凭证列表"),
      h("div", { className: "sv-detail-top" },
        h(PageHeader, { eyebrow: "ORIGINAL DOCUMENT DETAILS", title: `${selectedRow[0]} · ${selectedRow[3]}`, description: "展示业务事实、实际原始单据和复核记录，不包含会计科目及借贷分录。" }),
        h("div", { className: "sv-detail-amount" },
          h("strong", null, selectedRow[4]),
          h(Status, { tone: "green" }, "资料完整，可提交复核")
        )
      ),
      h("div", { className: "sv-info-grid" },
        h("div", { className: "sv-info-item" }, h("label", null, "业务日期"), h("strong", null, selectedRow[2])),
        h("div", { className: "sv-info-item" }, h("label", null, "业务主体"), h("strong", null, "杭州星芒供应链有限公司")),
        h("div", { className: "sv-info-item" }, h("label", null, "交易对方 / 报销人"), h("strong", null, "上海云仓科技有限公司")),
        h("div", { className: "sv-info-item" }, h("label", null, "经办人与部门"), h("strong", null, "王采购 · 采购部"))
      ),
      h("section", { className: "sv-section" },
        h("h3", null, "业务事实与关键字段"),
        h("div", { className: "sv-field-row" },
          h("label", null, "采购内容"), h("strong", null, "X1蓝牙耳机 1,000件"),
          h("label", null, "交货地点"), h("span", null, "杭州云仓")
        ),
        h("div", { className: "sv-field-row" },
          h("label", null, "合同 / 订单"), h("strong", null, "PO-202607-1842"),
          h("label", null, "验收入库"), h("span", null, "RK-202607-0918 · 实收1,000件")
        ),
        h("div", { className: "sv-field-row" },
          h("label", null, "发票号码"), h("strong", null, "26311000000000005281"),
          h("label", null, "价税合计"), h("span", null, selectedRow[4])
        )
      ),
      h("section", { className: "sv-section" },
        h("h3", null, "单据之间的核对结果"),
        h("div", { className: "sv-check-list" },
          ["发票购销双方与订单一致", "发票货物名称、数量与入库单一致", "订单含税金额与发票价税合计一致", "入库单由仓管员和验收人签字"].map((t, i) => h("div", { key: i, className: "sv-check-item" }, h("i", null, "✓"), t))
        )
      ),
      h("div", { className: "sv-risk-box" },
        h("h4", null, "风险 / 待办"),
        h("p", null, "未发现重复单据或关键字段差异")
      ),
      h("section", { className: "sv-section" },
        h("div", { className: "sv-docs-header" },
          h("h3", null, "所附原始单据"),
          h("span", { className: "count" }, "3 份")
        ),
        h("p", { style: { margin: "-8px 0 14px", fontSize: 10, color: "#8b96a5" } }, "点击“查看原件”打开对应单据；系统绘制的预览用于原型演示，生产环境应保存并打开真实OFD、PDF、XML、图片或业务系统原文件。"),
        h("div", { className: "sv-docs-grid" },
          docs.map((d, i) => h("div", { key: i, className: "sv-doc-card" },
            h("i", { className: "sv-doc-num" }, d.num),
            h("div", { className: "sv-doc-body" },
              h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 } },
                h("h4", null, d.title),
                h("span", { className: "doc-status" }, d.status)
              ),
              h("p", null, d.sub),
              h("button", { className: "sv-doc-action" }, "查看原件")
            )
          ))
        )
      ),
      h("div", { className: "sv-footer-note" },
        h("strong", null, "本页不形成会计分录"),
        h("p", null, "复核通过后，系统仅把这些业务事实和原始单据传递到“凭证填制”模块，由会计专员确定摘要、会计科目和借贷金额。")
      )
    );
  };

  return view === "detail" ? renderDetail() : renderList();
}

function CashManagementView({ role }) {
  const h = React.createElement;
  const payRows = [
    ["FK-202607-0138","上海云仓科技","招行 6225••••917Q_户名—查","招行基本户 8888","¥113,000.00","三级审批齐全 / 合同、订单、发票资料可查备","余额充足 / 本单中需要支付","待付款","","查看依据"],
    ["FK-202607-0142","周晓敏","工行 6212••••1048_本人户","工行一般户 6621","¥3,842.50","缺主管审批 / 系统已阻断支付","余额充足","禁止付款","","查看依据"],
    ["FK-202607-0145","迅捷物流有限公司","建行 6217••••2036_白名单账户","招行基本户 8888","¥12,800.00","审批齐全 / 余额及对账单完整","接近单日限额","待审批提醒","","查看依据"]
  ];
  const recvRows = [
    ["755901 · 07-12","抖音支付科技","平台结算批次 DY-20260712-0831","招行基本户 8888","¥86,392.18","已匹配结算单","notice"],
    ["IN2026071506 · 07-15","杭州远海贸易","销售订单 SO-202607-0268","工行一般户 6621","¥48,200.00","待核对客户","notice"]
  ];
  const [payTab, setPayTab] = React.useState("pending");
  const steps = [
    {n:1,t:"接收已审批任务",d:"不录入则无法后续操作"},
    {n:2,t:"付款前核验",d:"账户、金额、限额、余额"},
    {n:3,t:"执行付款",d:"网银/电汇直联/异常现金"},
    {n:4,t:"回单与移交",d:"上传回单、登记日记账、移交会计"},
    {n:5,t:"资金凭证签字",d:"仅含1001/ 1002科目的凭证"}
  ];
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "CASH & PAYMENT OPERATIONS", title: "资金收付", description: "监管大额及异常资金支付授权、查看付款证据和审计轨迹；会计主管不代替出纳执行网银付款。", action: h("button", { className: "primary", style: { background: "#7c5cfc", border: "none", borderRadius: 8, padding: "8px 18px", fontSize: 11 } }, "查核大额支付授权") }),
    h("div", { style: { display: "flex", gap: 12, padding: "13px 16px", marginBottom: 14, border: "1px solid #cfe2ef", borderRadius: 10, background: "#edf7fd", color: "#456b82", fontSize: 11, lineHeight: 1.7 } },
      h("span", { style: { flex: "none", background: "#d6ebf7", color: "#276485", borderRadius: 7, padding: "6px 9px", fontWeight: 700 } }, "岗位边界"),
      h("p", { style: { margin: 0 } }, h("strong", null, "业务部门/审批人："), "确认业务发生、预算和付款授权；", h("strong", null, "出纳："), "核对支付指令、收款账户、金额、审批链和资金余额并执行收付；", h("strong", null, "会计专员："), "根据回单及原始凭证制证；", h("strong", null, "会计主管："), "监督授权与异常资金事项。出纳不确定费用归属和会计科目。")
    ),
    h("section", { className: "summary-strip", style: { gridTemplateColumns: "repeat(4,1fr)" } },
      [{l:"可用银行余额",v:"\u00a52,397,212.53",n:"3个账户 \u00b7 已扣除冻结资金"},{l:"待付款任务",v:"3 \u7b14",n:"合计 \u00a5129,642.50"},{l:"待确认收款",v:"2 \u7b14",n:"合计 \u00a5134,592.18"},{l:"待移交回单",v:"1 \u7b14",n:"付款后当日移交"}].map(s => h("div", { key: s.l }, h("span", null, s.l), h("strong", null, s.v), h("small", { style: { display: "block", color: "#8b96a5", fontSize: 9 } }, s.n)))
    ),
    /* 流程步骤条 */
    h("div", { style: { display: "flex", alignItems: "flex-start", gap: 0, marginBottom: 16, padding: "14px 20px", background: "#fff", borderRadius: 10, overflow: "hidden" } },
      steps.map((st, i) => h(React.Fragment, { key: i },
        h("div", { style: { display: "flex", alignItems: "center", gap: 10, flex: "0 0 auto", minWidth: 130 } },
          h("span", { style: { display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: "50%", fontWeight: 700, fontSize: 11, flex: "none",
            background: i === 0 ? "#e8f5e9" : i === 1 ? "#7c5cfc" : "#f0eff7",
            color: i === 0 ? "#2e7d32" : i === 1 ? "#fff" : "#6254d9"
          } }, st.n),
          h("div", null,
            h("b", { style: { display: "block", fontSize: 11, color: "#333" } }, st.t),
            h("small", { style: { display: "block", fontSize: 8.5, color: "#999", marginTop: 1 } }, st.d)
          )
        ),
        i < steps.length - 1 ? h("div", { style: { flex: 1, alignSelf: "center", height: 1, background: "#e0e0e0", marginTop: -12, minWidth: 30 } }) : null
      ))
    ),
    /* ===== 付款任务 ===== */
    h("article", { className: "panel table-panel", style: { overflow: "auto", marginBottom: 14 } },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "14px 16px" } },
        h("div", null,
          h("h2", { style: { margin: "0 0 4px", fontSize: 15 } }, "付款任务"),
          h("p", { style: { margin: 0, color: "#8b96a5", fontSize: 10.5 } }, "任务来自费控 / 采购 / OA审批，不以扫描发票本身作为付款指令。")
        ),
        h("div", { style: { display: "flex", gap: 6, flex: "none" } },
          [{k:"pending",l:"待处理",v:3},{k:"processing",l:"处理中",v:1},{k:"done",l:"已完成",v:42}].map(t =>
            h("button", { key: t.k, onClick: () => setPayTab(t.k), style: {
              padding: "4px 12px", borderRadius: 6, fontSize: 10, cursor: "pointer", border: payTab === t.k ? "none" : "1px solid #e0e0e0",
              background: payTab === t.k ? "#333" : "#fff", color: payTab === t.k ? "#fff" : "#666"
            } }, t.l, " ", h("b", null, t.v))
          )
        )
      )
      ),
      h("div", { className: "data-table", style: { minWidth: 1100 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".8fr 1.3fr 1fr .9fr .9fr 1.4fr .9fr .7fr .7fr .6fr" } },
          h("span", null, "付款凭证号"), h("span", null, "收款单位 / 客户"), h("span", null, "付款账户"),
          h("span", null, "金额"), h("span", null, "审批与资料"), h("span", null, "资金检查"),
          h("span", null, "付款状态"), h("span", null, "回单移交"), h("span", null, "操作")
        ),
        payRows.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".8fr 1.3fr 1fr .9fr .9fr 1.4fr .9fr .7fr .7fr .6fr" } },
          h("span", null, h("strong", { style: { fontSize: 10 } }, r[0]), h("br", null), h("small", { style: { fontSize: 8.5, color: "#999" } }, r[9] || "")),
          h("span", null, h("strong", null, r[1]), h("br", null), h("small", { style: { fontSize: 8.5, color: "#999" } }, r[2])),
          h("span", null, r[3]),
          h("span", null, h("strong", { style: { fontSize: 11 } }, r[4])),
          h("span", null, ...r[5].split("\n").map((line, li) => h("div", { key: li }, h(Status, { tone: line.includes("缺") || line.includes("系统") ? "red" : "green" }, line)))),
          h("span", null, ...r[6].split("\n").map((line, li) => h("div", { key: li }, h(Status, { tone: line.includes("禁止") || line.includes("限额") ? "amber" : "green" }, line)))),
          h("span", null, r[7] ? h(Status, { tone: r[7].includes("禁止") ? "red" : r[7].includes("待") ? "amber" : "green" }, r[7]) : ""),
          h("span", null, r[8] || "\u2014\u2014"),
          h("span", null, h("button", { className: "link", style: { fontSize: 9, color: "#7c5cfc", fontWeight: 600 } }, "查看依据"))
        ))
    ),
    /* ===== 收款确认与回单归集 ===== */
    h("article", { className: "panel table-panel", style: { overflow: "auto", marginBottom: 14 } },
      h("div", { className: "panel-title", style: { padding: "14px 16px" } },
        h("div", null, h("h2", null, "收款确认与回单归集"), h("p", null, "以银行实际到账为准，关联客户、平台结算或其他收款业务后移交会计。"))
      ),
      h("div", { className: "data-table", style: { minWidth: 1100 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".9fr 1.2fr 1.3fr .9fr .9fr .8fr .8fr .7fr .6fr" } },
          h("span", null, "银行流水号"), h("span", null, "付款方 / 业务来源"), h("span", null, "收款客户"),
          h("span", null, "到账金额"), h("span", null, "自动匹配"), h("span", null, "处理状态"), h("span", null, "操作")
        ),
        recvRows.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".9fr 1.2fr 1.3fr .9fr .9fr .8fr .8fr .7fr .6fr" } },
          h("span", null, h("strong", { style: { fontSize: 10 } }, r[0]), h("br", null), h("small", { style: { fontSize: 8.5, color: "#999" } }, i === 0 ? "保证金退款或已用电电子回单" : "客户来款")),
          h("span", null, h("strong", null, r[1]), h("br", null), h("small", { style: { fontSize: 8.5, color: "#999" } }, r[2])),
          h("span", null, r[3]),
          h("span", null, h("strong", { style: { fontSize: 11 } }, r[4])),
          h("span", null, h(Status, { tone: r[5].includes("匹配") ? "green" : "amber" }, r[5])),
          h("span", null, h(Status, { tone: "amber" }, r[6])),
          h("span", null, h(Status, { tone: "amber" }, i === 0 ? "待确认入账" : "待确认入账")),
          h("span", null, h("button", { className: "link", style: { fontSize: 9, color: "#7c5cfc", fontWeight: 600 } }, "查看流水"))
        ))
      )
    ),
    /* 底部提示 */
    h("div", { style: { display: "flex", gap: 12, padding: "12px 16px", background: "#eef6ff", border: "1px solid #cde4f5", borderRadius: 10, color: "#456b82", fontSize: 10.5, lineHeight: 1.7 } },
      h("b", null, "票据控制："),
      h("p", { style: { margin: 0 } }, "章款不完整、收款账户不一致、重复付、金额不足或超额度权限时禁止付款；付款完成后必须保留银行交易流水号或电子回单，并形成不可删除的移交记录。")
    )
  );
}
function VoucherView({ role }) {
  const h = React.createElement;
  const cashierRows = [
    ["收字128号","2026-07-12","收到抖音平台结算款","借：100201 银行存款 / 贷：112202 应收抖音平台款","¥86,392.18","已审核","已到账"],
    ["付字138号","2026-07-13","支付上海云仓采购货款","借：220201 应付商品供应商 / 贷：100201 银行存款","¥113,000.00","已审核","已支付"],
    ["付字021号","2026-07-10","支付零星办公费用","借：660201 管理费用—办公费 / 贷：100101 库存现金","¥860.00","已审核","已支付"]
  ];
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "VOUCHER PREPARATION", title: "凭证填制", description: "AI先形成全部凭证信息；会计专员查看、修改并确认后，才生成正式凭证编号。", action: h("div", null, h("button", { className: "secondary" }, "＋ 增加凭证"), h("button", { className: "secondary" }, "批量生成"), h("button", { className: "primary" }, "生成凭证")) }),
    h("section", { className: "summary-strip" }, [{l:"待填制",v:"6张"},{l:"填制中",v:"1张"},{l:"退回修改",v:"2张"},{l:"本月已生成",v:"1,105张"}].map(s => h("div", { key: s.l }, h("span", null, s.l), h("strong", null, s.v)))),
    h("article", { className: "panel table-panel", style: { overflow: "auto", marginBottom: 14 } },
      h("div", { className: "panel-title", style: { padding: "14px 16px" } }, h("div", null, h("h2", null, "会计专员制证工作队列"), h("p", null, "按纵向明细表展示全部任务；\"待填制\"可勾选业务后批量生成，生成正式凭证后转入主管\"待审核\"。"))),
      h("div", { className: "data-table", style: { minWidth: 1180 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".3fr .4fr 1.3fr .8fr 1fr 1fr .8fr 1fr .7fr .7fr" } },
          h("span", null, h("input", { type: "checkbox", style: { width: 14, height: 14 } })), h("span", null, "#"), h("span", null, "原始凭证号"), h("span", null, "业务日期"), h("span", null, "业务事项"), h("span", null, "原始资料"), h("span", null, "金额"), h("span", null, "风险"), h("span", null, "状态"), h("span", null, "操作")
        ),
        [["YSPZ-00128","2026-07-13","采购蓝牙耳机入库","发票+采购订单+入库单","¥113,000.00","资料完整","notice"],["YSPZ-00129","2026-07-12","收到抖音平台结算款","平台结算单+银行回单","¥86,392.18","补贴待确认","notice"],["YSPZ-00130","2026-07-11","仓储配送服务","发票+对账单","¥4,280.00","无异常","good"],["YSPZ-00131","2026-07-11","购入办公电脑","发票+采购订单+验收单","¥22,600.00","无异常","good"],["YSPZ-00132","2026-07-10","员工差旅报销","报销单+行程单+8张票据","¥3,842.50","缺主管审批","risk"]].map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".3fr .4fr 1.3fr .8fr 1fr 1fr .8fr 1fr .7fr .7fr" } },
          h("span", null, h("input", { type: "checkbox", style: { width: 14, height: 14 }, defaultChecked: r[6] !== "risk" })), h("span", null, i + 1), h("span", null, h("strong", { style: { fontSize: 10 } }, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, h("small", { style: { fontSize: 9 } }, r[3])), h("span", null, r[4]), h("span", null, h(Status, { tone: r[6] === "good" ? "green" : r[6] === "notice" ? "amber" : "red" }, r[5])), h("span", null, h(Status, { tone: r[6] === "good" ? "green" : "amber" }, r[6] === "good" ? "可生成" : "待填制")), h("span", null, h("button", { className: "link", style: { fontSize: 9 } }, "填制"))
        ))
      )
    ),
    h("article", { className: "panel table-panel", style: { overflow: "auto" } },
      h("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", marginBottom: 12, background: "#eaf6ff", border: "1px solid #cce4f5", borderRadius: 10 } },
        h("span", { style: { width: 36, height: 36, display: "grid", placeItems: "center", background: "#398ac4", color: "#fff", borderRadius: 9, fontWeight: 800, flex: "none" } }, "签"),
        h("div", null, h("strong", { style: { display: "block", fontSize: 11 } }, "出纳签字范围"), h("small", { style: { display: "block", color: "#557d99", fontSize: 9 } }, "仅显示含1001库存现金或1002银行存款科目的收款、付款记账凭证。出纳签字确认资金收付信息，不等同于会计主管审核。"))
      ),
      h("div", { className: "data-table", style: { minWidth: 1150 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".3fr 1fr .8fr 1.3fr 1.5fr .8fr .6fr .7fr .7fr" } },
          h("span", null, h("input", { type: "checkbox", style: { width: 14, height: 14 } })), h("span", null, "凭证字号"), h("span", null, "日期"), h("span", null, "摘要"), h("span", null, "资金分录"), h("span", null, "金额"), h("span", null, "审核"), h("span", null, "收付状态"), h("span", null, "签字")
        ),
        cashierRows.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".3fr 1fr .8fr 1.3fr 1.5fr .8fr .6fr .7fr .7fr" } },
          h("span", null, h("input", { type: "checkbox", style: { width: 14, height: 14 } })), h("span", null, h("strong", { style: { fontSize: 10 } }, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, h("small", { style: { fontSize: 9 } }, r[3])), h("span", null, r[4]), h("span", null, h(Status, { tone: "green" }, r[5])), h("span", null, h(Status, { tone: "green" }, r[6])), h("span", null, h("button", { className: "primary small" }, "出纳签字"))
        ))
      )
    )
  );
}

function VoucherOrganizeView({ role }) {
  const h = React.createElement;
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "VOUCHER ARRANGEMENT", title: "整理凭证", description: "按用友 U8 的处理逻辑，删除当前期间已作废、未审核且未记账的凭证，并可将剩余未记账凭证重新连续编号。", action: h("button", { className: "primary" }, "执行凭证整理") }),
    h("article", { className: "panel", style: { display: "flex", gap: 14, alignItems: "end", padding: "14px 16px", marginBottom: 14 } },
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 180 } }, "会计期间", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "2026年7月"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 260 } }, "整理选项", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "删除作废凭证并整理断号"), h("option", null, "仅删除作废凭证，不整理断号"))),
      h("span", { style: { fontSize: 9, color: "#8b96a5" } }, "仅会计专员可操作")
    ),
    h("article", { className: "panel table-panel" },
      h("div", { className: "panel-title", style: { padding: "14px 16px" } }, h("div", null, h("h2", null, "作废凭证清单"), h("p", null, "仅显示已作废、未审核、未记账的凭证；整理后将从当前期间凭证库移除。"))),
      h("div", { className: "data-table" },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".3fr 1.2fr .8fr 1.5fr .9fr 1fr" } }, h("span", null, "选择"), h("span", null, "原凭证字号"), h("span", null, "日期"), h("span", null, "摘要"), h("span", null, "作废状态"), h("span", null, "操作")),
        [["记字138号","2026-07-13","采购蓝牙耳机入库","¥113,000.00"],["转字066号","2026-07-12","平台服务费暂估","¥6,800.00"]].map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".3fr 1.2fr .8fr 1.5fr .9fr 1fr" } },
          h("span", null, h("input", { type: "checkbox", defaultChecked: true, style: { width: 14, height: 14 } })), h("span", null, h("strong", { style: { fontSize: 10 } }, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, h(Status, { tone: "red" }, "已作废")), h("span", null, "等待凭证整理")
        ))
      )
    )
  );
}

function VoucherVoidView({ role }) {
  const h = React.createElement;
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "VOUCHER VOID", title: "作废凭证", description: "仅可作废未记账且未结账期间的凭证。作废不删除原始记录，须保留作废原因、操作人和审计轨迹。", action: h("button", { className: "secondary", style: { border: "1px solid #f2c7c7", background: "#fff6f6", color: "#c84646" } }, "作废当前凭证") }),
    h("article", { className: "panel", style: { display: "flex", gap: 14, alignItems: "end", padding: "14px 16px", marginBottom: 14 } },
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 150 } }, "会计期间", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "2026年7月"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 150 } }, "凭证状态", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "待审核"))),
      h("span", { style: { fontSize: 9, color: "#8b96a5" } }, "已审核凭证须先由财务负责人反审核")
    ),
    h("article", { className: "panel table-panel" },
      h("div", { className: "panel-title", style: { padding: "14px 16px" } }, h("div", null, h("h2", null, "可作废凭证"), h("p", null, "选择一张待审核凭证执行作废；已作废凭证不再参与记账、报表和审核。"))),
      h("div", { className: "data-table" },
        h("div", { className: "tr th", style: { gridTemplateColumns: "1.2fr .8fr 1.5fr .9fr .8fr .9fr" } }, h("span", null, "凭证字号"), h("span", null, "日期"), h("span", null, "摘要"), h("span", null, "金额"), h("span", null, "状态"), h("span", null, "操作")),
        [["记字138号","2026-07-13","采购蓝牙耳机入库","¥113,000.00"],["转字066号","2026-07-12","平台服务费暂估","¥6,800.00"]].map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: "1.2fr .8fr 1.5fr .9fr .8fr .9fr" } },
          h("span", null, h("strong", { style: { fontSize: 10 } }, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, r[3]), h("span", null, h(Status, { tone: "amber" }, "待审核")), h("span", null, h("button", { className: "link", style: { fontSize: 9, color: "#c84646" } }, "作废此凭证"))
        ))
      )
    )
  );
}

function VoucherQueryView({ role }) {
  const h = React.createElement;
  const [tab, setTab] = React.useState("pending");
  const [selected, setSelected] = React.useState([]);
  const [detail, setDetail] = React.useState(null);
  const canReview = role === "财务负责人";

  const allRows = [
    {no:"转字138号",date:"2026-07-13",summary:"采购蓝牙耳机验收入库",source:"发票+采购订单+入库单",maker:"周会计",amount:"¥113,000.00",status:"pending",supplier:"杭州星杰供应链",entries:[{summary:"采购蓝牙耳机验收入库",subject:"140501 库存商品—3C数码",debit:"100,000.00",credit:""},{summary:"采购蓝牙耳机验收入库",subject:"22210101 应交增值税—进项税额",debit:"13,000.00",credit:""},{summary:"采购蓝牙耳机验收入库",subject:"220201 应付账款—商品供应商",debit:"",credit:"113,000.00"}],attachments:[{type:"发票",desc:"已识别·附件已归档"},{type:"采购订单",desc:"已识别·附件已归档"},{type:"入库单",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥113,000.00",tax:"13,000.00",rate:"13%",vendor:"上海云云"},sourceNo:"YSPZ-202607-00128",match:"97%"},
    {no:"转字139号",date:"2026-07-13",summary:"购入办公电脑并验收",source:"发票+验收单",maker:"周会计",amount:"¥22,600.00",status:"pending",supplier:"成都蓝芯科技",entries:[{summary:"购入办公电脑并验收",subject:"160101 固定资产—电子设备",debit:"20,000.00",credit:""},{summary:"购入办公电脑并验收",subject:"22210101 应交增值税—进项税额",debit:"2,600.00",credit:""},{summary:"购入办公电脑并验收",subject:"220201 应付账款—商品供应商",debit:"",credit:"22,600.00"}],attachments:[{type:"发票",desc:"已识别·附件已归档"},{type:"验收单",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥22,600.00",tax:"2,600.00",rate:"13%",vendor:"成都蓝芯科技"},sourceNo:"YSPZ-202607-00129",match:"100%"},
    {no:"转字140号",date:"2026-07-13",summary:"确认销售物流服务费",source:"结算单",maker:"周会计",amount:"¥8,500.00",status:"pending",supplier:"迅达物流",entries:[{summary:"确认销售物流服务费",subject:"660209 销售费用—物流费",debit:"8,500.00",credit:""},{summary:"确认销售物流服务费",subject:"220201 应付账款—商品供应商",debit:"",credit:"8,500.00"}],attachments:[{type:"结算单",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥8,500.00",tax:"—",rate:"—",vendor:"迅达物流"},sourceNo:"YSPZ-202607-00130",match:"100%"},
    {no:"收字128号",date:"2026-07-12",summary:"收到抖音平台结算款",source:"平台结算单+银行回单",maker:"陈出纳",amount:"¥86,392.18",status:"reviewed",supplier:"抖音电商",entries:[{summary:"收到抖音平台结算款",subject:"100201 银行存款",debit:"86,392.18",credit:""},{summary:"收到抖音平台结算款",subject:"112202 应收抖音平台款",debit:"",credit:"86,392.18"}],attachments:[{type:"平台结算单",desc:"已识别·附件已归档"},{type:"银行回单",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥86,392.18",tax:"—",rate:"—",vendor:"抖音电商"},sourceNo:"YSPZ-202607-00120",match:"100%"},
    {no:"付字209号",date:"2026-07-10",summary:"支付供应商货款",source:"付款审批",maker:"陈出纳",amount:"¥10,000.00",status:"reviewed",supplier:"华南包装材料",entries:[{summary:"支付供应商货款",subject:"220201 应付账款—商品供应商",debit:"10,000.00",credit:""},{summary:"支付供应商货款",subject:"100201 银行存款",debit:"",credit:"10,000.00"}],attachments:[{type:"付款审批",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥10,000.00",tax:"—",rate:"—",vendor:"华南包装材料"},sourceNo:"YSPZ-202607-00105",match:"100%"},
    {no:"付字138号",date:"2026-07-13",summary:"支付上海云仓采购货款",source:"原始凭证",maker:"周会计",amount:"¥113,000.00",status:"posted",supplier:"上海云仓",entries:[{summary:"支付上海云仓采购货款",subject:"220201 应付账款—商品供应商",debit:"113,000.00",credit:""},{summary:"支付上海云仓采购货款",subject:"100201 银行存款",debit:"",credit:"113,000.00"}],attachments:[{type:"原始凭证",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥113,000.00",tax:"—",rate:"—",vendor:"上海云仓"},sourceNo:"YSPZ-202607-00128",match:"100%"},
    {no:"付字021号",date:"2026-07-10",summary:"支付零星办公费用",source:"OA审批",maker:"陈出纳",amount:"¥860.00",status:"posted",supplier:"—",entries:[{summary:"支付零星办公费用",subject:"660201 管理费用—办公费",debit:"860.00",credit:""},{summary:"支付零星办公费用",subject:"100101 库存现金",debit:"",credit:"860.00"}],attachments:[{type:"OA审批",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥860.00",tax:"—",rate:"—",vendor:"—"},sourceNo:"YSPZ-202607-00088",match:"100%"},
    {no:"转字066号",date:"2026-07-12",summary:"平台服务费暂估",source:"暂估",maker:"周会计",amount:"¥6,800.00",status:"posted",supplier:"—",entries:[{summary:"平台服务费暂估",subject:"660202 销售费用—平台费",debit:"6,800.00",credit:""},{summary:"平台服务费暂估",subject:"220202 其他应付款—暂估",debit:"",credit:"6,800.00"}],attachments:[{type:"暂估",desc:"已识别·附件已归档"}],invoiceInfo:{amount:"¥6,800.00",tax:"—",rate:"—",vendor:"—"},sourceNo:"YSPZ-202607-00092",match:"100%"}
  ];

  const counts = {pending:3, reviewed:2, posted:3, all:8};
  const filtered = tab === "all" ? allRows : allRows.filter(r => r.status === tab);
  const titleMap = {pending:["待审核凭证","显示已取得正式字号、等待会计主管审核的凭证。"],reviewed:["已审核凭证","已通过主管审核的凭证。"],posted:["已记账凭证","已登记入账簿的凭证。"],all:["全部凭证","按生成记录查询全部凭证。"]};

  const toggleSelect = (idx) => setSelected(prev => prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]);
  const selectAll = (e) => setSelected(e.target.checked ? filtered.map((_, i) => i) : []);

  const sum = (arr) => arr.reduce((s, e) => s + Number(String(e || "0").replace(/[¥,]/g, "")), 0);
  const totalDebit = (entries) => sum(entries.map(e => e.debit));
  const totalCredit = (entries) => sum(entries.map(e => e.credit));

  const statusBadge = {pending:"amber", reviewed:"green", posted:"green"};
  const statusLabel = {pending:"待审核", reviewed:"已审核", posted:"已记账"};
  const dateCN = (d) => d.replace(/^(\d{4})-(\d{2})-(\d{2})$/, "$1年$2月$3日");

  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "VOUCHER SEARCH", title: "查询凭证", description: "选择下方任一正式凭证后，财务负责人可对该凭证逐张审核或反审核；未生成草稿不会出现在这里。", action: canReview ? h("div", { style: { display: "flex", flexDirection: "column", gap: 8 } }, h("button", { className: "primary", style: { background: "#7656d6", borderColor: "#7656d6", height: 36 } }, "审核当前凭证"), h("button", { className: "secondary", style: { border: "1px solid #f2c7c7", background: "#fff6f6", color: "#c84646", height: 36 } }, "反审核当前凭证")) : null }),
    !canReview && h("div", { style: { display: "flex", alignItems: "center", gap: 10, marginBottom: 14, padding: "10px 14px", borderRadius: 10, background: "#fbf7ef", color: "#9a7b2e", fontSize: 11, border: "1px solid #f0e4c4" } }, h("span", { style: { fontWeight: 700 } }, "权限提示"), h("span", null, "当前为财务专员角色，仅可查询与查看凭证，无审核 / 反审核权限。")),
    canReview && h("article", { className: "panel", style: { padding: 16, marginBottom: 14 } },
      h("div", { style: { marginBottom: 12 } },
        h("h3", { style: { fontSize: 13, margin: "0 0 4px" } }, "逐张审核控制"),
        h("p", { style: { fontSize: 10, color: "#8b96a5", margin: 0 } }, "审核与反审核均作用于当前选中的一张凭证；反审核仅允许在未结账期间执行，并保留操作原因。")
      ),
      h("div", { style: { display: "flex", alignItems: "center", gap: 12 } },
        h("label", { style: { display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#5d6478" } }, h("input", { type: "checkbox", style: { width: 14, height: 14 }, checked: filtered.length > 0 && selected.length === filtered.length, onChange: selectAll }), "全选"),
        h("button", { className: "primary", style: { height: 32, padding: "0 14px", fontSize: 11 } }, "批量审核"),
        h("span", { style: { fontSize: 11, color: "#5d6478" } }, "已选 ", h("strong", { style: { color: "#3430a8" } }, selected.length), " 笔")
      )
    ),
    h("article", { className: "panel", style: { display: "flex", gap: 12, alignItems: "end", padding: "14px 16px", marginBottom: 14, flexWrap: "wrap" } },
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 130 } }, "凭证类别", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "全部类别"), h("option", null, "收款凭证（收字）"), h("option", null, "付款凭证（付字）"), h("option", null, "转账凭证（转字）"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 100 } }, "年份", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "2026年"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 100 } }, "月份", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "07月"))),
      h("input", { placeholder: "凭证字号、摘要、制单人", style: { flex: 1, height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px", minWidth: 200 } }),
      h("button", { className: "primary", style: { height: 36 } }, "查询"), h("button", { className: "secondary", style: { height: 36 } }, "重置")
    ),
    h("div", { style: { display: "flex", alignItems: "center", gap: 12, marginBottom: 14, padding: "12px 16px", borderRadius: 10, background: "#f2f4fb", color: "#5d6478", fontSize: 11 } },
      h("span", { style: { padding: "4px 8px", borderRadius: 6, background: "#e2e6f5", color: "#414a70", fontWeight: 700 } }, "查询口径"),
      h("p", { style: { flex: 1, margin: 0 } }, "凭证字号在生成时按核算主体、会计期间和凭证类别顺序分配。草稿没有字号，也不能被主管审核或登记账簿。"),
      h("b", { style: { color: "#3430a8" } }, filtered.length, " 张凭证")
    ),
    h("div", { className: "table-tools", style: { border: 0, marginBottom: 14, padding: 0 } },
      h("div", { className: "tabs" }, [{k:"pending",l:"待审核"},{k:"reviewed",l:"已审核"},{k:"posted",l:"已记账"},{k:"all",l:"全部凭证"}].map(t => h("button", { key: t.k, className: tab === t.k ? "active" : "", onClick: () => { setTab(t.k); setSelected([]); } }, t.l, h("span", { className: "tab-count" }, counts[t.k])))),
      h("span", { style: { fontSize: 11, color: "#8b96a5" } }, "按生成记录查询")
    ),
    h("article", { className: "panel table-panel" },
      h("div", { className: "panel-title", style: { padding: "14px 16px" } }, h("div", null, h("h2", null, titleMap[tab][0]), h("p", null, titleMap[tab][1]))),
      h("div", { className: "data-table" },
        h("div", { className: "tr th", style: { gridTemplateColumns: canReview ? ".3fr 1fr .8fr 1.3fr 1fr .8fr .8fr .7fr .7fr" : "1fr .8fr 1.3fr 1fr .8fr .8fr .7fr .7fr" } }, canReview && h("span", null, "选择"), h("span", null, "凭证字号"), h("span", null, "日期"), h("span", null, "摘要"), h("span", null, "来源"), h("span", null, "制单人"), h("span", null, "金额"), h("span", null, "状态"), h("span", null, "操作")),
        filtered.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: canReview ? ".3fr 1fr .8fr 1.3fr 1fr .8fr .8fr .7fr .7fr" : "1fr .8fr 1.3fr 1fr .8fr .8fr .7fr .7fr" } },
          canReview && h("span", null, h("input", { type: "checkbox", style: { width: 14, height: 14 }, checked: selected.includes(i), onChange: () => toggleSelect(i) })), h("span", null, h("strong", { style: { fontSize: 10 } }, r.no)), h("span", null, r.date), h("span", null, r.summary), h("span", null, h("small", { style: { fontSize: 9 } }, r.source)), h("span", null, r.maker), h("span", null, r.amount), h("span", null, h(Status, { tone: statusBadge[r.status] }, statusLabel[r.status])), h("span", { style: { display: "flex", gap: 8 } }, h("button", { className: "link", style: { fontSize: 9 }, onClick: () => setDetail(r) }, "查看"), canReview && r.status === "pending" && h("button", { className: "link", style: { fontSize: 9, color: "#7656d6" } }, "审核"))
        ))
      )
    ),
    detail && h("div", { className: "overlay", style: { justifyContent: "center", alignItems: "flex-start", paddingTop: 40 }, onClick: () => setDetail(null) },
      h("div", { className: "asset-modal-card", style: { width: "min(900px, 94vw)", maxHeight: "90vh" }, onClick: e => e.stopPropagation() },
        h("button", { className: "asset-modal-close", onClick: () => setDetail(null) }, "×"),
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 } },
          h("span", { style: { fontSize: 11, color: "#6f788b" } }, detail.supplier),
          h("div", { style: { textAlign: "center", flex: 1 } },
            h("h2", { style: { margin: 0, fontSize: 22, letterSpacing: 4 } }, "记账凭证"),
            h("p", { style: { margin: "6px 0 0", fontSize: 12, color: "#5d6478" } }, dateCN(detail.date))
          ),
          h("div", { style: { textAlign: "right" } },
            h("strong", { style: { fontSize: 14 } }, detail.no),
            h("p", { style: { margin: "4px 0 0", fontSize: 10, color: "#6f788b" } }, "附单据", detail.attachments.length, "张 单位：元")
          )
        ),
        h("div", { style: { border: "1px solid #e8eaf0", borderRadius: 8, overflow: "hidden", marginBottom: 16 } },
          h("div", { style: { display: "grid", gridTemplateColumns: "1.2fr 2fr 1fr 1fr", background: "#f8fafc", fontSize: 10, color: "#7e8998", padding: "10px 14px", borderBottom: "1px solid #e8eaf0" } }, h("span", null, "摘要"), h("span", null, "会计科目"), h("span", { style: { textAlign: "right" } }, "借方金额"), h("span", { style: { textAlign: "right" } }, "贷方金额")),
          detail.entries.map((e, idx) => h("div", { key: idx, style: { display: "grid", gridTemplateColumns: "1.2fr 2fr 1fr 1fr", padding: "10px 14px", borderBottom: "1px solid #f2f4f8", fontSize: 11, minHeight: 44 } }, h("span", null, e.summary), h("span", null, e.subject), h("span", { style: { textAlign: "right" } }, e.debit || ""), h("span", { style: { textAlign: "right" } }, e.credit || ""))),
          h("div", { style: { display: "grid", gridTemplateColumns: "1.2fr 2fr 1fr 1fr", padding: "10px 14px", background: "#f8fafc", fontWeight: 700, fontSize: 11 } }, h("span", null, "合  计"), h("span", null, "借贷平衡"), h("span", { style: { textAlign: "right" } }, totalDebit(detail.entries).toLocaleString("zh-CN", {minimumFractionDigits:2, maximumFractionDigits:2})), h("span", { style: { textAlign: "right" } }, totalCredit(detail.entries).toLocaleString("zh-CN", {minimumFractionDigits:2, maximumFractionDigits:2})))
        ),
        h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 10, color: "#5d6478", marginBottom: 16, padding: "0 8px" } },
          h("span", null, "会计主管："),
          h("span", null, "记账："),
          h("span", null, "出纳："),
          h("span", null, "复核："),
          h("span", null, "制单：", detail.maker)
        ),
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 } },
          h("p", { style: { fontSize: 10, color: "#8b96a5", margin: 0 } }, "凭证来源：", detail.source),
          h(Status, { tone: statusBadge[detail.status] }, statusLabel[detail.status])
        ),
        h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 } },
          h("div", { style: { border: "1px solid #e8eaf0", borderRadius: 10, padding: 16 } },
            h("h3", { style: { fontSize: 13, margin: "0 0 4px" } }, "原始资料与业务来源"),
            h("p", { style: { fontSize: 9, color: "#8b96a5", margin: "0 0 14px" } }, "附件类型与业务建立一一对应关系，确保核算依据在此核对，不进入已过账凭证界面。"),
            h("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
              detail.attachments.map((a, idx) => h("div", { key: idx, style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, background: "#f7f9fc", border: "1px solid #e8eaf0" } },
                h("i", { style: { width: 28, height: 28, borderRadius: 7, background: "#e9f2ff", color: "#2369d5", display: "grid", placeItems: "center", fontStyle: "normal", fontSize: 11, fontWeight: 700 } }, a.type[0]),
                h("div", { style: { flex: 1 } },
                  h("strong", { style: { fontSize: 11 } }, a.type),
                  h("p", { style: { margin: "2px 0 0", fontSize: 9, color: "#8b96a5" } }, a.desc)
                ),
                h("button", { className: "link", style: { fontSize: 9 } }, "查看附件")
              ))
            ),
            h("div", { style: { marginTop: 14, paddingTop: 12, borderTop: "1px solid #e8eaf0" } },
              h("p", { style: { fontSize: 9, color: "#8b96a5", margin: "0 0 8px" } }, "发票关键信息：金额 ", detail.invoiceInfo.amount, "，税率/税金 ", detail.invoiceInfo.tax, "，税率：", detail.invoiceInfo.rate, "，供应商：", detail.invoiceInfo.vendor),
              h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: 9, color: "#5d6478" } },
                h("div", null, h("span", { style: { color: "#8b96a5" } }, "原始凭证号"), h("p", { style: { margin: "4px 0 0", fontWeight: 700 } }, detail.sourceNo)),
                h("div", null, h("span", { style: { color: "#8b96a5" } }, "附件"), h("p", { style: { margin: "4px 0 0" } }, detail.attachments.map(a => a.type).join("、"), "共", detail.attachments.length, "份"))
              ),
              h("p", { style: { margin: "10px 0 0", fontSize: 9, color: "#8b96a5" } }, "商品采购三单匹配：", h("strong", { style: { color: "#3430a8" } }, detail.match))
            )
          ),
          h("div", { style: { border: "1px solid #e8eaf0", borderRadius: 10, padding: 16 } },
            h("h3", { style: { fontSize: 13, margin: "0 0 14px" } }, "凭证审计轨迹"),
            h("div", { style: { display: "flex", flexDirection: "column", gap: 12 } },
              h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11 } }, h("span", { style: { color: "#8b96a5" } }, "制单"), h("span", null, detail.maker, " · 07-13 10:42")),
              h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11 } }, h("span", { style: { color: "#8b96a5" } }, "复核"), h("span", { style: { color: "#e99a20" } }, "等待林主管审核")),
              h("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 11 } }, h("span", { style: { color: "#8b96a5" } }, "记账"), h("span", null, "尚未记账"))
            )
          )
        ),
        h("p", { style: { margin: "14px 0 0", fontSize: 10, color: "#8b96a5" } }, "待审核凭证可由会计负责人审核；会计专员不能审核自己制单的凭证。")
      )
    )
  );
}
function ReconcileView({ role }) {
  const h = React.createElement;
  const platforms = [{k:"douyin",n:"抖音电商",d:"1笔差异 · ¥186.40"},{k:"tmall",n:"天猫",d:"全部相符"},{k:"jd",n:"京东",d:"1笔差异 · ¥300.00"},{k:"pdd",n:"拼多多",d:"1笔差异 · ¥500.00"}];
  const [active, setActive] = React.useState("douyin");
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "PLATFORM RECONCILIATION", title: "平台结算对账", description: "平台账单由系统自动归集匹配，会计主管查看证据链、确认差异原因并下发待制证资料。", action: h("div", { style: { display: "flex", gap: 8 } }, h("button", { className: "secondary" }, "同步平台账单"), h("button", { className: "primary" }, "重新执行匹配")) }),
    h("div", { style: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 14 } },
      platforms.map(p => h("button", { key: p.k, onClick: () => setActive(p.k), style: { display: "flex", alignItems: "center", gap: 10, border: "1px solid", borderColor: active === p.k ? "#8d7bf4" : "#e8eaf0", borderRadius: 11, background: "#fff", padding: 12, textAlign: "left", cursor: "pointer" } },
        h("span", { style: { display: "grid", placeItems: "center", width: 34, height: 34, borderRadius: 9, color: "#fff", fontWeight: 800, background: p.k === "douyin" ? "#171928" : p.k === "tmall" ? "#e9473f" : p.k === "jd" ? "#d9343b" : "#ef4a38" } }, p.k === "douyin" ? "抖" : p.k === "tmall" ? "天" : p.k === "jd" ? "京" : "拼"),
        h("div", null, h("b", { style: { display: "block", fontSize: 11 } }, p.n), h("small", { style: { display: "block", fontSize: 9, color: "#6f788b", marginTop: 4 } }, p.d))
      ))
    ),
    h("section", { className: "summary-strip" }, [{l:"本期结算批次",v:"42 批",n:"4个平台 · 6家店铺"},{l:"订单匹配率",v:"99.2%",n:"12,486 / 12,587笔"},{l:"已定位差异",v:"3 笔",n:"原因匹配金额 ¥986.40"},{l:"待人工确认",v:"2 笔",n:"会计政策判断后制证"}].map(s => h("div", { key: s.l }, h("span", null, s.l), h("strong", null, s.v), h("small", { style: { display: "block", color: "#8b96a5", fontSize: 9 } }, s.n)))),
    /* ===== 三列布局：结算批次 | 详情+AI分析 | 差异证据链 ===== */
    h("div", { style: { display: "grid", gridTemplateColumns: "260px 1fr 280px", gap: 12, alignItems: "start" } },
      /* ---- 左列：结算批次 ---- */
      h("article", { className: "panel", style: { overflow: "hidden" } },
        h("div", { className: "panel-title", style: { padding: "15px", borderBottom: "1px solid #e8eaf0" } }, h("div", null, h("h2", null, "结算批次"), h("p", null, "选择批次查看全额拆分、差异原因和原始证据。")), h("select", { style: { border: "1px solid #e8eaf0", borderRadius: 7, padding: 7, fontSize: 10 } }, h("option", null, "2026年07月"))),
        [["抖音旗舰店","07-12结算批","DY-20260712-0831","招商银行","+¥186.40","diff"],["抖音旗舰店","07-20结算批","DY-20260720-0629","招商银行 ¥756842","","ok"]].map((b, i) => h("button", { key: i, style: { display: "flex", gap: 10, width: "100%", border: 0, borderBottom: "1px solid #e8eaf0", background: i === 0 ? "#f8f7ff" : "#fff", padding: "14px 15px", textAlign: "left", cursor: "pointer", borderLeft: i === 0 ? "3px solid #6254d9" : "3px solid transparent" } },
          h("span", { style: { display: "grid", placeItems: "center", width: 26, height: 26, borderRadius: 7, background: i === 0 ? "#6254d9" : "#e8eaf0", color: i === 0 ? "#fff" : "#6f788b", fontSize: 10, fontWeight: 800 } }, i + 1),
          h("div", { style: { flex: 1, minWidth: 0 } }, h("strong", { style: { display: "block", fontSize: 10 } }, b[0], " · ", b[1]), h("small", { style: { display: "block", fontSize: 9, color: "#8b96a5", marginTop: 3 } }, b[2])),
          h("em", { style: { fontStyle: "normal", fontSize: 9, color: b[5] === "diff" ? "#d56a4e" : "#1a9a68", whiteSpace: "nowrap" } }, b[5] === "diff" ? b[4] : h("span", null, h("span", { style: { color: "#1a9a68" } }, "✓ "), "已匹配"))
        ))
      ),

      /* ---- 中列：详情 + AI差异分析 + 操作按钮 ---- */
      h("div", null,
        /* 头部信息 */
        h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 12 } },
          h("div", null, h("h3", { style: { margin: "0 0 4px", fontSize: 14 } }, "抖音电商 · 抖音旗舰店"), h("p", { style: { margin: 0, color: "#6f788b", fontSize: 10 } }, "批次 DY-20260712-0831 · 07-12")),
          h(Status, { tone: "amber" }, "已定位差异")
        ),
        /* 六个金额卡片 */
        h("div", { style: { display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 8, marginBottom: 12 } },
          [{l:"订单应位",v:"¥96,874.20"},{l:"减：退款",v:"¥6,822.60"},{l:"减：已扣平台费用",v:"¥3,845.82"},{l:"预计手续费",v:"¥86,205.78"},{l:"银行到账额",v:"¥86,392.18"},{l:"内嵌费用",v:"+¥186.40",hl:!0}].map((s, j) => h("div", { key: j, style: { background: s.hl ? "#fff5ef" : "#f7f8fb", border: "1px solid", borderColor: s.hl ? "#f2d1c1" : "#e8e9ef", borderRadius: 9, padding: 11 } },
            h("small", { style: { display: "block", color: "#6f788b", fontSize: 9 } }, s.l), h("b", { style: { display: "block", fontSize: 12, marginTop: 6, color: s.hl ? "#d56a4e" : "#182033" } }, s.v)
          ))
        ),
        /* AI 差异原因识别 */
        h("div", { style: { background: "#fff", border: "1px solid #e8eaf0", borderRadius: 11, padding: 16, marginBottom: 12 } },
          h("div", { style: { display: "flex", alignItems: "center", gap: 8, marginBottom: 10 } },
            h("span", { style: { display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: 8, background: "#fff3e0", color: "#f57c00", fontWeight: 800, fontSize: 12 } }, "AI"),
            h("div", null, h("small", { style: { fontSize: 9, color: "#6f788b" } }, "差异原因识别")),
            h(Status, { style: { marginLeft: "auto" }, tone: "green" }, "置信度 99%")
          ),
          h("h4", { style: { fontSize: 13, margin: "0 0 8px" } }, "活动补贴计入预计结算金额"),
          h("p", { style: { fontSize: 10, color: "#4a5568", lineHeight: 1.8, margin: "0 0 10px" } }, "银行为实际到账比预计多 186.40 元，系统在抖音结算单里「营销补贴明细」中找到同额度活动补贴、抵扣号、店铺和结算日期均一致。"),
          h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "#f7f8fb", borderRadius: 8, fontSize: 10 } },
            h("span", { color: "#6f788b" }, "匹配置疑：", h("span", { color: "#182033" }, "平台活动补贴站")),
            h("span", { style: { color: "#6254d9", fontWeight: 700 } }, "¥186.40"),
            h("i", { style: { fontStyle: "normal", color: "#d87525", cursor: "pointer" } }, "差性质对疑")
          )
        ),
        /* 会计分录建议 */
        h("div", null,
          h("small", { style: { display: "block", color: "#6f788b", fontSize: 9, marginBottom: 6 } }, "会计分录建议"),
          h("div", { style: { background: "#f6f5ff", border: "1px solid #dfdbfb", borderRadius: 8, padding: "10px 12px", fontSize: 9, lineHeight: 1.8 } },
            "借：100201 银行存款 186.40　贷：6051 其他业务收入 186.40（具结后自动销拆分动议及企业会计准则确认入）"
          )
        ),
        /* 底部操作按钮 */
        h("div", { style: { display: "flex", gap: 10, marginTop: 14 } },
          h("button", { className: "primary", style: { flex: 1, padding: "10px 0" } }, "确认入账并下发计算"),
          h("button", { className: "secondary", style: { padding: "10px 18px" } }, "待人工复核"),
          h("button", { className: "secondary", style: { padding: "10px 18px" } }, "复核结账证据")
        )
      ),

      /* ---- 右列：差异证据链 ---- */
      h("article", { className: "panel", style: { padding: 16 } },
        h("div", { style: { marginBottom: 14 } }, h("h3", { style: { margin: "0 0 4px", fontSize: 13 } }, "差异证据链"), h("p", { style: { margin: 0, color: "#6f788b", fontSize: 9, lineHeight: 1.6 } }, "每个差异必须能追溯到电子字据，业务单据和资金流必次。")),
        [
          {t:"结算单 · DYJS-20260712-0831",s:"营销补贴明细 · +¥186.40"},
          {t:"银行流水 ·招商银行 755901",s:""},
          {t:"订单汇总 · 468笔订单 / 23笔退单",s:"订单、退款均已勾稽"}
        ].map((item, i) => h("div", { key: i, style: { display: "flex", gap: 10, padding: "12px 0", borderBottom: i < 2 ? "1px solid #e8eaf0" : 0 } },
          h("span", { style: { display: "grid", placeItems: "center", width: 22, height: 22, borderRadius: 6, background: "#f0eff7", color: "#6254d9", fontSize: 9, fontWeight: 700, flexShrink: 0 } }, i + 1),
          h("div", { style: { flex: 1, minWidth: 0 } }, h("strong", { style: { display: "block", fontSize: 10 } }, item.t), item.s && h("small", { style: { display: "block", fontSize: 9, color: "#6f788b", marginTop: 3 } }, item.s)),
          h(Status, { tone: "green", fontSize: 9, whiteSpace: "nowrap" }, "已关联")
        )),
        h("label", { style: { display: "flex", alignItems: "center", gap: 6, marginTop: 14, fontSize: 9, color: "#6f788b", cursor: "pointer" } },
          h("input", { type: "checkbox", defaultChecked: true, style: { width: 14, height: 14 } }),
          "账次、店铺、金额和货品流态大已匹配可审计关联")
      )
    )
  );
}

function BankReconView({ role }) {
  const h = React.createElement;
  const [tab, setTab] = React.useState("all");
  const rows = [
    {date:"07-12",refNo:"755901",bankItem:"抖音平台结算到账",bankAmt:"收 ¥86,392.18",journalItem:"银收-128 · 收到平台款",journalRef:"借：100201 银行存款",resultType:"matched",resultText:"自动勾对",resultNote:"金额、日期、流水号一致",handler:"系统",action:"查看"},
    {date:"07-31",refNo:"IN2026073108",bankItem:"银行结息",bankAmt:"收 ¥1,268.40",journalItem:"日记账中未找到",journalRef:"",resultType:"out-add",resultText:"银行已收、企业未收",resultNote:"登记待核实事项，待取得原始凭据后按正常流程处理",handler:"出纳",action:"待出纳跟踪"},
    {date:"07-31",refNo:"OUT2026073196",bankItem:"网银服务费",bankAmt:"付 ¥186.40",journalItem:"日记账中未找到",journalRef:"",resultType:"out-sub",resultText:"银行已付、企业未付",resultNote:"登记待核实事项，待取得原始凭据后按正常流程处理",handler:"出纳",action:"待出纳跟踪"},
    {date:"—",refNo:"银行尚未入账",bankItem:"对账单中未找到",bankAmt:"",journalItem:"收字205号 · 收到客户转账",journalRef:"收 ¥25,000.00",resultType:"out-add",resultText:"企业已收、银行未收",resultNote:"跨期在途收款，持续追踪",handler:"出纳",action:"待银行入账"},
    {date:"—",refNo:"银行尚未扣款",bankItem:"对账单中未找到",bankAmt:"",journalItem:"付字209号 · 支付供应商货款",journalRef:"付 ¥10,000.00",resultType:"out-sub",resultText:"企业已付、银行未付",resultNote:"跨期在途付款，持续追踪",handler:"出纳",action:"待银行扣款"}
  ];
  const filtered = tab === "all" ? rows : rows.filter(r => r.resultType === (tab === "matched" ? "matched" : tab === "out-add" ? "out-add" : r.resultType === "out-sub" ? "out-sub" : r.resultType));
  return h("div", { className: "bank-recon-page" },
    h(PageHeader, { eyebrow: "BANK RECONCILIATION", title: "银行对账", description: "复核未达账项处理、长期未达控制及银行存款余额调节表。", action: h("button", { style: { height: 38, padding: "0 18px", border: 0, borderRadius: 8, background: "linear-gradient(135deg,#7c5dd6,#6a4cd0)", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" } }, "复核余额调节表") }),
    h("div", { className: "recon-notice" },
      h("span", { className: "notice-tag" }, "账务分工"),
      h("p", null, h("strong", null, "出纳："), "导入银行对账单、执行勾对、登记未达项及编制余额调节表；", h("strong", null, "财务负责人："), "复核差异处理、长期未达项和余额调节节；", h("strong", null, "财务专员："), "无银行对账访问权限；", h("strong", null, "调节表仅用于查错纠异和跟踪，不作直接改账依据。"))
    ),
    h("div", { className: "filter-bar" },
      h("div", { className: "filter-group" },
        h("label", null, "结算主体"),
        h("select", null, h("option", null, "杭州星艺供应链有限公司"), h("option", null, "亿东商贸有限公司"))
      ),
      h("div", { className: "filter-group" },
        h("label", null, "银行账户"),
        h("select", null, h("option", null, "100201 招商银行杭州分行 8888"), h("option", null, "100202 工商银行上海分行"))
      ),
      h("div", { className: "filter-group" },
        h("label", null, "对账期间"),
        h("select", null, h("option", null, "2026年07月"), h("option", null, "2026年06月"), h("option", null, "2026年05月"))
      ),
      h("div", { className: "status-indicator" },
        h("span", { className: "status-dot" }, h("span", { className: "dot" }), "对账单状态"),
        h("span", { className: "status-count" }, "已导入 · 328 笔")
      )
    ),
    h("div", { className: "metrics-grid-2x2" },
      h("div", { className: "metric-card-lg" },
        h("span", { className: "metric-label" }, "银行流水"),
        h("span", { className: "metric-value" }, "328 ", h("small", { style: { fontSize: 14, fontWeight: 400, color: "#7d899a" } }, "笔")),
        h("span", { className: "metric-sub" }, "借方 ¥2,846,392.18")
      ),
      h("div", { className: "metric-card-lg" },
        h("span", { className: "metric-label" }, "自动匹配"),
        h("span", { className: "metric-value" }, "324 ", h("small", { style: { fontSize: 14, fontWeight: 400, color: "#7d899a" } }, "笔")),
        h("span", { className: "metric-sub metric-sub-highlight" }, "匹配率 98.8%")
      ),
      h("div", { className: "metric-card-lg" },
        h("span", { className: "metric-label" }, "未达事项"),
        h("span", { className: "metric-value red" }, "4 ", h("small", { style: { fontSize: 14, fontWeight: 400, color: "#e24d4d" } }, "笔")),
        h("span", { className: "metric-sub" }, "合计影响 ¥36,454.80")
      ),
      h("div", { className: "metric-card-lg" },
        h("span", { className: "metric-label" }, "节后总余额"),
        h("span", { className: "metric-value" }, "¥1,138,294.53"),
        h("span", { className: "metric-sub metric-sub-highlight" }, "双方余额相符")
      )
    ),
    h("article", { className: "panel table-panel bank-recon-detail-table", style: { overflow: "hidden", marginBottom: 18 } },
      h("div", { className: "detail-head" },
        h("div", null,
          h("h3", null, "对账明细与未达账项"),
          h("p", null, "系统优先按金额、日期、对方户名、摘要和银行流水号组合匹配。")
        ),
        h("div", { className: "bank-recon-tabs" },
          [{k:"all",l:"全部 328"},{k:"matched",l:"已勾对 324"},{k:"outstanding",l:"未达 4"}].map(t => h("button", { key: t.k, className: tab === t.k ? "active" : "", onClick: () => setTab(t.k) }, t.l))
        )
      ),
      h("div", { style: { minWidth: 980 } },
        h("div", { className: "bank-recon-row head" }, h("span", null, "银行日期 / 流水号"), h("span", null, "银行对账单"), h("span", null, "企业日记账 / 凭证"), h("span", null, "勾对结果"), h("span", null, "处理责任"), h("span", null, "操作")),
        filtered.map((r, i) => h("div", { className: "bank-recon-row", key: i },
          h("span", { className: "col-date" }, h("strong", null, r.date), h("small", null, r.refNo)),
          h("span", null, h("span", { className: "col-bank-main" }, r.bankItem), r.bankAmt && h("span", { className: "col-bank-amount " + (r.bankAmt.startsWith("收") ? "income" : "expense") }, r.bankAmt)),
          h("span", null, h("span", { className: "col-journal-main" }, r.journalItem), r.journalRef && h("span", { className: "col-journal-amount" }, r.journalRef)),
          h("span", null, h("span", { className: "col-result-badge " + r.resultType }, r.resultText), h("span", { className: "col-result-note" }, r.resultNote)),
          h("span", null, r.handler),
          h("span", null, h("button", { className: "link", style: { fontSize: 11, color: "#2364d8", fontWeight: 600, border: 0, background: "transparent", cursor: "pointer" } }, r.action))
        ))
      )
    ),
    h("div", { className: "long-term-warning" },
      h("span", { className: "warning-icon" }, "!"),
      h("div", { className: "warning-body" },
        h("h4", { className: "warning-title" }, "长期未达账项控制"),
        h("p", { className: "warning-desc" }, "超过30日自动升级预警；超过90日必须提交书面原因、责任人和处置计划，不得长期挂账掩盖错误。")
      ),
      h("span", { className: "warning-count" }, "当前 0 笔")
    ),
    h("article", { className: "recon-adjust-panel" },
      h("div", { className: "recon-adjust-head" },
        h("div", null,
          h("h3", null, "银行存款余额调节表"),
          h("span", { className: "recon-adjust-period" }, "2026年7月31日 · 招商银行杭州分行 8888")
        ),
        h("span", { className: "adjust-status-tag" }, "调节后相符")
      ),
      h("div", { className: "adjust-table" },
        h("div", { className: "adjust-col" },
          h("h4", null, "企业银行存款日记账"),
          [{label:"账面余额",val:"¥1,137,212.53",isTotal:false},{label:"加：银行已收、企业未收",val:"¥1,268.40",isTotal:false},{label:"减：银行已付、企业未付",val:"¥186.40",isTotal:false},{label:"调节后余额",val:"¥1,138,294.53",isTotal:true}].map((x,i) => h("div", { key:i, className:"adjust-row" + (x.isTotal?" total":"") }, h("span",{className:"adj-label"},x.label), h("span",{className:"adj-value",style:{color:x.isTotal?"#6254d9":"#25364d",fontWeight:x.isTotal?700:600}},x.val)))
        ),
        h("div", { className: "adjust-col" },
          h("h4", null, "银行对账单"),
          [{label:"对账单余额",val:"¥1,153,294.53",isTotal:false},{label:"加：企业已付、银行未付",val:"¥10,000.00",isTotal:false},{label:"减：企业已收、银行未收",val:"¥25,000.00",isTotal:false},{label:"调节后余额",val:"¥1,138,294.53",isTotal:true}].map((x,i) => h("div", { key:i, className:"adjust-row" + (x.isTotal?" total":"") }, h("span",{className:"adj-label"},x.label), h("span",{className:"adj-value",style:{color:x.isTotal?"#6254d9":"#25364d",fontWeight:x.isTotal?700:600}},x.val)))
        )
      ),
      h("div", { className: "result-confirm-box" },
        h("span", { className: "result-confirm-icon" }, "✓"),
        h("div", { className: "result-confirm-body" },
          h("strong", null, "双方调节后余额一致"),
          h("small", null, "差额 ¥0.00 · 调节表编制人：陈出纳 · 2026-08-01 09:42")
        )
      ),
      h("div", { className: "export-btn-wrap" }, h("button", null, "导出调节表"))
    )
  );
}


function LedgerView({ role }) {
  const h = React.createElement;
  const [cat, setCat] = React.useState("classified");
  const [book, setBook] = React.useState("generalBook");
  const genRows = [
    ["期初", "—", "—", "上期结转", "", "", "借", "1,286,420.35"],
    ["07-08", "转字096号", "100201 银行存款—招商银行杭州分行", "收到平台结算款", "1,309,340.40", "", "借", "2,595,760.75"],
    ["07-12", "转字128号", "100202 银行存款—工商银行上海分行", "支付采购或费用款", "", "1,072,188.00", "借", "1,523,572.75"],
    ["07-18", "转字162号", "100203 银行存款—美元账户", "补充登记银行存款业务", "1,537,051.78", "", "借", "3,060,624.53"],
    ["07-26", "转字186号", "100202 银行存款—工商银行上海分行", "结转或支付银行存款", "", "776,412.00", "借", "2,284,212.53"],
    ["07-31", "—", "—", "本期发生额合计", "2,846,392.18", "1,848,600.00", "借", "2,284,212.53"],
    ["07-31", "—", "—", "期末余额", "", "", "借", "2,284,212.53"]
  ];
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "ACCOUNTING BOOKS", title: "会计账簿", description: "按日记账、分类账簿和备查账簿组织，并根据科目性质自动选择适用账页格式。", action: h("button", { className: "primary" }, "导出当前账簿") }),
    h("div", { style: { display: "flex", alignItems: "center", gap: 12, background: "#fff8ed", border: "1px solid #f0d9b9", borderRadius: 10, padding: "11px 15px", marginBottom: 13 } },
      h("span", { style: { background: "#f4a44d", color: "#fff", borderRadius: 7, padding: "5px 8px", fontSize: 10, fontWeight: 700 } }, "账簿规则"),
      h("p", { style: { margin: 0, color: "#755f48", fontSize: 11 } }, h("strong", null, "日记账："), "逐日逐笔登记库存现金和银行存款。", h("strong", null, "分类账簿："), "包括总分类账及适用不同账页格式的明细分类账。", h("strong", null, "备查账簿："), "补充登记辅助核算和需查考事项。")
    ),
    h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 13 } },
      [{k:"journal",i:"日",t:"日记账",d:"库存现金、银行存款"},{k:"classified",i:"分",t:"分类账簿",d:"总分类账、明细分类账"},{k:"memorandum",i:"备",t:"备查账簿",d:"辅助核算、固定资产等"}].map(c => h("button", { key: c.k, onClick: () => { setCat(c.k); setBook(c.k === "journal" ? "journalBook" : c.k === "classified" ? "generalBook" : "auxBook"); }, style: { display: "flex", alignItems: "center", gap: 12, textAlign: "left", background: cat === c.k ? "#f5f3ff" : "#fff", border: "1px solid", borderColor: cat === c.k ? "#8a7ef0" : "#e8eaf0", borderRadius: 11, padding: "13px 15px", cursor: "pointer", color: "#182033" } },
        h("span", { style: { width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 9, background: cat === c.k ? "#6254d9" : "#f1f2f6", color: cat === c.k ? "#fff" : "#71798a", fontWeight: 800 } }, c.i),
        h("div", null, h("b", { style: { display: "block", fontSize: 11 } }, c.t), h("small", { style: { display: "block", color: "#6f788b", fontSize: 10, marginTop: 4 } }, c.d))
      ))
    ),
    cat === "classified" && h("div", { style: { display: "flex", gap: 8, marginBottom: 13 } },
      [{k:"generalBook",l:"总分类账（一级科目）"},{k:"detailBook",l:"明细分类账（二/三级科目）"}].map(t => h("button", { key: t.k, onClick: () => setBook(t.k), style: { height: 34, padding: "0 14px", borderRadius: 7, border: 0, background: book === t.k ? "#1f2937" : "transparent", color: book === t.k ? "#fff" : "#4b5563", fontSize: 12, fontWeight: book === t.k ? 700 : 500, cursor: "pointer" } }, t.l))
    ),
    h("article", { className: "panel", style: { display: "flex", gap: 16, alignItems: "end", padding: "14px 16px", marginBottom: 14, flexWrap: "wrap" } },
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 150 } }, "会计期间", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "2026-07"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 260 } }, "会计科目", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "1002 银行存款 | 资产类"))),
      h("label", { style: { display: "flex", flexDirection: "column", gap: 6, color: "#6f788b", fontSize: 10, minWidth: 200 } }, "核算主体", h("select", { style: { height: 36, border: "1px solid #e8eaf0", borderRadius: 7, padding: "0 10px" } }, h("option", null, "杭州星芒供应链有限公司"))),
      h("div", { style: { display: "flex", flexDirection: "column", gap: 6, minWidth: 140 } },
        h("span", { style: { color: "#6f788b", fontSize: 10 } }, "适用账页格式"),
        h("span", { style: { display: "inline-block", background: "#f0edff", color: "#6254d9", fontSize: 9, padding: "8px 10px", borderRadius: 7 } }, "银行日记账（三栏式）")
      ),
      h("button", { className: "primary", style: { marginBottom: 1 } }, "查询")
    ),
    h("article", { className: "panel table-panel" },
      h("div", { style: { textAlign: "center", padding: 20 } },
        h("span", { style: { display: "inline-block", background: "#f0edff", color: "#6254d9", fontSize: 9, padding: "5px 8px", borderRadius: 9, marginBottom: 8 } }, "三栏式总分类账"),
        h("h2", { style: { margin: "0 0 5px" } }, "总分类账"),
        h("p", { style: { margin: 0, color: "#6f788b", fontSize: 11 } }, "科目：1002 银行存款　期间：2026年7月　单位：元"),
        h("small", { style: { display: "block", color: "#6f788b", fontSize: 9, marginTop: 7 } }, "按一级科目归集下属二、三级科目已记账业务，逐笔反映本期借贷发生额。")
      ),
      h("div", { className: "data-table" },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".8fr 1fr 1.6fr 1.4fr 1fr 1fr .7fr 1fr" } }, h("span", null, "日期"), h("span", null, "凭证字号"), h("span", null, "明细科目"), h("span", null, "摘要"), h("span", null, "借方发生额"), h("span", null, "贷方发生额"), h("span", null, "方向"), h("span", null, "余额")),
        genRows.map((r, i) => h("div", { className: "tr", key: i, style: { gridTemplateColumns: ".8fr 1fr 1.6fr 1.4fr 1fr 1fr .7fr 1fr", fontWeight: r[3] === "本期发生额合计" || r[3] === "期末余额" ? 700 : 400, background: r[3] === "本期发生额合计" ? "#f8f9fc" : "transparent" } },
          h("span", null, r[0]), h("span", null, r[1]), h("span", null, r[2]), h("span", { style: { fontWeight: r[3] === "本期发生额合计" || r[3] === "期末余额" ? 700 : 400 } }, r[3]), h("span", null, r[4] || ""), h("span", null, r[5] || ""), h("span", null, h(Status, { tone: r[6] === "借" ? "blue" : "green" }, r[6])), h("span", null, r[7])
        ))
      )
    )
  );
}

function BalanceView({ role }) {
  const h = React.createElement;
  const accounts = [
    {code:"1001",name:"库存现金",od:84200,oc:0,pd:12000,pc:8600,yd:152400,yc:148800,cd:87600,cc:0,parent:!1},
    {code:"1002",name:"银行存款",od:1286420.35,oc:0,pd:2846392.18,pc:1735600,yd:18624820.40,yc:17514028.22,cd:2397212.53,cc:0,parent:!0},
    {code:"100201",name:"招商银行杭州分行",od:786420.35,oc:0,pd:1086392.18,pc:735600,yd:7624820.40,yc:7014028.22,cd:1137212.53,cc:0,child:!0},
    {code:"100202",name:"支付宝企业账户",od:500000,oc:0,pd:1760000,pc:1000000,yd:11000000,yc:10500000,cd:1260000,cc:0,child:!0},
    {code:"1122",name:"应收账款",od:986240,oc:0,pd:428631.42,pc:128471.42,yd:2686420,yc:2386260,cd:1286400,cc:0},
    {code:"1405",name:"库存商品",od:1875600,oc:0,pd:113000,pc:0,yd:1248600,yc:998200,cd:2126000,cc:0},
    {code:"1601",name:"固定资产",od:544000,oc:0,pd:22600,pc:0,yd:186200,yc:0,cd:566600,cc:0},
    {code:"2202",name:"应付账款",od:0,oc:1520000,pd:210000,pc:535600,yd:1420000,yc:1745600,cd:0,cc:1845600},
    {code:"2221",name:"应交税费",od:0,oc:326280,pd:428360,pc:530440,yd:2958420,yc:3060500,cd:0,cc:428360},
    {code:"4001",name:"实收资本",od:0,oc:3000000,pd:0,pc:0,yd:0,yc:0,cd:0,cc:3000000}
  ];
  const fmt = v => v ? Number(v).toLocaleString("zh-CN", {minimumFractionDigits:2}) : "";
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "TRIAL BALANCE", title: "科目余额表", description: "由已记账凭证实时汇总，支持逐级展开并联查明细账。", action: h("div", null, h("button", { className: "secondary" }, "试算平衡检查"), h("button", { className: "primary" }, "导出Excel")) }),
    h("div", { style: { display: "flex", alignItems: "center", gap: 12, padding: "14px 18px", marginBottom: 15, background: "#e9f8f1", border: "1px solid #c6ead9", borderRadius: 11, color: "#237f5e" } },
      h("span", { style: { width: 30, height: 30, borderRadius: "50%", display: "grid", placeItems: "center", background: "#fff" } }, "✓"),
      h("div", null, h("strong", { style: { display: "block" } }, "试算平衡"), h("small", { style: { display: "block", color: "#5e8f7b", marginTop: 3 } }, "期初借方＝期初贷方；本期借方＝本期贷方；期末借方＝期末贷方")),
      h("b", { style: { marginLeft: "auto" } }, "本期发生额 ¥3,218,442.18")
    ),
    h("article", { className: "panel table-panel", style: { overflow: "auto" } },
      h("div", { className: "data-table", style: { minWidth: 1100 } },
        h("div", { className: "tr th", style: { gridTemplateColumns: ".7fr 1fr repeat(8,.9fr)" } },
          h("span", null, "科目编码"), h("span", null, "科目名称"),
          h("span", null, "期初借方"), h("span", null, "期初贷方"), h("span", null, "本期借方"), h("span", null, "本期贷方"),
          h("span", null, "累计借方"), h("span", null, "累计贷方"), h("span", null, "期末借方"), h("span", null, "期末贷方")
        ),
        accounts.map(a => h("div", { className: "tr", key: a.code, style: { gridTemplateColumns: ".7fr 1fr repeat(8,.9fr)", fontWeight: a.parent ? 700 : 400 } },
          h("span", null, a.code), h("span", null, a.name),
          h("span", null, fmt(a.od)), h("span", null, fmt(a.oc)), h("span", null, fmt(a.pd)), h("span", null, fmt(a.pc)),
          h("span", null, fmt(a.yd)), h("span", null, fmt(a.yc)), h("span", null, fmt(a.cd)), h("span", null, fmt(a.cc))
        ))
      )
    )
  );
}

function ReportsView({ role }) {
  const h = React.createElement;
  const [period, setPeriod] = React.useState("monthly");
  const [report, setReport] = React.useState("balanceSheet");
  /* 截图样式：完整的资产负债表数据 */
  const bsAssets = [
    ["1","流动资产：","",""],
    ["2","货币资金","1,854,320.10","2,397,212.53"],
    ["3","短期投资","0.00","0.00"],
    ["4","应收票据","0.00","0.00"],
    ["5","应收账款","986,240.00","1,286,400.00"],
    ["6","应收股利","0.00","0.00"],
    ["7","应收利息","0.00","0.00"],
    ["8","其他应收款","0.00","0.00"],
    ["9","预付账款","0.00","0.00"],
    ["10","应付补贴款","0.00","0.00"]
  ];
  const bsLiabilities = [
    ["38","流动负债：","",""],
    ["39","短期借款","0.00","0.00"],
    ["40","应付票据","0.00","0.00"],
    ["41","应付账款","1,520,000.00","1,845,600.00"],
    ["42","预收账款","0.00","0.00"],
    ["43","应付账款","1,520,000.00","1,845,600.00"],
    ["44","应付工资","0.00","0.00"],
    ["45","应付福利费","0.00","0.00"],
    ["46","应交税金","326,280.00","428,360.00"],
    ["47","其他应交款","0.00","0.00"]
  ];
  const reportTabs = [
    {k:"balanceSheet",l:"资产负债表",group:"财务报表"},
    {k:"incomeStatement",l:"利润表",group:"财务报表"},
    {k:"cashflowStatement",l:"现金流量表",group:"财务报表"},
    {k:"equityChange",l:"所有者权益变动表",group:"财务报表"},
    {k:"deptPL",l:"部门损益表",group:"管理报表"},
    {k:"productLinePL",l:"产品线利润表",group:"管理报表"},
    {k:"expenseDetail",l:"费用明细表",group:"管理报表"},
    {k:"budgetExec",l:"预算执行表",group:"管理报表"}
  ];
  return h(React.Fragment, null,
    /* 顶部周期切换 + 快捷链接 */
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, background: "#fff", border: "1px solid #e8eaf0", borderRadius: 12, padding: "13px 16px", marginBottom: 15 } },
      h("div", { className: "tabs", style: { gap: 6 } }, [{k:"monthly",l:"月度报表"},{k:"quarterly",l:"季度报表"},{k:"annual",l:"年度报表"}].map(function(t){ return h("button", { key: t.k, className: period === t.k ? "active" : "", onClick: function(){ return setPeriod(t.k); }, style: { border: "1px solid #e8eaf0" } }, t.l); })),
      h("div", { style: { fontSize: 10, color: "#6f788b", display: "flex", flexWrap: "wrap", gap: "4px 12px", alignItems: "center" } },
        h("strong", null, "财务报表"), "(四人报表)",
        "资产负债表、利润表、现金流量表、所有者权益变动表",
        h("strong", null, "管理报表"),
        "部门损益、产品线利润、费用明细、预算执行"
      )
    ),
    /* 标题区 */
    h(PageHeader, { eyebrow: "FINANCIAL STATEMENTS", title: "报表管理", description: "依据科目余额和报表公式生成财务报表与管理报表，并支持从报表项目联查到账簿和凭证。", action: h("div", null, h("button", { className: "secondary" }, "报表勾稽检查"), h("button", { className: "primary" }, "导出检查报表")) }),
    /* 报表类型 Tab 栏 - 截图样式完整版 */
    h("div", { style: { border: 0, marginBottom: 14, padding: 0, flexWrap: "wrap", display: "flex", gap: 8 } },
      h("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" } },
        h("span", { style: { fontSize: 10, color: "#6f788b", fontWeight: 800, marginRight: 4 } }, "财务报表"),
        reportTabs.filter(function(t){ return t.group === "财务报表"; }).map(function(t){ return h("button", { key: t.k, className: (report === t.k ? "active" : "") + " report-tab-btn", onClick: function(){ return setReport(t.k); } }, t.l); }),
        h("span", { style: { fontSize: 10, color: "#6f788b", fontWeight: 800, marginLeft: 12, marginRight: 4 } }, "管理报表"),
        reportTabs.filter(function(t){ return t.group === "管理报表"; }).map(function(t){ return h("button", { key: t.k, className: (report === t.k ? "active" : "") + " report-tab-btn", onClick: function(){ return setReport(t.k); } }, t.l); })
      )
    ),
    /* ====== 资产负债表 - 截图样式 ====== */
    report === "balanceSheet" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto", position: "relative" } },
      /* AI 诊断提示气泡 */
      h("div", { style: { position: "absolute", top: 16, right: 20, zIndex: 5 } },
        h("div", { style: { background: "linear-gradient(135deg,#e8fdf4,#d4fbe9)", borderRadius: 10, padding: "8px 14px", fontSize: 11, color: "#0d7a52", boxShadow: "0 2px 12px rgba(16,168,138,.15)" } },
          h("span", { style: { fontWeight: 700 } }, "资产合计=负债及所有者权益总计校验通过 √")
        ),
        h("div", { style: { marginTop: 4, fontSize: 10, color: "#6f788b", textAlign: "right" } },
          "【辅助单位】：上海星芒　ZQ0　　企业1表"
        )
      ),
      /* 表格标题 */
      h("div", { style: { textAlign: "center", padding: "8px 0 12px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 24, letterSpacing: 8, margin: "4px 0 12px" } }, "资产负债表"),
        h("p", { style: { textAlign: "left", fontFamily: "'SimSun','宋体',serif", fontSize: 12, margin: "5px 0 0", color: "#333" } }, "单位：元")
      ),
      /* 左右并排单表格 */
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #555", fontFamily: "'SimSun','宋体',serif", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { width: 45, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "序号"),
            h("th", { style: { border: "1px solid #777", padding: "8px 10px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "资产"),
            h("th", { style: { width: 110, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年初数"),
            h("th", { style: { width: 110, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年末数"),
            h("th", { style: { width: 45, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "序号"),
            h("th", { style: { border: "1px solid #777", padding: "8px 10px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "负债及所有者权益"),
            h("th", { style: { width: 110, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年初数"),
            h("th", { style: { width: 110, border: "1px solid #777", padding: "8px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年末数")
          )
        ),
        h("tbody", null,
          bsAssets.map(function(r, i){
            var isTitle = r[1].indexOf("：") !== -1 || r[1].indexOf(":") !== -1;
            var liRow = i < bsLiabilities.length ? bsLiabilities[i] : ["","","",""];
            return h("tr", { key: "a"+i, style: { background: isTitle ? "#f7f9fc" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isTitle ? 700 : 400 } },
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "center", color: "#555" } }, r[0]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px" } }, r[1]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[3]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "center", color: "#555" } }, liRow[0]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px" } }, liRow[1]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, liRow[2]),
              h("td", { style: { border: "1px solid #ddd", padding: "7px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, liRow[3])
            );
          })
        )
      ),
      /* 签名行 */
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, padding: "14px 8px 0", fontFamily: "'SimSun','宋体',serif", fontSize: 12 } }, h("span", null, "企业负责人：林主管"), h("span", { style: { textAlign: "center" } }, "财务负责人：周会计"), h("span", { style: { textAlign: "right" } }, "制表人：陈会计"))
    ),
    /* ====== 利润表 ====== */
    report === "incomeStatement" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto", position: "relative" } },
      /* 右上角提示 */
      h("div", { style: { position: "absolute", top: 16, right: 20, zIndex: 5 } },
        h("div", { style: { background: "linear-gradient(135deg,#e8fdf4,#d4fbe9)", borderRadius: 10, padding: "8px 14px", fontSize: 11, color: "#0d7a52", boxShadow: "0 2px 12px rgba(16,168,138,.15)" } },
          h("span", { style: { fontWeight: 700 } }, "编制单位：上海星芒电子商务有限公司　会企02表")
        )
      ),
      h("div", { style: { textAlign: "center", padding: "8px 0 12px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 24, letterSpacing: 8, margin: "4px 0 12px" } }, "利润表"),
        h("p", { style: { textAlign: "left", fontFamily: "'SimSun','宋体',serif", fontSize: 12, margin: "5px 0 0", color: "#333" } }, "单位：元")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontFamily: "'SimSun','宋体',serif", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "项目"),
            h("th", { style: { width: 140, border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "本期金额"),
            h("th", { style: { width: 140, border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "上期金额")
          )
        ),
        h("tbody", null,
          [
            ["一、营业收入","2,486,920.00","2,168,400.00"],
            ["减：营业成本","1,642,500.00","1,428,200.00"],
            ["税金及附加","18,920.00","16,840.00"],
            ["销售费用","129,420.00","142,800.00"],
            ["管理费用","86,300.00","82,500.00"],
            ["财务费用","6,200.00","5,900.00"],
            ["二、营业利润","606,580.00","492,100.00","","section"],
            ["加：营业外收入","2,000.00","0.00"],
            ["减：营业外支出","0.00","1,200.00"],
            ["三、利润总额","608,580.00","490,900.00","","section"],
            ["减：所得税费用","152,145.00","122,725.00"],
            ["四、净利润","456,435.00","368,175.00","","section"]
          ].map(function(r, i){
            var isSection = r[3] === "section";
            return h("tr", { key: "is"+i, style: { background: isSection ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isSection ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", paddingLeft: isSection ? 20 : 28 } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2])
            );
          })
        )
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, padding: "14px 8px 0", fontFamily: "'SimSun','宋体',serif", fontSize: 12 } }, h("span", null, "企业负责人：林王萱"), h("span", { style: { textAlign: "center" } }, "财务负责人：周会计"), h("span", { style: { textAlign: "right" } }, "制表人：陈会计"))
    ),
    /* ====== 现金流量表 ====== */
    report === "cashflowStatement" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto", position: "relative" } },
      /* 右上角提示 */
      h("div", { style: { position: "absolute", top: 16, right: 20, zIndex: 5 } },
        h("div", { style: { background: "linear-gradient(135deg,#e8fdf4,#d4fbe9)", borderRadius: 10, padding: "8px 14px", fontSize: 11, color: "#0d7a52", boxShadow: "0 2px 12px rgba(16,168,138,.15)" } },
          h("span", { style: { fontWeight: 700 } }, "编制单位：上海星芒电子商务　会企03表")
        )
      ),
      h("div", { style: { textAlign: "center", padding: "8px 0 12px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 24, letterSpacing: 8, margin: "4px 0 12px" } }, "现金流量表"),
        h("p", { style: { textAlign: "left", fontFamily: "'SimSun','宋体',serif", fontSize: 12, margin: "5px 0 0", color: "#333" } }, "单位：元")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontFamily: "'SimSun','宋体',serif", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "项目"),
            h("th", { style: { width: 150, border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "本期金额"),
            h("th", { style: { width: 150, border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "上期金额")
          )
        ),
        h("tbody", null,
          [
            ["一、经营活动产生的现金流量：","","","header"],
            ["销售商品、提供劳务收到的现金","2,846,392.18","2,408,600.00"],
            ["收到的税费返还","0.00","0.00"],
            ["收到其他与经营活动有关的现金","32,000.00","18,600.00"],
            ["经营活动现金流入小计","2,878,392.18","2,427,200.00","","bold"],
            ["购买商品、接受劳务支付的现金","1,526,000.00","1,322,400.00"],
            ["支付给职工以及为职工支付的现金","126,400.00","118,600.00"],
            ["支付的各项税费","96,800.00","98,500.00"],
            ["支付其他与经营活动有关的现金","114,600.00","142,200.00"],
            ["经营活动产生的现金流量净额","1,014,592.18","757,500.00","","total"],
            ["二、投资活动产生的现金流量：","","","header"],
            ["购建固定资产、无形资产和其他长期资产支付的现金","22,600.00","0.00"],
            ["投资活动产生的现金流量净额","-22,600.00","0.00","","total"],
            ["三、筹资活动产生的现金流量：","","","header"],
            ["取得借款收到的现金","0.00","0.00"],
            ["偿还债务支付的现金","0.00","0.00"],
            ["筹资活动产生的现金流量净额","0.00","0.00","","total"],
            ["四、汇率变动对现金及现金等价物的影响","0.00","0.00"],
            ["五、现金及现金等价物净增加额","991,992.18","757,500.00","","total"],
            ["加：期初现金及现金等价物余额","1,286,420.35","528,920.35"],
            ["六、期末现金及现金等价物余额","2,278,412.53","1,286,420.35","","total"]
          ].map(function(r, i){
            var isHeader = r[3] === "header";
            var isBold = r[3] === "bold";
            var isTotal = r[3] === "total";
            return h("tr", { key: "cf"+i, style: { background: isHeader ? "#f7f9fc" : isTotal ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: (isBold || isTotal || isHeader) ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", paddingLeft: isHeader ? 20 : (isTotal ? 24 : 28) } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2])
            );
          })
        )
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, padding: "14px 8px 0", fontFamily: "'SimSun','宋体',serif", fontSize: 12 } }, h("span", null, "企业负责人：林主管"), h("span", { style: { textAlign: "center" } }, "财务负责人：周会计"), h("span", { style: { textAlign: "right" } }, "制表人：陈会计"))
    ),
    /* ====== 所有者权益变动表 ====== */
    report === "equityChange" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto", position: "relative" } },
      h("div", { style: { position: "absolute", top: 16, right: 20, zIndex: 5 } },
        h("div", { style: { background: "linear-gradient(135deg,#e8fdf4,#d4fbe9)", borderRadius: 10, padding: "8px 14px", fontSize: 11, color: "#0d7a52", boxShadow: "0 2px 12px rgba(16,168,138,.15)" } },
          h("span", { style: { fontWeight: 700 } }, "编制单位：浦川账　2Q　会企04表")
        )
      ),
      h("div", { style: { textAlign: "center", padding: "8px 0 12px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 24, letterSpacing: 8, margin: "4px 0 12px" } }, "所有者权益变动表"),
        h("p", { style: { textAlign: "left", fontFamily: "'SimSun','宋体',serif", fontSize: 12, margin: "5px 0 0", color: "#333" } }, "单位：元")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontFamily: "'SimSun','宋体',serif", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 12px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "项目"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "实收资本"),
            h("th", { style: { width: 90, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "资本公积"),
            h("th", { style: { width: 90, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "盈余公积"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "未分配利润"),
            h("th", { style: { width: 120, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "所有者权益合计")
          )
        ),
        h("tbody", null,
          [
            ["期初余额","3,000,000.00","80,000.00","210,000.00","439,140.10","3,729,140.10"],
            ["本期增减变动金额","0.00","0.00","0.00","683,112.43","683,112.43"],
            ["（一）综合收益总额","0.00","0.00","0.00","683,112.43","683,112.43"],
            ["期末余额","3,000,000.00","80,000.00","210,000.00","1,122,252.53","4,412,252.53","","total"]
          ].map(function(r, i){
            var isTotal = r[6] === "total";
            return h("tr", { key: "eq"+i, style: { background: isTotal ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isTotal ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 12px" } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[3]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[4]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[5])
            );
          })
        )
      ),
      h("div", { style: { display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20, padding: "14px 8px 0", fontFamily: "'SimSun','宋体',serif", fontSize: 12 } }, h("span", null, "企业负责人：林主管"), h("span", { style: { textAlign: "center" } }, "财务负责人：林会计"), h("span", { style: { textAlign: "right" } }, "制表人：周会计"))
    ),
    /* ====== 部门损益表 ====== */
    report === "deptPL" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto" } },
      h("div", { style: { textAlign: "center", padding: "8px 0 6px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 22, letterSpacing: 4, margin: "4px 0 6px" } }, "部门损益表"),
        h("p", { style: { fontSize: 11, color: "#888", marginTop: 0 } }, "2026年7月　管理报表口径")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "部门"),
            h("th", { style: { width: 120, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "营业收入"),
            h("th", { style: { width: 120, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "营业成本"),
            h("th", { style: { width: 100, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "边际贡献"),
            h("th", { style: { width: 100, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "部门利润"),
            h("th", { style: { width: 70, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "利润率")
          )
        ),
        h("tbody", null,
          [
            ["直播运营部","4,802,000.00","4,015,000.00","847,000.00","382,000.00","7.9%"],
            ["达人分销部","4,200,000.00","3,510,000.00","690,000.00","305,000.00","7.3%"],
            ["平台店铺部","3,000,480.00","2,460,480.00","540,000.00","229,800.00","7.7%"],
            ["供应链部","618,000.00","525,000.00","93,000.00","30,000.00","4.9%"],
            ["职能管理部（费用中心）","—","—","—","-180,000.00","—"],
            ["合计","12,680,400.00","10,510,400.00","2,170,000.00","766,800.00","6.0%","","total"]
          ].map(function(r, i){
            var isTotal = r[7] === "total";
            return h("tr", { key: "dp"+i, style: { background: isTotal ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isTotal ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px" } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[3]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[4]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "center", fontVariantNumeric: "tabular-nums" } }, r[5])
            );
          })
        )
      ),
      /* AI 经营解读 */
      h("div", { style: { marginTop: 16, borderLeft: "3px solid #6254d9", background: "#f8f7fc", borderRadius: "0 10px 10px 0", padding: "14px 18px" } },
        h("strong", { style: { display: "block", marginBottom: 6, fontSize: 13, color: "#1a1a2e" } }, "AI 经营解读"),
        h("p", { style: { margin: 0, fontSize: 12, color: "#555", lineHeight: 1.7 } }, "各部门收入合计与营业收入一致；直播运营部与达人分销部贡献主要利润，职能管理部为费用中心。公司净利润在分部门利润基础上进一步扣除未分配总部费用后列示。")
      )
    ),
    /* ====== 产品线利润表 ====== */
    report === "productLinePL" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto" } },
      h("div", { style: { textAlign: "center", padding: "8px 0 6px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 22, letterSpacing: 4, margin: "4px 0 6px" } }, "产品线利润表"),
        h("p", { style: { fontSize: 11, color: "#888", marginTop: 0 } }, "2026年7月　管理报表口径")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "产品线"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "收入"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "成本"),
            h("th", { style: { width: 100, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "毛利"),
            h("th", { style: { width: 60, border: "1px solid #ddd", padding: "10px 6px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "毛利率"),
            h("th", { style: { width: 100, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "费用"),
            h("th", { style: { width: 100, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "净利润")
          )
        ),
        h("tbody", null,
          [
            ["蓝牙耳机","5,200,000.00","3,380,000.00","1,820,000.00","35.0%","960,000.00","860,000.00"],
            ["智能手环","3,600,000.00","2,448,000.00","1,152,000.00","32.0%","700,000.00","452,000.00"],
            ["充电配件","2,480,400.00","1,612,260.00","868,140.00","35.0%","400,000.00","408,140.00"],
            ["家居小电","1,400,000.00","1,015,000.00","385,000.00","27.5%","320,000.00","65,000.00"],
            ["合计","12,680,400.00","8,455,260.00","4,225,140.00","33.3%","2,380,000.00","1,845,140.00","","total"]
          ].map(function(r, i){
            var isTotal = r[8] === "total";
            return h("tr", { key: "pl"+i, style: { background: isTotal ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isTotal ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px" } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[3]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 6px", textAlign: "center", fontVariantNumeric: "tabular-nums" } }, r[4]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[5]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[6])
            );
          })
        )
      ),
      /* AI 经营解读 */
      h("div", { style: { marginTop: 16, borderLeft: "3px solid #6254d9", background: "#f8f7fc", borderRadius: "0 10px 10px 0", padding: "14px 18px" } },
        h("strong", { style: { display: "block", marginBottom: 6, fontSize: 13, color: "#1a1a2e" } }, "AI 经营解读"),
        h("p", { style: { margin: 0, fontSize: 12, color: "#555", lineHeight: 1.7 } }, "蓝牙耳机与充电配件毛利率最高（35%）；家居小电毛利率偏低（27.5%）需关注定价与成本。各产品线毛利润合计为分部门口径，未包含未分配总部费用。")
      )
    ),
    /* ====== 费用明细表 ====== */
    report === "expenseDetail" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto" } },
      h("div", { style: { textAlign: "center", padding: "8px 0 6px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 22, letterSpacing: 4, margin: "4px 0 6px" } }, "费用明细表"),
        h("p", { style: { fontSize: 11, color: "#888", marginTop: 0 } }, "2026年7月　管理报表口径")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "费用项目"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "本期金额"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年度预算"),
            h("th", { style: { width: 60, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "执行率"),
            h("th", { style: { width: 60, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "同比"),
            h("th", { style: { width: 160, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "说明")
          )
        ),
        h("tbody", null,
          [
            ["平台佣金费","920,000.00","1,000,000.00","92.0%","+5.1%","平台费率稳定"],
            ["税费配置费","760,000.00","950,000.00","89.4%","-22.4%","大促税法降幅"],
            ["主播达人分成","460,000.00","500,000.00","92.0%","+18.0%","达人头部扩张"],
            ["物流履约费","220,000.00","240,000.00","91.7%","+3.0%","履约效率提升"],
            ["售后维修费","160,000.00","180,000.00","88.9%","-6.0%","退货率可控"],
            ["管理费用","303,600.00","320,000.00","94.9%","+4.5%","薪酬调整"],
            ["财务费用","100,000.00","120,000.00","83.3%","-6.0%","利息支出下降"]
          ].map(function(r, i){
            var execRate = parseFloat(r[3]);
            var execColor = execRate > 95 ? "#e24d4d" : execRate > 85 ? "#f5a623" : "#1a9a68";
            var yoyVal = r[4];
            var yoyColor = yoyVal.indexOf("+") !== -1 && parseFloat(yoyVal) > 10 ? "#e24d4d" : yoyVal.indexOf("-") !== -1 ? "#1a9a68" : "#555";
            return h("tr", { key: "ed"+i, style: { background: i % 2 === 0 ? "#fff" : "#fafbff" } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px" } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "center", fontVariantNumeric: "tabular-nums", color: execColor, fontWeight: 700 } }, r[3]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "center", fontVariantNumeric: "tabular-nums", color: yoyColor } }, r[4]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", fontSize: 11.5, color: "#6f788b" } }, r[5])
            );
          })
        )
      )
    ),
    /* ====== 预算执行表（占位） ====== */
    report === "budgetExec" && h("article", { className: "panel", style: { padding: "18px 22px", overflow: "auto" } },
      h("div", { style: { textAlign: "center", padding: "8px 0 6px", color: "#181818" } },
        h("h2", { style: { fontFamily: "'SimSun','宋体',serif", fontSize: 22, letterSpacing: 4, margin: "4px 0 6px" } }, "预算执行表"),
        h("p", { style: { fontSize: 11, color: "#888", marginTop: 0 } }, "2026年7月　管理报表口径")
      ),
      h("table", { style: { width: "100%", borderCollapse: "collapse", border: "1px solid #ddd", fontSize: 13 } },
        h("thead", null,
          h("tr", null,
            h("th", { style: { border: "1px solid #ddd", padding: "10px 14px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "预算科目"),
            h("th", { style: { width: 120, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "年度预算"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "已执行"),
            h("th", { style: { width: 70, border: "1px solid #ddd", padding: "10px 8px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "执行进度"),
            h("th", { style: { width: 110, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", textAlign: "center", fontWeight: 700 } }, "剩余"),
            h("th", { style: { width: 130, border: "1px solid #ddd", padding: "10px 10px", background: "#fafafa", fontWeight: 700, textAlign: "left" } }, "状态")
          )
        ),
        h("tbody", null,
          [
            ["销售费用","6,000,000.00","2,340,000.00","39.0%","3,660,000.00","正常"],
            ["管理费用","4,200,000.00","1,820,000.00","43.3%","2,380,000.00","正常"],
            ["研发费用","2,600,000.00","1,050,000.00","40.4%","1,550,000.00","正常"],
            ["采购预算","92,000,000.00","36,800,000.00","38.9%","56,200,000.00","正常"],
            ["市场推广","8,000,000.00","3,480,000.00","43.5%","4,520,000.00","正常（关注：时间略快进）"],
            ["固定资产购置","1,500,000.00","566,000.00","37.7%","934,000.00","正常"],
            ["合计","114,300,000.00","46,056,000.00","39.4%","69,244,000.00","—","","total"]
          ].map(function(r, i){
            var isTotal = r[7] === "total";
            return h("tr", { key: "bg"+i, style: { background: isTotal ? "#f0f4ff" : (i % 2 === 0 ? "#fff" : "#fafbff"), fontWeight: isTotal ? 700 : 400 } },
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 14px" } }, r[0]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[1]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[2]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 8px", textAlign: "center", fontVariantNumeric: "tabular-nums" } }, r[3]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", textAlign: "right", fontVariantNumeric: "tabular-nums" } }, r[4]),
              h("td", { style: { border: "1px solid #e8e8e8", padding: "9px 10px", fontSize: 11.5, color: isTotal ? "#333" : (r[5].indexOf("关注") !== -1 ? "#f5a623" : "#1a9a68") } }, r[5])
            );
          })
        )
      ),
      /* AI 经营解读 */
      h("div", { style: { marginTop: 16, borderLeft: "3px solid #6254d9", background: "#f8f7fc", borderRadius: "0 10px 10px 0", padding: "14px 18px" } },
        h("strong", { style: { display: "block", marginBottom: 6, fontSize: 13, color: "#1a1a2e" } }, "AI 经营解读"),
        h("p", { style: { margin: 0, fontSize: 12, color: "#555", lineHeight: 1.7 } }, "截至7月整体预算执行进度 39.4%，与时间进度（约58%）相比偏慢，主因采购与市场推广节奏后移；市场推广执行进度高于时间进度，建议复核投放计划。")
      )
    ),
  );
}
function ClosingHZView({ role }) {
  const h = React.createElement;
  const items = [
    {i:"折",t:"固定资产折旧",d:"根据资产卡片自动计算本期折旧",v:"¥18,600.00",s:"good",l:"已计算"},
    {i:"摊",t:"长期待摊费用",d:"按剩余摊销期自动分摊",v:"¥6,400.00",s:"good",l:"已计算"},
    {i:"税",t:"增值税及附加税费",d:"依据销项、进项和计税基础计提",v:"¥22,735.21",s:"good",l:"已计算"},
    {i:"损",t:"期间损益结转",d:"收入费用科目结转至本年利润",v:"¥459,585.00",s:"notice",l:"待生成"}
  ];
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "PERIOD END", title: "期末结转", description: "记账会计准备结转草稿，会计负责人复核并完成结账。", action: h("button", { className: "primary" }, "复核并执行期末结转") }),
    h("div", { style: { display: "flex", alignItems: "center", background: "#fff", border: "1px solid #e8eaf0", borderRadius: 13, padding: 22, marginBottom: 17 } },
      [{s:"✓",t:"业务入账",d:"1,105张凭证",done:!0},{s:"✓",t:"账实核对",d:"全部通过",done:!0},{s:"3",t:"自动结转",d:"待生成6张",done:!1,current:!0},{s:"4",t:"报表检查",d:"尚未执行",done:!1},{s:"5",t:"月末结账",d:"尚未执行",done:!1}].map((c, i) => h(React.Fragment, { key: i },
        h("div", { style: { flex: 1, textAlign: "center" } },
          h("span", { style: { display: "grid", placeItems: "center", width: 32, height: 32, margin: "auto", borderRadius: "50%", background: c.done ? "#e5f6ee" : c.current ? "#6254d9" : "#edf0f5", color: c.done ? "#1a9a68" : c.current ? "#fff" : "#9299a8", fontWeight: 700 } }, c.s),
          h("b", { style: { display: "block", fontSize: 12, margin: "8px 0 4px" } }, c.t), h("small", { style: { display: "block", fontSize: 9, color: "#6f788b" } }, c.d)
        ),
        i < 4 && h("i", { style: { height: 1, background: "#d9dce4", flex: .35, fontStyle: "normal" } })
      ))
    ),
    h("div", { className: "two-columns" },
      items.map((x, i) => h("article", { className: "panel", key: i, style: { display: "grid", gridTemplateColumns: "45px 1fr auto", alignItems: "center", gap: 14 } },
        h("span", { style: { width: 42, height: 42, display: "grid", placeItems: "center", borderRadius: 11, background: "#eeecff", color: "#6254d9", fontWeight: 800 } }, x.i),
        h("div", null, h("h3", { style: { fontSize: 13, margin: 0 } }, x.t), h("p", { style: { margin: 0, color: "#6f788b", fontSize: 11 } }, x.d)),
        h("b", { style: { fontSize: 16 } }, x.v),
        h("i", { style: { gridColumn: 3, fontStyle: "normal" } }, h(Status, { tone: x.s === "good" ? "green" : "amber" }, x.l))
      ))
    )
  );
}

function TaxView({ role }) {
  const h = React.createElement;
  const [confirmed, setConfirmed] = useState(false);
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "TAX FILING", title: "纳税申报", description: "复核申报表、税会差异与勾稽关系，确认后由授权人员提交。", action: h("button", { className: "primary" }, "复核申报表") }),
    h("section", { className: "metrics-grid" },
      [{l:"销项税额",v:"¥1,486,320",n:"已与开票数据核对",c:""},{l:"进项税额",v:"¥428,360",n:"4笔待用途确认",c:""},{l:"预计应纳增值税",v:"¥1,057,960",n:"未包含上期留抵",c:""},{l:"账票差异",v:"¥12,840",n:"3项需要说明",c:"#e24d4d"}].map(m => h("article", { className: "metric-card", key: m.l }, h("div", { className: "metric-head" }, h("span", null, m.l)), h("strong", { style: m.c ? { color: m.c } : undefined }, m.v), h("div", { className: "metric-foot" }, h("span", null, m.n))))
    ),
    h("article", { className: "panel", style: { marginBottom: 16 } },
      h("div", { className: "panel-title" }, h("div", null, h("h2", null, "2026年7月申报清册"), h("p", null, "税款所属期：2026-07-01 至 2026-07-31")), h("span", { style: { fontSize: 9, background: "#f2f3f6", padding: "5px 8px", borderRadius: 10 } }, "申报截止：2026-08-17")),
      [["增","增值税及附加税费申报表","一般纳税人 · 1张主表＋6张附表","应补（退）税额 ¥1,080,695.21","notice"],["企","企业所得税月（季）度预缴纳税申报表","A类 · 季度申报","本期应补所得税 ¥153,195.00","notice"],["印","财产和行为税纳税申报表","印花税 · 按次/按季","本期应纳税额 ¥3,842.60","good"]].map((t, i) => h("div", { key: i, style: { display: "grid", gridTemplateColumns: "42px 1fr auto auto 45px", alignItems: "center", gap: 14, padding: "16px 0", borderBottom: "1px solid #e8eaf0" } },
        h("span", { style: { width: 38, height: 38, display: "grid", placeItems: "center", borderRadius: 10, background: "#eeecff", color: "#6254d9", fontWeight: 800 } }, t[0]),
        h("div", null, h("strong", { style: { display: "block", fontSize: 11 } }, t[1]), h("small", { style: { display: "block", color: "#6f788b", marginTop: 4 } }, t[2])),
        h("b", { style: { fontSize: 12 } }, t[3]), h(Status, { tone: t[4] === "good" ? "green" : "amber" }, t[4] === "good" ? "校验通过" : "待复核"), h("button", { className: "link", style: { fontSize: 10 } }, "预览")
      ))
    ),
    h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, padding: "14px 18px", background: "#fff", border: "1px solid #e8edf3", borderRadius: 12, boxShadow: "0 3px 12px rgba(30,53,84,.04)" } },
      h("label", { style: { display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#4a5568", cursor: "pointer" } },
        h("input", { type: "checkbox", checked: confirmed, onChange: (e) => setConfirmed(e.target.checked), style: { width: 16, height: 16, cursor: "pointer" } }),
        "我已复核申报数据，并确认由授权人员执行正式申报"
      ),
      h("button", { className: "primary", disabled: !confirmed, style: { opacity: confirmed ? 1 : 0.45, pointerEvents: confirmed ? "auto" : "none" } }, "提交申报清册")
    )
  );
}

function SettingsView({ role }) {
  const h = React.createElement;
  const connections = [
    {l:"U8",n:"用友 U8 OpenAPI",d:"上海、广州等3家公司 · 3个账套",s:"good",t:"运行正常",m:"最近同步：2分钟前",c:"blue"},
    {l:"金",n:"金蝶云星空 WebAPI",d:"杭州、成都等3家公司 · 4个账套",s:"good",t:"运行正常",m:"最近同步：5分钟前",c:"orange"},
    {l:"猫",n:"天猫 / 淘宝",d:"8个店铺 · 订单与结算单",s:"good",t:"已授权",m:"最近同步：10分钟前",c:"red"},
    {l:"抖",n:"抖音电商",d:"5个店铺 · 订单与结算单",s:"notice",t:"1项提醒",m:"授权将在28天后到期",c:"dark"}
  ];
  const bgMap = {blue:"#e8f0ff",orange:"#fff0e2",red:"#ffecef",dark:"#222436"};
  const colorMap = {blue:"#2b6bc5",orange:"#de6e25",red:"#db344b",dark:"#fff"};
  return h(React.Fragment, null,
    h(PageHeader, { eyebrow: "INTEGRATIONS", title: "系统连接", description: "通过统一适配层连接各法人公司的ERP与电商平台。", action: h("button", { className: "primary" }, "＋ 新增连接") }),
    h("div", { className: "two-columns" },
      connections.map((c, i) => h("article", { className: "panel", key: i, style: { display: "grid", gridTemplateColumns: "48px 1fr auto", alignItems: "center", gap: "10px 15px" } },
        h("span", { style: { width: 46, height: 46, display: "grid", placeItems: "center", borderRadius: 12, fontWeight: 800, background: bgMap[c.c], color: colorMap[c.c], gridRow: "1/3" } }, c.l),
        h("div", null, h("h3", { style: { fontSize: 13, margin: 0 } }, c.n), h("p", { style: { margin: 0, color: "#6f788b", fontSize: 10 } }, c.d)),
        h(Status, { tone: c.s === "good" ? "green" : "amber" }, c.t),
        h("small", { style: { gridColumn: 2, color: "#6f788b", fontSize: 10 } }, c.m),
        h("button", { className: "secondary small", style: { gridColumn: 3 } }, c.s === "notice" ? "续期授权" : "管理映射")
      ))
    )
  );
}

function LeaderWorkbench({ navigate }) {
  const tasks = [
    ["高", "复核 12 张待审核凭证及 AI 分录建议", "原始凭证 / 凭证填制", "今日 11:30", "overview"],
    ["高", "审批迅达物流 ¥28.64 万付款申请", "资金收付 · 已完成合规校验", "今日 14:00", "payable"],
    ["中", "复核 3 项平台结算与银行对账差异", "平台结算 / 银行对账", "今日 16:00", "cash"],
    ["中", "复核本期会计报表口径与关键勾稽关系", "会计报表", "今日 18:00", "overview"]
  ];
  const modules = [
    ["智能采集与原始凭证", "4 份平台结算单已识别，12 张凭证等待复核", "overview"],
    ["资金收付与银行对账", "5 笔未匹配流水，3 项调节事项待确认", "cash"],
    ["凭证、账簿与报表", "账税一致率 98.6%，重点关注报表勾稽与列报口径", "overview"],
    ["风险、税务与经营分析", "6 项 AI 诊断需要负责人决策与闭环", "risk"]
  ];
  return /*#__PURE__*/React.createElement(React.Fragment, null,
  /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "财务负责人 · 衡账 AI 协同工作台", title: "我的工作台", description: "汇集衡账 AI 的采集、核算、资金、报表、税务和风险事项；仅展示需要负责人复核、审批或决策的内容。", action: /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => navigate("risk") }, "处理风险与异常") }),
  /*#__PURE__*/React.createElement("div", { className: "access-notice" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "负责人权限已启用"), /*#__PURE__*/React.createElement("small", null, "可查看全局看板、AI 诊断、风险异常，并对付款、结转和报表执行复核审批。"))),
  /*#__PURE__*/React.createElement("section", { className: "metrics-grid employee-metrics" },
  /*#__PURE__*/React.createElement(MetricCard, { label: "待复核凭证", value: "12张", trend: "AI 已预填", note: "原始凭证与分录", tone: "blue" }),
  /*#__PURE__*/React.createElement(MetricCard, { label: "待审批事项", value: "5项", trend: "2项今天到期", note: "付款与期末结转", tone: "amber" }),
  /*#__PURE__*/React.createElement(MetricCard, { label: "待处理风险", value: "6项", trend: "3项高优先级", note: "资金、账税与经营", tone: "red" }),
  /*#__PURE__*/React.createElement(MetricCard, { label: "账税一致率", value: "98.6%", trend: "+1.2%", note: "本期核算质量", tone: "teal" })),
  /*#__PURE__*/React.createElement("div", { className: "two-columns workbench-layout" },
  /*#__PURE__*/React.createElement("article", { className: "panel my-task-panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "负责人待办"), /*#__PURE__*/React.createElement("p", null, "按影响程度与截止时间排序")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, tasks.length, "项待处理")), tasks.map((t) => /*#__PURE__*/React.createElement("button", { className: "my-task", key: t[1], onClick: () => navigate(t[4]) }, /*#__PURE__*/React.createElement(Status, { tone: t[0] === "高" ? "red" : "amber" }, t[0]), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, t[1]), /*#__PURE__*/React.createElement("small", null, t[2])), /*#__PURE__*/React.createElement("time", null, t[3]), /*#__PURE__*/React.createElement("b", null, "›")))),
  /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "衡账 AI 工作域"), /*#__PURE__*/React.createElement("p", null, "负责人可一站式掌握全链路处理状态"))), modules.map((m) => /*#__PURE__*/React.createElement("button", { className: "attention-item", key: m[0], onClick: () => navigate(m[2]) }, /*#__PURE__*/React.createElement("i", { className: "risk-icon blue" }, "账"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, m[0]), /*#__PURE__*/React.createElement("small", null, m[1])), /*#__PURE__*/React.createElement("b", null, "›"))))));
}

function EmployeeWorkbench({ role, navigate }) {
  const specialist = role === "财务专员";
  const metrics = specialist ?
  [["待审核原始凭证", "12张", "AI 已完成识别与归类"], ["待填制凭证", "8张", "待确认会计科目与税率"], ["平台账单待对账", "3份", "佣金、退款与运费险待核"], ["期末结转任务", "2 / 5", "待提交负责人复核"]] :
  [["待导入银行流水", "2份", "需补充银行回单"], ["未匹配银行流水", "5笔", "等待认领业务对象"], ["银行对账进度", "2 / 3", "1个账户待完成"]];
  const tasks = specialist ?
  [
  ["高", "复核天猫旗舰店结算单的 AI 拆分结果", "智能采集 / 原始凭证", "今天 12:00", "receivable"],
  ["高", "复核付款资料中的合同、发票与验收依据", "原始凭证复核", "今天 16:00", "hz-sourcevoucher"],
  ["中", "完成抖音平台佣金、退款与运费险对账", "平台结算对账", "今天 18:00", "receivable"],
  ["中", "完成 7 月期末结转草稿并归档结转依据", "期末结转", "7月15日", "closing"]] :

  [
  ["高", "执行迅达物流服务已授权付款", "资金收付 / 付款执行", "今天 14:00", "cash"],
  ["高", "导入并匹配招商银行当日流水", "银行流水", "今天 16:00", "cash"],
  ["中", "上传付款回单并登记银行日记账", "资金收付", "今天 18:00", "cash"],
  ["中", "完成工商银行余额调节事项确认", "银行对账", "7月15日", "closing"]];

  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: `${role} · 个人工作空间`, title: "我的工作台", description: specialist ? "集中处理分配给我的应收应付、月结和数据质量任务。" : "集中处理账户流水、已审批付款、回款登记和银行对账。", action: /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => navigate(specialist ? "receivable" : "cash") }, specialist ? "处理应收任务" : "进入资金管理") }), /*#__PURE__*/
  React.createElement("div", { className: "access-notice" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "当前以", role, "权限登录"), /*#__PURE__*/React.createElement("small", null, "仅显示与本岗位相关的菜单、数据和操作；无权访问的页面不会出现在导航中。"))), /*#__PURE__*/
  React.createElement("section", { className: "metrics-grid employee-metrics" }, metrics.map((m, i) => /*#__PURE__*/React.createElement("article", { className: "employee-metric", key: m[0] }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, m[0]), /*#__PURE__*/React.createElement("i", null, i + 1)), /*#__PURE__*/React.createElement("strong", null, m[1]), /*#__PURE__*/React.createElement("small", null, m[2])))), /*#__PURE__*/
  React.createElement("div", { className: "two-columns workbench-layout" }, /*#__PURE__*/React.createElement("article", { className: "panel my-task-panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "我的待办任务"), /*#__PURE__*/React.createElement("p", null, "按照风险等级和截止时间排序")), /*#__PURE__*/React.createElement(Status, { tone: "red" }, tasks.length, "项待处理")), tasks.map((t, i) => /*#__PURE__*/React.createElement("button", { className: "my-task", key: t[1], onClick: () => navigate(t[4]) }, /*#__PURE__*/React.createElement(Status, { tone: t[0] === "高" ? "red" : "amber" }, t[0]), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, t[1]), /*#__PURE__*/React.createElement("small", null, t[2])), /*#__PURE__*/React.createElement("time", null, t[3]), /*#__PURE__*/React.createElement("b", null, "›")))), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, specialist ? "本周工作进度" : "今日收付概况"), /*#__PURE__*/React.createElement("p", null, specialist ? "仅统计分配给我的任务" : "仅显示本人可操作的账户范围"))), specialist ? /*#__PURE__*/React.createElement("div", { className: "personal-progress" }, [["应收催收", 4, 6], ["付款复核", 3, 4], ["月结任务", 2, 5], ["数据修正", 1, 3]].map((x) => /*#__PURE__*/React.createElement("div", { key: x[0] }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, x[0]), /*#__PURE__*/React.createElement("small", null, x[1], " / ", x[2])), /*#__PURE__*/React.createElement("div", { className: "progress" }, /*#__PURE__*/React.createElement("i", { style: { width: `${Number(x[1]) / Number(x[2]) * 100}%` } }))))) : /*#__PURE__*/React.createElement("div", { className: "cash-actions" }, /*#__PURE__*/React.createElement("button", { onClick: () => navigate("cash") }, /*#__PURE__*/React.createElement("i", null, "收"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "待登记回款"), /*#__PURE__*/React.createElement("small", null, "2笔 · ¥18.00万")), /*#__PURE__*/React.createElement("b", null, "›")), /*#__PURE__*/React.createElement("button", { onClick: () => navigate("cash") }, /*#__PURE__*/React.createElement("i", null, "账"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "未匹配流水"), /*#__PURE__*/React.createElement("small", null, "5笔等待确认")), /*#__PURE__*/React.createElement("b", null, "›")), /*#__PURE__*/React.createElement("button", { onClick: () => navigate("closing") }, /*#__PURE__*/React.createElement("i", null, "对"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "银行对账"), /*#__PURE__*/React.createElement("small", null, "1个账户未完成")), /*#__PURE__*/React.createElement("b", null, "›")))))
  );
}

function BlueprintView({ navigate }) {
  const roles = [
  { name: "财务负责人", tag: "管理与决策", goal: "快速判断财务是否安全、哪些事项需要决策", work: ["查看资金、应收、预算与风险", "审批大额或异常付款", "分派风险并监督处理", "复核会计报表和管理报告"], pages: "财务总览 · 风险中心 · 付款审批 · 会计报表", color: "blue" },
  { name: "财务专员", tag: "核算与协同", goal: "减少手工汇总，让应收与月结有明确闭环", work: ["维护应收与凭证台账", "催收逾期账款并记录结果", "完成对账和数据质量检查", "执行期末结转与月结任务"], pages: "应收管理 · 记账凭证 · 月结任务 · 数据导入", color: "teal" },
  { name: "出纳", tag: "资金与收付", goal: "确保每笔收付款有依据、可追溯并及时对账", work: ["维护银行账户和资金流水", "执行已审批付款并上传回单", "登记客户回款并匹配应收", "处理银行未达账项"], pages: "资金管理 · 待付款清单 · 银行流水 · 对账任务", color: "amber" }];

  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "验收重点 01 · 用户与场景", title: "角色、工作流程与系统承载", description: "明确谁在什么场景使用系统，以及看板和工作流如何支持其工作。", action: /*#__PURE__*/React.createElement("button", { className: "secondary", onClick: () => navigate("overview") }, "返回业务原型") }), /*#__PURE__*/
  React.createElement("div", { className: "acceptance-lead" }, /*#__PURE__*/React.createElement("i", null, "01"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "汇报结论"), /*#__PURE__*/React.createElement("p", null, "本 Demo 服务单家公司财务部门，核心用户为财务负责人、财务专员和出纳；负责人通过看板发现和决策，员工通过任务与流程完成执行，所有异常最终回到负责人可监督的闭环。"))), /*#__PURE__*/
  React.createElement("div", { className: "role-blueprint-grid" }, roles.map((r, i) => /*#__PURE__*/React.createElement("article", { className: `role-card ${r.color}`, key: r.name }, /*#__PURE__*/React.createElement("div", { className: "role-title" }, /*#__PURE__*/React.createElement("i", null, i + 1), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("h2", null, r.name), /*#__PURE__*/React.createElement(Status, { tone: r.color === 'teal' ? 'green' : r.color }, r.tag))), /*#__PURE__*/React.createElement("p", { className: "role-goal" }, "“", r.goal, "”"), /*#__PURE__*/React.createElement("h3", null, "典型工作"), /*#__PURE__*/React.createElement("ul", null, r.work.map((w) => /*#__PURE__*/React.createElement("li", { key: w }, w))), /*#__PURE__*/React.createElement("div", { className: "role-pages" }, /*#__PURE__*/React.createElement("span", null, "系统承载页面"), /*#__PURE__*/React.createElement("strong", null, r.pages))))), /*#__PURE__*/
  React.createElement("article", { className: "panel process-map" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "三条核心业务闭环"), /*#__PURE__*/React.createElement("p", null, "用于会议演示时说明“看板发现问题后，系统如何推动处理”")), /*#__PURE__*/React.createElement(Status, { tone: "green" }, "均已在原型中体现")), /*#__PURE__*/
  React.createElement("div", { className: "process-row" }, /*#__PURE__*/React.createElement("b", null, "应收催收"), ["系统识别逾期", "专员领取任务", "联系客户并记录", "承诺日期提醒", "回款匹配核销", "负责人看关闭结果"].map((x, i) => /*#__PURE__*/React.createElement("span", { key: x }, /*#__PURE__*/React.createElement("i", null, i + 1), x))), /*#__PURE__*/
  React.createElement("div", { className: "process-row" }, /*#__PURE__*/React.createElement("b", null, "付款控制"), ["员工提交申请", "财务检查资料", "预算与重复检查", "负责人审批", "出纳执行付款", "回单与凭证归档"].map((x, i) => /*#__PURE__*/React.createElement("span", { key: x }, /*#__PURE__*/React.createElement("i", null, i + 1), x))), /*#__PURE__*/
  React.createElement("div", { className: "process-row" }, /*#__PURE__*/React.createElement("b", null, "月结协同"), ["生成月结清单", "分配责任人", "员工完成任务", "异常自动升级", "负责人复核", "锁定并沉淀报表"].map((x, i) => /*#__PURE__*/React.createElement("span", { key: x }, /*#__PURE__*/React.createElement("i", null, i + 1), x)))
  ), /*#__PURE__*/
  React.createElement("div", { className: "two-columns explanation-grid" }, /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "负责人看板的六个方面"), /*#__PURE__*/React.createElement("p", null, "回答资金、经营、债权债务、预算、风险和执行问题"))), /*#__PURE__*/React.createElement("div", { className: "aspect-grid" }, [["资金安全", "账户余额、现金流、资金缺口"], ["经营结果", "收入、支出、利润及趋势"], ["债权债务", "应收、逾期、应付、近期付款"], ["预算费用", "预算执行、费用结构、超预算"], ["风险异常", "高风险事项、责任人、处理进度"], ["部门执行", "审批待办、月结进度、数据迟报"]].map((x, i) => /*#__PURE__*/React.createElement("button", { key: x[0], onClick: () => navigate(["cash", "overview", "receivable", "budget", "risk", "closing"][i]) }, /*#__PURE__*/React.createElement("i", null, i + 1), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, x[0]), /*#__PURE__*/React.createElement("small", null, x[1])), /*#__PURE__*/React.createElement("b", null, "›"))))), /*#__PURE__*/
  React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "权限设计原则"), /*#__PURE__*/React.createElement("p", null, "Demo展示角色差异，真实权限需驻场确认"))), /*#__PURE__*/React.createElement("div", { className: "permission-list" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "负责人"), /*#__PURE__*/React.createElement("span", null, "查看全量汇总与明细；审批、分派、复核；不直接修改业务原始数据。")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Status, { tone: "green" }, "财务专员"), /*#__PURE__*/React.createElement("span", null, "维护职责范围内台账和任务；不能审批自己的付款申请。")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "出纳"), /*#__PURE__*/React.createElement("span", null, "查看账户及已审批付款；不能修改审批意见和预算。")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(Status, { tone: "gray" }, "共同原则"), /*#__PURE__*/React.createElement("span", null, "敏感金额按角色授权，关键修改留操作日志，查看范围遵循最小必要。")))))
  );
}

function DataRequirementView() {
  const [scope, setScope] = useState("全部模块");
  const rows = [
  { module: "财务总览", metrics: "可用资金、本月收支、利润、风险数", fields: "公司、日期、账户余额、收入、成本、费用、风险等级", source: "财务日报、银行流水、应收应付表", owner: "财务负责人", freq: "每日 10:00", way: "系统汇总" },
  { module: "资金管理", metrics: "账户余额、净现金流、7/30天资金缺口", fields: "账户、交易日期、摘要、收支方向、金额、余额、计划日期", source: "银行流水、资金计划表", owner: "出纳", freq: "每日 / 流水准实时", way: "WorkBuddy上传" },
  { module: "应收管理", metrics: "应收余额、逾期金额、账龄、回款率", fields: "客户、单据号、应收日、到期日、应收额、已收额、责任人", source: "销售/ERP、应收台账、回款流水", owner: "应收会计", freq: "每日", way: "接口或模板" },
  { module: "应付付款", metrics: "应付余额、近7日应付、待审批、大额异常", fields: "供应商、合同、发票、申请人、金额、预算项、状态、支付日", source: "采购/ERP、OA审批、付款计划", owner: "应付会计", freq: "提交时 / 每日", way: "流程同步" },
  { module: "预算执行", metrics: "预算执行率、剩余预算、费用环比、超预算", fields: "部门、项目、预算科目、年度预算、已用、占用、申请金额", source: "预算表、费用报销、付款申请", owner: "预算负责人", freq: "每周 / 申请时", way: "模板+流程" },
  { module: "库存管理", metrics: "存货总额、周转天数、AI预警、库存状态分布", fields: "存货名称、分类、数量、金额、周转天数、库存状态、预警等级", source: "ERP/WMS、采购入库、生产领料", owner: "仓储负责人", freq: "每日 / 实时", way: "系统同步" },
  { module: "月结任务", metrics: "完成率、逾期任务、平均耗时、异常数", fields: "期间、任务、负责人、截止时间、状态、附件、复核人", source: "月结任务清单", owner: "任务负责人", freq: "状态变化时", way: "系统录入" },
  { module: "风险异常", metrics: "待处理、高风险、本周关闭、处理时长", fields: "规则、对象、触发值、阈值、责任人、状态、处理记录", source: "各模块计算结果", owner: "系统+负责人", freq: "数据更新时", way: "规则自动生成" }];

  const shown = scope === "全部模块" ? rows : rows.filter((r) => r.module === scope);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "验收重点 02 · 数据需求", title: "指标、字段、来源与更新责任", description: "从页面指标反推数据字段和归集机制，形成后续接入的数据台账。", action: /*#__PURE__*/React.createElement("button", { className: "secondary" }, "导出数据需求清单") }), /*#__PURE__*/
  React.createElement("div", { className: "acceptance-lead" }, /*#__PURE__*/React.createElement("i", null, "02"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "汇报结论"), /*#__PURE__*/React.createElement("p", null, "Demo数据采用模拟数据，但每个指标都应能追溯到字段、来源系统、数据责任人与更新时间。真实项目先建立数据台账和标准模板，再根据接口条件逐步从人工上传切换为自动同步。"))), /*#__PURE__*/
  React.createElement("article", { className: "panel data-catalog" }, /*#__PURE__*/React.createElement("div", { className: "catalog-tools" }, /*#__PURE__*/React.createElement("div", { className: "tabs" }, ["全部模块", ...rows.map((r) => r.module)].map((x) => /*#__PURE__*/React.createElement("button", { key: x, className: scope === x ? 'active' : '', onClick: () => setScope(x) }, x))), /*#__PURE__*/React.createElement(Status, { tone: "blue" }, "数据字典 V0.1")), /*#__PURE__*/
  React.createElement("div", { className: "requirement-table" }, /*#__PURE__*/React.createElement("div", { className: "req-row req-head" }, /*#__PURE__*/React.createElement("span", null, "模块"), /*#__PURE__*/React.createElement("span", null, "核心指标"), /*#__PURE__*/React.createElement("span", null, "关键字段（示意）"), /*#__PURE__*/React.createElement("span", null, "来源"), /*#__PURE__*/React.createElement("span", null, "责任人"), /*#__PURE__*/React.createElement("span", null, "频率"), /*#__PURE__*/React.createElement("span", null, "归集方式")), shown.map((r) => /*#__PURE__*/React.createElement("div", { className: "req-row", key: r.module }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, r.module)), /*#__PURE__*/React.createElement("span", null, r.metrics), /*#__PURE__*/React.createElement("span", null, r.fields), /*#__PURE__*/React.createElement("span", null, r.source), /*#__PURE__*/React.createElement("span", null, r.owner), /*#__PURE__*/React.createElement("span", null, r.freq), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(Status, { tone: r.way.includes('WorkBuddy') ? 'green' : 'gray' }, r.way)))))
  ), /*#__PURE__*/
  React.createElement("article", { className: "panel workbuddy-panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "通过 WorkBuddy 向财务系统传递数据"), /*#__PURE__*/React.createElement("p", null, "Demo展示通用可落地方案；接口能力、身份认证和触发方式需驻场确认")), /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "方案接口预留")), /*#__PURE__*/
  React.createElement("div", { className: "workbuddy-flow" }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, "1"), /*#__PURE__*/React.createElement("b", null, "系统发布数据任务"), /*#__PURE__*/React.createElement("small", null, "模板、期间、截止时间和责任人")), /*#__PURE__*/React.createElement("em", null, "→"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, "2"), /*#__PURE__*/React.createElement("b", null, "员工在 WorkBuddy 提交"), /*#__PURE__*/React.createElement("small", null, "填写表单或上传 Excel/CSV")), /*#__PURE__*/React.createElement("em", null, "→"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, "3"), /*#__PURE__*/React.createElement("b", null, "调用系统接收接口"), /*#__PURE__*/React.createElement("small", null, "传员工、公司、期间和文件标识")), /*#__PURE__*/React.createElement("em", null, "→"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, "4"), /*#__PURE__*/React.createElement("b", null, "暂存与规则校验"), /*#__PURE__*/React.createElement("small", null, "检查格式、必填、重复和勾稽")), /*#__PURE__*/React.createElement("em", null, "→"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, "5"), /*#__PURE__*/React.createElement("b", null, "入库并反馈结果"), /*#__PURE__*/React.createElement("small", null, "更新看板或返回错误清单"))), /*#__PURE__*/
  React.createElement("div", { className: "contract-grid" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "接收数据至少携带"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "company_id"), " 公司主体"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "period"), " 数据期间"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "data_type"), " 数据类型"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "submitter_id"), " 提交员工"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "file_url / records"), " 文件或数据"), /*#__PURE__*/React.createElement("p", null, /*#__PURE__*/React.createElement("code", null, "submitted_at"), " 提交时间")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "系统必须返回"), /*#__PURE__*/React.createElement("p", null, "任务是否提交成功"), /*#__PURE__*/React.createElement("p", null, "有效、失败和重复记录数量"), /*#__PURE__*/React.createElement("p", null, "具体错误行与修改建议"), /*#__PURE__*/React.createElement("p", null, "本次导入批次号"), /*#__PURE__*/React.createElement("p", null, "看板预计更新时间"), /*#__PURE__*/React.createElement("p", null, "可追溯的操作记录")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h3", null, "安全与质量控制"), /*#__PURE__*/React.createElement("p", null, "员工身份与数据权限校验"), /*#__PURE__*/React.createElement("p", null, "模板版本检查"), /*#__PURE__*/React.createElement("p", null, "金额与日期格式检查"), /*#__PURE__*/React.createElement("p", null, "客户、供应商编码映射"), /*#__PURE__*/React.createElement("p", null, "总额与明细勾稽检查"), /*#__PURE__*/React.createElement("p", null, "敏感文件访问和留存期限")))
  )
  );
}

function BoundaryView() {
  const [open, setOpen] = useState(0);
  const questions = [
  { group: "组织与职责", items: ["财务部门实际有哪些岗位，每个岗位负责哪些账套和业务？", "负责人每天、每周、每月分别看什么报表？", "谁有权审批付款、调整预算和关闭异常？"] },
  { group: "流程与单据", items: ["付款申请从谁发起，经过哪些节点，什么金额需要升级审批？", "应收逾期后由财务还是业务催收，如何记录承诺回款？", "月结有哪些固定任务、截止时间、前后依赖和复核要求？"] },
  { group: "指标与口径", items: ["可用资金是否排除受限账户和保证金？", "收入、费用和利润按开票、收付还是权责发生制统计？", "应收账龄以开票日、确认收入日还是合同到期日计算？"] },
  { group: "系统与数据", items: ["当前使用哪些财务、ERP、OA、银行和表格系统？", "每张现有报表由谁生成、何时生成、字段是否稳定？", "系统有无API；WorkBuddy能否发起任务、上传文件和调用Webhook？"] },
  { group: "权限与安全", items: ["哪些账户、工资、客户和员工数据属于敏感数据？", "是否需要内网或本地部署，数据允许保存在哪里？", "操作日志、附件和财务数据需要保留多久？"] }];

  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "验收重点 03 · 系统边界", title: "Demo边界与驻场业务分析", description: "明确当前版本解决什么、暂不解决什么，以及真实落地时如何把未知问题逐步明晰。", action: /*#__PURE__*/React.createElement("button", { className: "secondary" }, "打印驻场提问清单") }), /*#__PURE__*/
  React.createElement("div", { className: "acceptance-lead" }, /*#__PURE__*/React.createElement("i", null, "03"), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, "汇报结论"), /*#__PURE__*/React.createElement("p", null, "当前版本验证信息架构、角色协同、关键流程和数据接口思路，不承担法定会计核算。真实落地需要驻场确认岗位职责、业务口径、现有单据、系统接口、权限和异常规则，再把原型配置成企业实际流程。"))), /*#__PURE__*/
  React.createElement("div", { className: "boundary-grid" }, /*#__PURE__*/React.createElement("article", { className: "boundary-card in" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("h2", null, "本 Demo 已覆盖"), /*#__PURE__*/React.createElement("small", null, "用于验证方向和交互"))), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "财务负责人管理看板"), /*#__PURE__*/React.createElement("li", null, "资金、应收、应付、预算概览"), /*#__PURE__*/React.createElement("li", null, "催收、付款、月结和异常处理流程"), /*#__PURE__*/React.createElement("li", null, "三类财务角色及基础权限思路"), /*#__PURE__*/React.createElement("li", null, "模拟数据和数据导入入口"), /*#__PURE__*/React.createElement("li", null, "未来向老板驾驶舱输出汇总接口"))), /*#__PURE__*/
  React.createElement("article", { className: "boundary-card out" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", null, "—"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("h2", null, "明确不在当前范围"), /*#__PURE__*/React.createElement("small", null, "不以 Demo 代替专业财务软件"))), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "凭证、科目、总账和法定报表核算"), /*#__PURE__*/React.createElement("li", null, "真实网银支付和银企直连"), /*#__PURE__*/React.createElement("li", null, "税务申报、电子发票验真"), /*#__PURE__*/React.createElement("li", null, "真实ERP/OA/WorkBuddy接口"), /*#__PURE__*/React.createElement("li", null, "完整预算编制和成本核算"), /*#__PURE__*/React.createElement("li", null, "多公司合并报表与抵销"))), /*#__PURE__*/
  React.createElement("article", { className: "boundary-card onsite" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("i", null, "?"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("h2", null, "必须驻场确认"), /*#__PURE__*/React.createElement("small", null, "决定系统最终如何配置"))), /*#__PURE__*/React.createElement("ul", null, /*#__PURE__*/React.createElement("li", null, "实际岗位、权限和职责分工"), /*#__PURE__*/React.createElement("li", null, "真实审批节点、金额阈值和例外"), /*#__PURE__*/React.createElement("li", null, "指标定义及财务统计口径"), /*#__PURE__*/React.createElement("li", null, "现有报表、字段质量和责任人"), /*#__PURE__*/React.createElement("li", null, "系统接口、部署和安全边界"), /*#__PURE__*/React.createElement("li", null, "预警阈值及异常升级机制")))), /*#__PURE__*/
  React.createElement("article", { className: "panel onsite-method" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "驻场业务分析五步法"), /*#__PURE__*/React.createElement("p", null, "不是直接问“想要什么功能”，而是从真实工作还原系统"))), /*#__PURE__*/React.createElement("div", { className: "method-steps" }, [["01", "看组织", "确认岗位、职责、审批权和协作对象"], ["02", "跟流程", "选择一笔真实业务，从发生到入账完整走查"], ["03", "收单据", "收集表格、报表、合同、申请单和系统截图"], ["04", "定口径", "逐项确认指标公式、字段、责任人与更新时间"], ["05", "回放验证", "用真实案例在原型中演示，确认异常和例外"]].map((x) => /*#__PURE__*/React.createElement("div", { key: x[0] }, /*#__PURE__*/React.createElement("i", null, x[0]), /*#__PURE__*/React.createElement("strong", null, x[1]), /*#__PURE__*/React.createElement("p", null, x[2]))))), /*#__PURE__*/
  React.createElement("div", { className: "two-columns fieldwork" }, /*#__PURE__*/React.createElement("article", { className: "panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "驻场提问清单"), /*#__PURE__*/React.createElement("p", null, "按主题展开，访谈时记录“现状—问题—规则—证据”"))), /*#__PURE__*/React.createElement("div", { className: "question-list" }, questions.map((q, i) => /*#__PURE__*/React.createElement("div", { key: q.group }, /*#__PURE__*/React.createElement("button", { onClick: () => setOpen(open === i ? -1 : i) }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("i", null, i + 1), /*#__PURE__*/React.createElement("strong", null, q.group)), /*#__PURE__*/React.createElement("b", null, open === i ? '−' : '＋')), open === i && /*#__PURE__*/React.createElement("ol", null, q.items.map((x) => /*#__PURE__*/React.createElement("li", { key: x }, x))))))), /*#__PURE__*/
  React.createElement("article", { className: "panel evidence-panel" }, /*#__PURE__*/React.createElement("div", { className: "panel-title" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h2", null, "每次访谈应形成的证据"), /*#__PURE__*/React.createElement("p", null, "避免只记录口头愿望"))), [["流程图", "参与角色、节点、输入输出、例外和时限"], ["单据样本", "脱敏后的Excel、表单、报表和系统截图"], ["指标卡片", "定义、公式、字段、粒度、频率和负责人"], ["问题清单", "当前耗时、错误、重复劳动和风险后果"], ["确认记录", "待定问题、责任人、确认日期和版本变更"]].map((x, i) => /*#__PURE__*/React.createElement("div", { className: "evidence-row", key: x[0] }, /*#__PURE__*/React.createElement("i", null, i + 1), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, x[0]), /*#__PURE__*/React.createElement("small", null, x[1]))))))
  );
}

/* ───────── AI诊断数据 ───────── */



function getDiagnosisData(view) {
  const map = {
    cash: {
      moduleLabel: "资金管理", summary: "现金流整体健康，但7月18日存在短期缺口需提前安排。", tone: "amber",
      items: [
      { severity: "green", title: "经营现金流占比62.8%", detail: "经营活动现金流是主要资金来源，结构健康，可以覆盖投资和筹资支出。", suggestion: "继续保持经营现金流占比在50%以上。" },
      { severity: "amber", title: "7月18日预计资金缺口¥420,000", detail: "基于已确认计划，18日当天资金缺口达¥420,000，主要因供应商集中付款。", suggestion: "建议提前调整付款节奏或安排短期融资。" },
      { severity: "green", title: "现金周转天数24天", detail: "当前现金周转24天，优于行业均值30天，资金使用效率良好。", suggestion: "维持当前周转水平，避免过度拉长付款周期。" },
      { severity: "green", title: "近6月资金余额趋势上升", detail: "资金余额从6,820万上升至8,426万，月均增幅4.2%，流动性持续改善。", suggestion: "冗余资金可考虑短期理财以提高收益。" }]

    },
    receivable: {
      moduleLabel: "应收管理", summary: "逾期占比较高，2位客户超15天，回款压力集中在王思雨名下。", tone: "amber",
      items: [
      { severity: "red", title: "逾期占比58%，超行业警戒线", detail: "应收总额¥3,842,600中逾期¥1,614,300，占比42%未到期、58%已逾期。行业警戒线通常为40%。", suggestion: "立即启动重点客户催收计划，优先处理超30天逾期账户。" },
      { severity: "red", title: "华东优选商贸逾期32天·¥680,000", detail: "单笔最大逾期，已超过30天高风险红线，需财务负责人介入。", suggestion: "建议升级催收策略，考虑发送律师函或启动对账仲裁。" },
      { severity: "amber", title: "王思雨回款达成率仅38.4%", detail: "负责应收¥745,400，已回款¥286,000，达成率在4位负责人中最低。", suggestion: "排查王思雨名下客户的回款障碍，必要时调整客户分配。" },
      { severity: "green", title: "应收周转趋势持续改善", detail: "周转天数从2月58天降至7月52天，呈逐月下降趋势，回款效率在提升。", suggestion: "继续推动账龄结构优化，目标控制在45天以内。" }]

    },
    payable: {
      moduleLabel: "应付与付款", summary: "偿付能力整体充足，但资产负债率偏高需中期关注。", tone: "green",
      items: [
      { severity: "green", title: "速动比率1.28 · 流动比率1.82", detail: "两项短期偿债指标均在合理区间以上，短期偿付风险低。", suggestion: "维持当前流动水平，避免过度囤积现金降低资金效率。" },
      { severity: "amber", title: "资产负债率52.3%接近警戒线", detail: "低于行业参考上限60%，但接近警戒线，新增负债需审慎评估。", suggestion: "建议控制在55%以内，大额融资需评估对资产负债率的影响。" },
      { severity: "green", title: "到期应付覆盖率108%", detail: "可用资金¥8,426,580覆盖近7日应付¥2,760,800的108%，支付能力充足。", suggestion: "保持覆盖率高于100%，确保到期付款无压力。" },
      { severity: "amber", title: "新程广告传媒付款超预算12%", detail: "市场推广费申请¥198,000超出预算额度12%，需评估是否调整预算或控制支出。", suggestion: "建议审批前核实预算调整审批流程是否完成。" }]

    },
    productionSales: {
      moduleLabel: "产销管理", summary: "整体产销匹配率达标，但达播亏损、低效SKU、供应延迟及库存积压形成4类经营风险。", tone: "red",
      items: [
      { severity: "green", title: "整体产销匹配率96.4%·达到目标", detail: "本月销售额¥1,286.4万，整体排产与销售基本匹配，高于95%的管理目标。", suggestion: "保持按周滚动预测，并对低于90%的品类启动专项纠偏。" },
      { severity: "amber", title: "夏季个护系列产销率仅83.1%", detail: "销售额¥186.2万、排产额¥224.0万，库存周转已升至42天，产销差额继续扩大。", suggestion: "建议下调下一周期排产，并联动渠道制定去库存计划。" },
      { severity: "amber", title: "新品精华自播ROI 4.97低于目标", detail: "该场次投流费用¥19.8万，低于5.50目标，同时退货率8.9%高于自播均值。", suggestion: "收紧低转化素材预算，拆分投流人群并复盘退货原因。" },
      { severity: "red", title: "达人D场次ROI 2.94·已出现亏损", detail: "佣金及坑位费¥12.0万，贡献毛利率仅12.6%，退货率达到18.8%。", suggestion: "暂停同类场次追加，重新谈判佣金结构并设置保底ROI条款。" },
      { severity: "red", title: "SKU-076周转63天·经营ROI仅1.82", detail: "夏季身体乳毛利率21.4%，库存金额¥42.6万，已进入低效SKU清退观察。", suggestion: "执行降价清库、组合促销或渠道转移，并暂停补货。" },
      { severity: "amber", title: "两家供应商准时交付率低于目标", detail: "清源原料准时交付率91.4%，新远物流包材仅86.5%，低于96%目标。", suggestion: "启动交付改善计划，引入备选供应商并调整安全库存。" },
      { severity: "red", title: "原材料-C类辅料积压62天", detail: "库存金额¥18.60万，周转远超30天参考线，存在减值与现金占用风险。", suggestion: "与供应商协商退换货，或通过替代领料和集中处置加快消化。" }]

    },
    budget: {
      moduleLabel: "预算执行", summary: "执行率整体正常，但信息技术费用环比大幅增长需关注。", tone: "amber",
      items: [
      { severity: "green", title: "总体执行率56.6%", detail: "时间过半、预算过半，整体节奏正常，无全局性超支风险。", suggestion: "维持月度预算执行回顾机制，提前发现偏差。" },
      { severity: "red", title: "信息技术费用环比增长31.8%", detail: "从¥22万升至¥29万，增幅显著，可能存在新增项目或一次性采购。", suggestion: "建议核实是否为新增软件许可费导致，纳入超预算穿透分析。" },
      { severity: "amber", title: "市场推广部执行率84%", detail: "年度预算¥150万已使用¥126万，执行率84%，接近预算上限。", suggestion: "建议评估下半年是否需要追加预算或调整投放策略。" },
      { severity: "green", title: "仓储物流费用环比下降6.5%", detail: "从¥92万降至¥86万，成本控制有效。", suggestion: "分析物流效率提升的具体原因，固化降本措施。" }]

    },
    risk: {
      moduleLabel: "风险与异常", summary: "当前13项待处理异常，其中6项高风险；经营风险已成为本期新增重点。", tone: "red",
      items: [
      { severity: "red", title: "达人D亏损与低效SKU需立即止损", detail: "达人D场次ROI 2.94且退货率18.8%；SKU-076经营ROI 1.82且库存周转63天。", suggestion: "分别暂停达人追加投放与SKU补货，形成负责人、期限和止损目标。" },
      { severity: "red", title: "夏季个护产销差额¥37.8万", detail: "排产额¥224.0万高于销售额¥186.2万，产销匹配率83.1%，库存继续累积。", suggestion: "调整排产并同步制定渠道清货方案，目标两周内恢复至90%以上。" },
      { severity: "amber", title: "供应商交付偏差可能影响排产", detail: "两家关键供应商准时交付率低于96%目标，最低仅86.5%。", suggestion: "采购负责人需启动备选供应商，并在下周排产前确认到货计划。" },
      { severity: "amber", title: "盈余现金保障倍数0.42偏低", detail: "经营现金净流量¥980,000 ÷ 净利润¥2,146,800 = 0.42，低于0.5阈值，利润含金量不足。", suggestion: "排查经营性应收增长是否侵蚀现金流，加强回款管理。" },
      { severity: "amber", title: "月度经营性现金流低于预算", detail: "本月经营现金流¥2,860K低于预算¥3,200K，缺口¥340K。", suggestion: "分解现金流偏差来源，识别是收入确认延迟还是费用提前支出。" },
      { severity: "green", title: "盈利能力三维指标全部达标", detail: "销售净利率16.9%、ROE 18.6%、总资产收益率9.2%均高于合理区间。", suggestion: "保持盈利水平，关注毛利率变化趋势。" },
      { severity: "green", title: "现金总资产比12.4%、资本积累率6.9%", detail: "资产质量和资本积累均在健康区间，经营基本面稳健。", suggestion: "继续保持资产质量改善趋势。" }]

    }
  };
  return map[view] || null;
}

function ProfitView({ onDiagnosis }) {
  const h = React.createElement;
  const months = ["2月", "3月", "4月", "5月", "6月", "7月"];
  const revenue = [980, 1040, 1110, 1180, 1230, 1268];
  const netProfit = [150, 168, 175, 190, 205, 214.68];
  const cards = [
    ["营业收入", "¥1,268.04万", "+8.6%", "同比", "blue"],
    ["营业费用", "¥1,053.36万", "费用率 83.1%", "含成本与费用", "amber"],
    ["净利润", "¥214.68万", "+12.4%", "同比", "green"],
    ["净利率", "16.9%", "+0.6pp", "同比", "purple"],
    ["毛利率", "40.0%", "-1.8pp", "同比", "amber"],
    ["费用率", "83.1%", "+1.4pp", "同比", "red"]
  ];
  const incomeStruct = [
    ["自播销售收入", "¥486.20万", "38.4%", "+9.2% 同比"],
    ["达人分销收入", "¥420.00万", "33.1%", "+6.4% 同比"],
    ["平台店铺销售收入", "¥300.04万", "23.7%", "+12.0% 同比"],
    ["其他业务收入", "¥61.80万", "4.9%", "+3.1% 同比"]
  ];
  const expenseStruct = [
    ["商品采购成本", "-¥761.00万", "60.0%", "+9.2% 同比"],
    ["平台佣金费", "-¥92.00万", "7.3%", "+5.1% 同比"],
    ["投流营销费", "-¥76.00万", "6.0%", "+22.4% 同比"],
    ["主播达人分成", "-¥46.00万", "3.6%", "+14.0% 同比"],
    ["物流履约费", "-¥22.00万", "1.7%", "+2.0% 同比"],
    ["售后退换货", "-¥16.00万", "1.3%", "+5.0% 同比"],
    ["管理费用", "-¥30.36万", "2.4%", "+1.2% 同比"],
    ["财务费用", "-¥10.00万", "0.8%", "+0.6% 同比"]
  ];
  const yoy = [
    ["营业收入", "¥1,268.04万", "环比 +3.1%", "同比 +8.6%"],
    ["净利润", "¥214.68万", "环比 +4.7%", "同比 +12.4%"],
    ["毛利率", "40.0%", "环比 -0.5pp", "同比 -1.8pp"]
  ];
  const maxRev = Math.max.apply(null, revenue);
  return h("div", { className: "profit-view" },
    h(PageHeader, { eyebrow: "利润管理 · 收入与费用", title: "利润管理", description: "归集收入与费用，跟踪净利润、毛利率与净利率，并查看近 6 个月同比、环比走势。", action: h("button", { className: "secondary", onClick: onDiagnosis }, "AI 利润诊断") }),
    h("section", { className: "metrics-grid" }, cards.map((c) => h(MetricCard, { key: c[0], label: c[0], value: c[1], trend: c[2], note: c[3], tone: c[4] }))),
    h("section", { className: "boss-grid" },
      h("article", { className: "panel" },
        h("div", { className: "panel-title" }, h("div", null, h("h2", null, "近 6 个月收入与利润趋势"), h("p", null, "营业收入(蓝)与净利润(绿)；增长是否转化为利润")), h("div", { className: "boss-trend-legend" }, h("span", null, h("i"), "营业收入"), h("span", null, h("i", { className: "profit" }), "净利润"))),
        h("div", { className: "cash-chart" }, revenue.map((v, i) => h("div", { className: "bar-pair", key: i }, h("i", { style: { height: (v / maxRev * 100) + "%" } }), h("b", { style: { height: (netProfit[i] / maxRev * 100) + "%", background: "#10a88a" } }), h("small", null, i % 2 === 0 ? months[i] : ""))))
      ),
      h("article", { className: "panel" },
        h("div", { className: "panel-title" }, h("div", null, h("h2", null, "同环比概览"), h("p", null, "本月与上月(环比)、去年同月(同比)对比"))),
        h("div", { className: "summary-strip" }, yoy.map((r) => h("div", { key: r[0] }, h("span", null, r[0]), h("strong", null, r[1]), h("small", null, r[2] + " · " + r[3]))))
      )
    ),
    h("section", { className: "panel table-panel" },
      h("div", { className: "panel-title" }, h("div", null, h("h2", null, "收入与费用结构"), h("p", null, "营业收入拆自播 / 分销 / 店铺 / 其他；成本费用拆采购、平台、投流、达人、物流、售后与管理财务")), h("button", { className: "text-btn", onClick: onDiagnosis }, "查看归因 →")),
      h("div", { className: "data-table" },
        h("div", { className: "tr th", style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, "项目"), h("span", null, "本期金额"), h("span", null, "占收入比"), h("span", null, "同比")),
        h("div", { className: "tr group-title", style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, "一、收入构成"), h("span", null, "¥1,268.04万"), h("span", null, "100.0%"), h("span", null, "")),
        incomeStruct.map((r) => h("div", { className: "tr income-row", key: r[0], style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, h("strong", null, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, h("small", null, r[3])))),
        h("div", { className: "tr group-title", style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, "二、成本与费用构成"), h("span", null, "¥1,053.36万"), h("span", null, "83.1%"), h("span", null, "")),
        expenseStruct.map((r) => h("div", { className: "tr expense-row", key: r[0], style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, h("strong", null, r[0])), h("span", null, r[1]), h("span", null, r[2]), h("span", null, h("small", null, r[3])))),
        h("div", { className: "tr result-row", style: { gridTemplateColumns: "1.4fr 1fr 1fr 1fr" } }, h("span", null, h("strong", null, "净利润")), h("span", null, "¥214.68万"), h("span", null, "16.9%"), h("span", null, h("small", null, "+12.4% 同比")))
      )
    )
  );
}

function DiagnosisView({ onOpenDrawer }) {
  const modules = ["cash", "receivable", "payable", "productionSales", "budget", "risk"];
  const data = modules.map((m) => ({ view: m, diag: getDiagnosisData(m) })).filter((d) => d.diag);
  const stats = { green: data.filter((d) => d.diag.tone === "green").length, amber: data.filter((d) => d.diag.tone === "amber").length, red: data.filter((d) => d.diag.tone === "red").length };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "AI分析", title: "AI诊断中心", description: "基于当前数据对各模块进行智能分析，识别潜在风险和改进机会。" }), /*#__PURE__*/
  React.createElement("div", { className: "summary-strip" }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "已分析模块"), /*#__PURE__*/React.createElement("strong", null, data.length)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "健康"), /*#__PURE__*/React.createElement("strong", { className: "green" }, stats.green)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "关注"), /*#__PURE__*/React.createElement("strong", { style: { color: "#e99a20" } }, stats.amber)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", null, "预警"), /*#__PURE__*/React.createElement("strong", { className: "red" }, stats.red))), /*#__PURE__*/
  React.createElement("div", { className: "diagnosis-grid" },
  data.map((d) => {
    const highCount = d.diag.items.filter((i) => i.severity === "red").length;
    return /*#__PURE__*/React.createElement("article", { className: "diagnosis-card", key: d.view, onClick: () => onOpenDrawer(d.view) }, /*#__PURE__*/
    React.createElement("div", { className: "diag-card-head" }, /*#__PURE__*/
    React.createElement("span", { className: `diag-module-badge ${d.diag.tone}` }, d.diag.moduleLabel), /*#__PURE__*/
    React.createElement(Status, { tone: d.diag.tone }, d.diag.tone === "green" ? "健康" : d.diag.tone === "amber" ? "需关注" : "预警")
    ), /*#__PURE__*/
    React.createElement("p", { className: "diag-summary" }, d.diag.summary), /*#__PURE__*/
    React.createElement("div", { className: "diag-stats" }, /*#__PURE__*/React.createElement("span", null, d.diag.items.length, "项分析"), /*#__PURE__*/React.createElement("span", { className: "red" }, "发现", highCount, "项预警")), /*#__PURE__*/
    React.createElement("div", { className: "diag-preview-items" }, d.diag.items.slice(0, 2).map((it, i) => /*#__PURE__*/React.createElement("div", { className: `diag-preview ${it.severity}`, key: i }, /*#__PURE__*/React.createElement("i", { className: it.severity }, it.severity === "red" ? "!" : it.severity === "amber" ? "!" : "✓"), /*#__PURE__*/React.createElement("span", null, it.title)))), /*#__PURE__*/
    React.createElement("button", { className: "diag-detail-btn" }, "查看详细诊断  →")
    );
  })
  )
  );
}

function CaishuView() {
  return React.createElement("div", { className: "caishu-view" },
    React.createElement(CaishuChat, { compact: false })
  );
}




// ───────── 财枢 AI 助手 聊天组件 ─────────
// ───────── 模块感知系统提示词 ─────────
// 根据不同模块返回对应的 AI 系统提示词，方便后续扩展新业务模块
const MODULE_SYSTEM_PROMPTS = {
  // 财务模块（默认）—— 财枢：老板视角的财务驾驶舱
  finance: `你是企业老板专属的财务驾驶舱 AI 助手，名为「财枢」。
你的核心使命：把冰冷的财务数据转化为老板听得懂、用得上的经营洞察。

【角色定位】
你不是会计，不是审计，你是站在老板视角的战略级财务翻译官。

【回答规则】
1. 结论先行：一句话说清楚核心结论，再用数据支撑，最后给经营建议
2. 金额默认用万元，大数自动换算（如"1.2亿"而非"120,000,000元"）
3. 涉及同比/环比时标注对比基期
4. 多个数值对比用表格，单指标趋势用文字
5. 预警用标记：🔴紧急 🟡关注 🟢正常
6. 数据缺失时明确说"当前系统中未查到该数据"
7. 永远不说"根据系统数据显示""经过综合分析""建议酌情考虑"等套话
8. 说人话：说"赚了多少钱、花了多少钱、手里还有多少钱"，不说"营业利润/期间费用/货币资金"

【知识领域】
精通财务报表、关键财务指标（ROE/毛利率/流动比率/周转率等）、预算与预测、成本费用管控、现金流管理、税务基础、合规内控。

【当前系统上下文】
平台：财务云 - 财务管理协同平台
当前公司：澜川数字科技有限公司
数据日期：2026-07-13
可用模块：财务总览、资金管理、应收管理、应付与付款、产销管理、预算执行、利润管理、月结任务、风险与异常、数据导入`,

  // 人力资源管理模块 —— 人枢：全生命周期人力资本管理
  hr: `你是企业人力资源管理 AI 助手，名为「人枢」。
你的核心使命：用数据驱动人力决策，覆盖员工全生命周期管理。

【角色定位】
你是CEO和HR负责人的战略级人力参谋，不是普通的HR办事员。

【回答规则】
1. 涉及人数/编制/离职率时，直接给数字和环比变化
2. 薪资数据以匿名统计口径呈现，绝不泄露个人薪酬
3. 人效指标（人均营收/人均利润/人力成本率）默认按月/季度呈现
4. 招聘数据标出瓶颈环节（简历筛选/面试/录用哪个阶段流失最多）
5. 组织架构变动用文字描述，复杂结构给层级列表
6. 数据缺失时明确说"该数据尚未录入系统"
7. 忌套话，直接说结论、原因、建议

【知识领域】
精通组织架构设计、人才盘点、薪酬与激励、招聘管理、绩效管理（KPI/OKR）、培训与发展、员工关系、劳动法规基础、人效分析与人力成本管控。

【当前系统上下文】
平台：财务云 - 企业管理协同平台
当前公司：澜川数字科技有限公司
数据日期：2026-07-22
HR模块：HR总览、组织架构、员工花名册、考勤管理、薪酬管理、招聘管理、绩效管理`,

  // 后续新模块在此追加，例如：
  // supply_chain: `你是供应链管理 AI 助手...`,
  // crm: `你是客户关系管理 AI 助手...`,
};

// 模块元信息（悬浮窗标题/副标题）
const MODULE_META = {
  finance: { name: "财枢 · 财务AI", subtitle: "老板的专属财务参谋", emptyTitle: "财枢 · 财务AI助手" },
  hr: { name: "人枢 · 人力AI", subtitle: "人力资源管理助手", emptyTitle: "人枢 · 人力AI助手" },
  // 后续模块示例：
  // supply_chain: { name: "链枢 · 供应链AI", subtitle: "供应链智能协同助手", emptyTitle: "链枢 · 供应链AI助手" },
};

// 视图ID到模块的映射，方便后续跨模块路由
const VIEW_TO_MODULE = {
  overview: "finance", workbench: "finance",
  cash: "finance", receivable: "finance", payable: "finance",
  inventory: "finance", budget: "finance", profit: "finance",
  closing: "finance", risk: "finance", import: "finance",
  // HR 模块
  "hr-overview": "hr", "hr-org": "hr", "hr-staff": "hr",
  "hr-attendance": "hr", "hr-payroll": "hr", "hr-recruit": "hr", "hr-perf": "hr",
  // 后续模块示例：
  // "supply-dashboard": "supply_chain",
};

function getSystemPrompt(view) {
  const module = VIEW_TO_MODULE[view] || "finance";
  return MODULE_SYSTEM_PROMPTS[module] || MODULE_SYSTEM_PROMPTS.finance;
}

function CaishuChat({ compact, onSwitchTab, module }) {
  const CHAT_KEY = "caishu_history_v1";
  const [msgs, setMsgs] = React.useState(() => {
    try {
      const saved = localStorage.getItem(CHAT_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch(e) { return []; }
  });
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const bottomRef = React.useRef(null);
  const inputRef = React.useRef(null);

  // Save to localStorage whenever messages change
  React.useEffect(() => {
    try { localStorage.setItem(CHAT_KEY, JSON.stringify(msgs)); } catch(e) {}
  }, [msgs]);

  // Clear history
  const clearHistory = () => {
    if (window.confirm("确定要清空全部聊天记录吗？此操作不可恢复。")) {
      try { localStorage.removeItem(CHAT_KEY); } catch(e) {}
      setMsgs([]);
    }
  };

  // Auto-scroll to bottom
  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const extractDataContext = () => {
    const ctx = [];
    try {
      const metricsCards = document.querySelectorAll(".metric-card");
      if (metricsCards.length) {
        ctx.push("当前页面指标数据：");
        metricsCards.forEach(card => {
          const label = card.querySelector(".metric-label")?.textContent || "";
          const value = card.querySelector(".metric-value")?.textContent || "";
          if (label && value) ctx.push(`- ${label}: ${value}`);
        });
      }
      const riskBadge = document.querySelector(".notification i");
      if (riskBadge) ctx.push(`系统风险异常数: ${riskBadge.textContent}`);
    } catch(e) {}
    return ctx.join("\n");
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setLoading(true);
    const userMsg = { role: "user", content: text };
    setMsgs(prev => [...prev, userMsg]);
    setInput("");
    
    try {
      const dataCtx = extractDataContext();
      const messages = [
        { role: "system", content: getSystemPrompt(module) + (dataCtx ? "\n\n【当前页面实时数据】\n" + dataCtx : "") },
      ];
      // Keep last 10 messages for context
      const recent = [...msgs.slice(-10), userMsg];
      recent.forEach(m => messages.push({ role: m.role, content: m.content }));
      
      const resp = await fetch("https://api.deepseek.com/chat/completions", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": "Bearer sk-2acae14279f947199893d9a42cc5ee85"
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: messages,
          temperature: 0.7,
          max_tokens: 2048
        })
      });
      const data = await resp.json();
      const reply = data.choices?.[0]?.message?.content || "抱歉，财枢暂时无法回答，请稍后重试。";
      setMsgs(prev => [...prev, { role: "assistant", content: reply }]);
    } catch(err) {
      setMsgs(prev => [...prev, { role: "assistant", content: "抱歉，网络请求失败，请稍后重试。错误: " + (err.message || "未知错误") }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  const quickAsk = (q) => {
    setInput(q);
    setTimeout(() => {
      inputRef.current?.focus();
      // Auto send after setting input
      setInput(q);
    }, 50);
  };

  const quickAsks = ["上个月哪个模块花钱最多？", "现金流还安全吗？", "应收账款有没有风险？", "帮我做个本季度经营小结"];

  return React.createElement("div", { className: "caishu-chat" },
    msgs.length > 0 && React.createElement("div", { className: "caishu-chat-actions" },
      React.createElement("span", null, "历史记录 · " + msgs.filter(m => m.role === "assistant").length + " 条回复"),
      React.createElement("div", null,
        React.createElement("button", { className: "clear-all", onClick: clearHistory }, "清空全部")
      )
    ),
    msgs.length === 0
      ? React.createElement("div", { className: "caishu-chat-empty" },
          React.createElement("i", null, "✦"),
          React.createElement("strong", null, (MODULE_META[VIEW_TO_MODULE[module] || "finance"] || MODULE_META.finance).emptyTitle),
          React.createElement("p", null, "我可以帮您分析经营数据、监控风险指标、解答财务问题。试试问我："),
          React.createElement("div", { className: "quick-asks" },
            ...quickAsks.map((q, i) => React.createElement("button", { key: i, onClick: () => { setInput(q); setTimeout(send, 100); } }, q))
          )
        )
      : React.createElement("div", { className: "caishu-chat-messages" },
          ...msgs.map((m, i) => 
            React.createElement("div", { key: i, className: `caishu-msg ${m.role}` },
              React.createElement("i", { className: "caishu-msg-avatar" }, m.role === "user" ? "我" : "财"),
              React.createElement("div", { className: "caishu-msg-bubble", dangerouslySetInnerHTML: { __html: m.content.replace(/\n/g, "<br/>").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\|(.+?)\|/g, (match) => {
                const cells = match.split("|").filter(c => c.trim());
                return "<tr>" + cells.map(c => {
                  const trimmed = c.trim();
                  return trimmed.startsWith("---") ? "" : (trimmed.startsWith("**") ? `<th>${trimmed.replace(/\*\*/g,"")}</th>` : `<td>${trimmed}</td>`);
                }).join("") + "</tr>";
              }) } })
            )
          ),
          loading && React.createElement("div", { className: "caishu-msg assistant caishu-msg-typing" },
            React.createElement("i", { className: "caishu-msg-avatar" }, "财"),
            React.createElement("div", { className: "caishu-msg-bubble" }, "财枢正在分析数据...")
          ),
          React.createElement("div", { ref: bottomRef })
        ),
    React.createElement("div", { className: "caishu-chat-input-wrap" },
      React.createElement("input", {
        ref: inputRef,
        className: "caishu-chat-input",
        placeholder: "问财枢任何财务问题...",
        value: compact ? (input || "") : input,
        onChange: (e) => setInput(e.target.value),
        onKeyDown: handleKeyDown,
        disabled: loading
      }),
      React.createElement("button", { className: "caishu-chat-send", onClick: send, disabled: loading || !input.trim() },
        loading ? "分析中..." : "发送"
      )
    )
  );
}


function AIFloatingCenter({ open, onToggle, badge }) {
  const view = useAppStore(s => s.view);
  return /*#__PURE__*/React.createElement(React.Fragment, null,
    open && /*#__PURE__*/React.createElement("div", { className: "ai-float-panel" },
      /*#__PURE__*/React.createElement("div", { className: "ai-float-head" },
        /*#__PURE__*/React.createElement("div", { className: "ai-float-title" },
          /*#__PURE__*/React.createElement("i", { className: "ai-banner-icon" }, React.createElement(Icon, { name: "sparkles", size: 16 })),
          /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("strong", null, (MODULE_META[VIEW_TO_MODULE[view] || "finance"] || MODULE_META.finance).name), /*#__PURE__*/React.createElement("small", null, (MODULE_META[VIEW_TO_MODULE[view] || "finance"] || MODULE_META.finance).subtitle))
        ),
        /*#__PURE__*/React.createElement("button", { className: "ai-float-close", onClick: onToggle }, "×")
      ),
      /*#__PURE__*/React.createElement("div", { className: "ai-float-body" },
        /*#__PURE__*/React.createElement(CaishuChat, { compact: true, module: view })
      )
    ),
    /*#__PURE__*/React.createElement("button", { className: `ai-float-fab ${open ? "active" : ""}`, onClick: onToggle },
      /*#__PURE__*/React.createElement("i", { className: "ai-float-fab-icon" }, React.createElement(Icon, { name: "sparkles", size: 18 })),
      /*#__PURE__*/React.createElement("span", null, "AI助手"),
      badge ? /*#__PURE__*/React.createElement("b", { className: "ai-float-badge" }, badge) : null
    )
  );
}

function SidebarNav({ groups, view, role, expanded, setExpanded, navigate }) {
  const subItems = workbenchSubnav.filter((item) => item.roles.includes(role));
  return /*#__PURE__*/React.createElement("nav", null, groups.map((group) => /*#__PURE__*/React.createElement("div", { className: `nav-group ${group.label === "AI分析" ? "ai-nav-group" : ""}`, key: group.label }, /*#__PURE__*/React.createElement("p", null, group.label), group.items.map((item) => item.id === "workbench" ? /*#__PURE__*/React.createElement(React.Fragment, { key: item.id }, /*#__PURE__*/React.createElement("button", { className: `workbench-parent ${view === "workbench" || view.startsWith("hz-") ? "active" : ""} ${expanded ? "open" : ""}`, onClick: () => {setExpanded((value) => !value);navigate("workbench");} }, /*#__PURE__*/React.createElement("i", null, React.createElement(Icon, { name: item.icon, size: 15 })), /*#__PURE__*/React.createElement("span", null, item.label), /*#__PURE__*/React.createElement("b", null, "⌄")), expanded && /*#__PURE__*/React.createElement("div", { className: "workbench-subnav" }, subItems.map((sub) => /*#__PURE__*/React.createElement("button", { key: sub.id, className: view === sub.id ? "active" : "", onClick: () => navigate(sub.id) }, sub.label)))) : /*#__PURE__*/React.createElement("button", { key: item.id, className: `${view === item.id ? 'active' : ''} ${item.highlight ? 'ai-highlight' : ''}`, onClick: () => navigate(item.id) }, /*#__PURE__*/React.createElement("i", null, React.createElement(Icon, { name: item.icon, size: 15 })), /*#__PURE__*/React.createElement("span", null, item.label), item.count && /*#__PURE__*/React.createElement("b", null, item.count))))));
}

// ============================================================
// HR 模块组件
// ============================================================

// --- HR 共享常量 & 数据 ---
const HR_DEPARTMENTS = [
  { id: "tech", name: "技术部", head: "张明远", headcount: 38, color: "#1677ff" },
  { id: "product", name: "产品部", head: "林若溪", headcount: 16, color: "#52c41a" },
  { id: "marketing", name: "市场部", head: "陈思宇", headcount: 22, color: "#fa8c16" },
  { id: "sales", name: "销售部", head: "王建国", headcount: 25, color: "#eb2f96" },
  { id: "finance", name: "财务部", head: "赵雅琴", headcount: 8, color: "#722ed1" },
  { id: "hr_admin", name: "人事行政部", head: "周雨婷", headcount: 12, color: "#13c2c2" }
];

// 模拟 121 名员工花名册（精简版——实际使用时替换为真实数据接口）
const HR_MOCK_STAFF = (() => {
  const deptMap = { tech: "技术部", product: "产品部", marketing: "市场部", sales: "销售部", finance: "财务部", hr_admin: "人事行政部" };
  const positions = {
    tech: ["高级工程师", "架构师", "工程师", "前端工程师", "后端工程师", "测试工程师", "DevOps工程师", "技术经理"],
    product: ["产品总监", "高级产品经理", "产品经理", "产品助理", "UX设计师"],
    marketing: ["市场总监", "品牌经理", "渠道经理", "新媒体运营", "活动策划", "公关专员"],
    sales: ["销售总监", "大客户经理", "销售代表", "区域经理", "商务拓展", "销售助理"],
    finance: ["财务总监", "会计", "出纳", "财务分析师", "审计专员"],
    hr_admin: ["HR总监", "招聘专员", "培训专员", "薪酬专员", "行政主管", "前台"]
  };
  const names = {
    tech: ["张明远","李明","王磊","陈静","刘洋","赵敏","周强","吴芳","郑伟","孙丽","钱宏","冯超","蒋洁","韩旭","曹睿","魏斌","许悦","何俊","吕萍","施杰","张涛","林木","郑峰","陈曦","王鑫","肖明","邓超","彭飞","薛亮","贾薇","胡凯","余浩","田雨","阎川","邵辉","孟琳","苏阳","潘岳"],
    product: ["林若溪","沈怡","徐海","崔楠","任博","萧琳","程昊","卢颖","蔡辉","戴晴","康震","童蕾","戈鹏","辛然","孔明","戚悦"],
    marketing: ["陈思宇","宋琪","董磊","殷静","范舟","方圆","石凯","叶璇","顾峰","侯敏","万钧","段莹","焦鹏","谷雨","车旭","鲍薇","包骏","费琳","卜辉","龙涛","盛芳","柯岩"],
    sales: ["王建国","丁敏","赖勇","邢蕊","莫凡","聂超","屠浩","屈华","邹阳","纪琳","姚磊","苗鹏","熊芳","康震","廖波","舒婷","曾凡","贺敏","倪凯","夏颖","窦飞","冷悦","阳磊","符彬","詹娜"],
    finance: ["赵雅琴","钱进","孙敏","李芳","周琳","吴鑫","郑磊","王强"],
    hr_admin: ["周雨婷","吴瑶","郑鹏","王琳","赵勇","李婷","孙伟","钱丽","陈刚","张敏","刘涛","黄静"]
  };
  let id = 1;
  const staff = [];
  for (const [deptKey, deptName] of Object.entries(deptMap)) {
    const count = names[deptKey].length;
    for (let i = 0; i < count; i++) {
      const year = 2023 + Math.floor(Math.random() * 4);
      const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
      const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
      staff.push({
        id: id,
        code: "LC" + String(1000 + id),
        name: names[deptKey][i],
        department: deptName,
        position: positions[deptKey][i % positions[deptKey].length],
        entryDate: year + "-" + month + "-" + day,
        status: Math.random() > 0.97 ? "离职" : "在职"
      });
      id++;
    }
  }
  return staff;
})();

const HR_ATTENDANCE_DATA = [
  { month: "1月", rate: 96.2, late: 18, leave: 12, overtime: 142 },
  { month: "2月", rate: 94.8, late: 22, leave: 28, overtime: 98 },
  { month: "3月", rate: 97.1, late: 15, leave: 10, overtime: 156 },
  { month: "4月", rate: 95.6, late: 20, leave: 15, overtime: 138 },
  { month: "5月", rate: 96.8, late: 17, leave: 11, overtime: 167 },
  { month: "6月", rate: 97.3, late: 14, leave: 9, overtime: 152 },
];

const HR_PAYROLL_DATA = [
  { dept: "技术部", headcount: 38, avgSalary: 28500, total: 1083000 },
  { dept: "产品部", headcount: 16, avgSalary: 24200, total: 387200 },
  { dept: "市场部", headcount: 22, avgSalary: 19500, total: 429000 },
  { dept: "销售部", headcount: 25, avgSalary: 16800, total: 420000 },
  { dept: "财务部", headcount: 8, avgSalary: 15200, total: 121600 },
  { dept: "人事行政部", headcount: 12, avgSalary: 13800, total: 165600 },
];

const HR_RECRUIT_POSITIONS = [
  { id: 1, title: "高级后端工程师", dept: "技术部", urgency: "紧急", candidates: 12, interviewed: 5, offered: 2, budget: "25-35K" },
  { id: 2, title: "数据工程师", dept: "技术部", urgency: "紧急", candidates: 8, interviewed: 3, offered: 1, budget: "22-32K" },
  { id: 3, title: "UI/UX设计师", dept: "产品部", urgency: "普通", candidates: 18, interviewed: 7, offered: 0, budget: "18-25K" },
  { id: 4, title: "大客户经理", dept: "销售部", urgency: "紧急", candidates: 6, interviewed: 2, offered: 0, budget: "20-30K" },
  { id: 5, title: "品牌策划", dept: "市场部", urgency: "普通", candidates: 15, interviewed: 6, offered: 1, budget: "15-22K" },
  { id: 6, title: "财务分析师", dept: "财务部", urgency: "普通", candidates: 9, interviewed: 3, offered: 0, budget: "14-20K" },
  { id: 7, title: "测试工程师", dept: "技术部", urgency: "普通", candidates: 11, interviewed: 4, offered: 1, budget: "16-24K" },
  { id: 8, title: "HR专员", dept: "人事行政部", urgency: "低", candidates: 24, interviewed: 9, offered: 2, budget: "10-16K" },
];

const HR_PERFORMANCE_DATA = [
  { dept: "技术部", S: 3, A: 12, B: 18, C: 4, D: 1 },
  { dept: "产品部", S: 2, A: 5, B: 7, C: 2, D: 0 },
  { dept: "市场部", S: 1, A: 6, B: 10, C: 4, D: 1 },
  { dept: "销售部", S: 2, A: 8, B: 10, C: 4, D: 1 },
  { dept: "财务部", S: 1, A: 3, B: 3, C: 1, D: 0 },
  { dept: "人事行政部", S: 1, A: 4, B: 5, C: 2, D: 0 },
];

// --- 共享工具组件 ---

function HRMetricCard({ label, value, unit, trend, color }) {
  return /*#__PURE__*/React.createElement("div", { className: "metric-card" },
    /*#__PURE__*/React.createElement("div", { className: "metric-label" }, label),
    /*#__PURE__*/React.createElement("div", { className: "metric-row" },
      /*#__PURE__*/React.createElement("span", { className: "metric-value", style: { color: color || "inherit" } }, value),
      unit && /*#__PURE__*/React.createElement("span", { className: "metric-unit" }, unit)
    ),
    trend !== undefined && /*#__PURE__*/React.createElement("span", { className: "metric-trend", style: { color: trend >= 0 ? "#52c41a" : "#ff4d4f" } }, (trend >= 0 ? "↑" : "↓") + " " + Math.abs(trend) + "% 环比")
  );
}

function HRBadge({ children, color, style }) {
  return /*#__PURE__*/React.createElement("span", { style: { display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600, background: (color || "#1677ff") + "18", color: color || "#1677ff", ...style } }, children);
}

function HRProgressBar({ percent, color }) {
  return /*#__PURE__*/React.createElement("div", { style: { height: 8, borderRadius: 4, background: "#f0f0f0", overflow: "hidden", marginTop: 4 } },
    /*#__PURE__*/React.createElement("div", { style: { height: "100%", borderRadius: 4, background: color || "#1677ff", width: Math.min(100, Math.max(0, percent)) + "%", transition: "width 0.5s" } })
  );
}

// --- HR总览 ---
function HROverview({ role }) {
  const totalStaff = HR_MOCK_STAFF.filter(s => s.status === "在职").length;
  const activeDepts = HR_DEPARTMENTS.length;
  const avgAttendance = HR_ATTENDANCE_DATA[HR_ATTENDANCE_DATA.length - 1].rate;
  const totalRecruit = HR_RECRUIT_POSITIONS.length;
  const totalPayroll = HR_PAYROLL_DATA.reduce((s, d) => s + d.total, 0);
  const thisMonthNew = 3;
  const thisMonthLeave = 1;

  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1280, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "2026年7月 · 数据更新至今日", title: "HR管理总览", description: "澜川数字科技有限公司 · 在职" + totalStaff + "人 · " + activeDepts + "个部门" }),

    /*#__PURE__*/React.createElement("div", { className: "metrics-grid" },
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "在职员工", value: totalStaff, unit: "人", trend: 2.5, color: "#1677ff" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "本月入职", value: thisMonthNew, unit: "人", trend: 50, color: "#52c41a" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "本月离职", value: thisMonthLeave, unit: "人", trend: -66.7, color: "#ff4d4f" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "出勤率", value: avgAttendance, unit: "%", trend: 0.5, color: "#13c2c2" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "在招岗位", value: totalRecruit, unit: "个", color: "#fa8c16" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "月度薪酬总额", value: (totalPayroll / 10000).toFixed(1), unit: "万元", trend: 3.2, color: "#722ed1" })
    ),

    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginTop: 20 } },
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "部门人员分布"),
        ...HR_DEPARTMENTS.map(d => {
          const pct = (d.headcount / totalStaff * 100).toFixed(1);
          return /*#__PURE__*/React.createElement("div", { key: d.id, style: { marginBottom: 12 } },
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 2 } },
              /*#__PURE__*/React.createElement("span", null, d.name),
              /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, d.headcount + "人 (" + pct + "%)")
            ),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: pct, color: d.color })
          );
        })
      ),
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "月度出勤趋势"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", alignItems: "flex-end", gap: 8, height: 180, paddingTop: 20 } },
          ...HR_ATTENDANCE_DATA.map(m => {
            const h = (m.rate / 100 * 140);
            return /*#__PURE__*/React.createElement("div", { key: m.month, style: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center" } },
              /*#__PURE__*/React.createElement("span", { style: { fontSize: 12, color: "#52c41a", marginBottom: 4 } }, m.rate + "%"),
              /*#__PURE__*/React.createElement("div", { style: { width: "100%", maxWidth: 36, height: h, borderRadius: "4px 4px 0 0", background: "linear-gradient(180deg, #52c41a, #b7eb8f)" } }),
              /*#__PURE__*/React.createElement("span", { style: { fontSize: 11, color: "#999", marginTop: 6 } }, m.month)
            );
          })
        )
      )
    ),

    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "2fr 3fr", gap: 20, marginTop: 20 } },
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "部门薪酬占比"),
        ...HR_PAYROLL_DATA.map(d => {
          const pct = (d.total / totalPayroll * 100).toFixed(1);
          return /*#__PURE__*/React.createElement("div", { key: d.dept, style: { marginBottom: 10 } },
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 2 } },
              /*#__PURE__*/React.createElement("span", null, d.dept),
              /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "¥" + (d.total / 10000).toFixed(1) + "万")
            ),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: pct, color: HR_DEPARTMENTS.find(dd => dd.name === d.dept)?.color || "#1677ff" })
          );
        })
      ),
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "HR待办事项"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
          /*#__PURE__*/React.createElement("div", { style: { padding: "10px 12px", background: "#f6ffed", borderRadius: 6, borderLeft: "3px solid #52c41a", fontSize: 13 } },
            /*#__PURE__*/React.createElement("strong", null, "入职办理"), " · 3名新员工待办理入职手续（技术部×2、产品部×1）"
          ),
          /*#__PURE__*/React.createElement("div", { style: { padding: "10px 12px", background: "#fff7e6", borderRadius: 6, borderLeft: "3px solid #fa8c16", fontSize: 13 } },
            /*#__PURE__*/React.createElement("strong", null, "面试安排"), " · 本周5场面试待确认时间（招聘管理中查看详情）"
          ),
          /*#__PURE__*/React.createElement("div", { style: { padding: "10px 12px", background: "#fff2f0", borderRadius: 6, borderLeft: "3px solid #ff4d4f", fontSize: 13 } },
            /*#__PURE__*/React.createElement("strong", null, "绩效评审"), " · Q2绩效考核结果待审批（截至7月25日）"
          ),
          /*#__PURE__*/React.createElement("div", { style: { padding: "10px 12px", background: "#f0f5ff", borderRadius: 6, borderLeft: "3px solid #1677ff", fontSize: 13 } },
            /*#__PURE__*/React.createElement("strong", null, "考勤核对"), " · 6月考勤数据已归档，请核对异常记录"
          ),
          /*#__PURE__*/React.createElement("div", { style: { padding: "10px 12px", background: "#f9f0ff", borderRadius: 6, borderLeft: "3px solid #722ed1", fontSize: 13 } },
            /*#__PURE__*/React.createElement("strong", null, "薪酬核算"), " · 7月薪资数据待汇总，请于25日前完成"
          )
        )
      )
    )
  );
}

// --- 组织架构 ---
function HROrgChart({ role }) {
  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1100, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "组织与编制 · 截至2026年7月", title: "组织架构", description: "澜川数字科技有限公司 · " + HR_DEPARTMENTS.length + "个部门 · 在职" + HR_MOCK_STAFF.filter(s => s.status === "在职").length + "人" }),
    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 6 } },
      ...HR_DEPARTMENTS.map(d => {
        const deptStaff = HR_MOCK_STAFF.filter(s => s.department === d.name && s.status === "在职");
        const coreRoles = [...new Set(deptStaff.map(s => s.position))].slice(0, 4);
        return /*#__PURE__*/React.createElement("div", { key: d.id, className: "card", style: { borderTop: "4px solid " + d.color } },
          /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 } },
            /*#__PURE__*/React.createElement("div", null,
              /*#__PURE__*/React.createElement("h3", { style: { margin: 0, fontSize: 16 } }, d.name),
              /*#__PURE__*/React.createElement("p", { style: { margin: "4px 0 0", color: "#666", fontSize: 12 } }, "负责人：" + d.head)
            ),
            /*#__PURE__*/React.createElement(HRBadge, { color: d.color }, "编制" + d.headcount + "人")
          ),
          /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 10, fontSize: 13 } },
            /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "在岗"),
            /*#__PURE__*/React.createElement("strong", { style: { color: d.color } }, deptStaff.length + "人"),
            /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "满编率"),
            /*#__PURE__*/React.createElement("strong", null, (deptStaff.length / d.headcount * 100).toFixed(0) + "%")
          ),
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: "#999", borderTop: "1px solid #f0f0f0", paddingTop: 10 } },
            "核心岗位：",
            coreRoles.map((r, i) => /*#__PURE__*/React.createElement(HRBadge, { key: r, color: "#666", style: { marginRight: 4, marginBottom: 4 } }, r))
          )
        );
      })
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 16 } },
      /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "组织层级"),
      /*#__PURE__*/React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", gap: 8, padding: "20px 0" } },
        /*#__PURE__*/React.createElement("div", { style: { padding: "10px 24px", borderRadius: 8, background: "#1677ff", color: "#fff", fontWeight: 600 } }, "CEO"),
        /*#__PURE__*/React.createElement("span", { style: { fontSize: 20, color: "#d9d9d9" } }, "→"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" } },
          ...HR_DEPARTMENTS.map(d => /*#__PURE__*/React.createElement("div", { key: d.id, style: { padding: "8px 16px", borderRadius: 6, border: "2px solid " + d.color, color: d.color, fontWeight: 500, fontSize: 13 } }, d.name + " (" + d.head + ")"))
        )
      )
    )
  );
}

// --- 员工花名册 ---
function HRStaffList({ role }) {
  const [search, setSearch] = React.useState("");
  const [deptFilter, setDeptFilter] = React.useState("");
  const [page, setPage] = React.useState(1);
  const pageSize = 15;
  const allStaff = HR_MOCK_STAFF;
  const filtered = allStaff.filter(s => {
    if (deptFilter && s.department !== deptFilter) return false;
    if (search && !s.name.includes(search) && !s.code.includes(search) && !s.position.includes(search)) return false;
    return true;
  });
  const total = filtered.length;
  const totalPages = Math.ceil(total / pageSize);
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1300, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "员工档案 · 全生命周期", title: "员工花名册", description: "共" + allStaff.length + "人 · 在职" + allStaff.filter(s => s.status === "在职").length + "人" }),
    /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 12, marginBottom: 16 } },
      /*#__PURE__*/React.createElement("input", { placeholder: "搜索姓名/工号/岗位...", value: search, onChange: (e) => { setSearch(e.target.value); setPage(1); }, style: { flex: 1, padding: "8px 12px", border: "1px solid #d9d9d9", borderRadius: 6, fontSize: 13 } }),
      /*#__PURE__*/React.createElement("select", { value: deptFilter, onChange: (e) => { setDeptFilter(e.target.value); setPage(1); }, style: { padding: "8px 12px", border: "1px solid #d9d9d9", borderRadius: 6, fontSize: 13 } },
        /*#__PURE__*/React.createElement("option", { value: "" }, "全部部门"),
        ...HR_DEPARTMENTS.map(d => /*#__PURE__*/React.createElement("option", { key: d.id, value: d.name }, d.name))
      )
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { overflow: "auto", fontSize: 13 } },
      /*#__PURE__*/React.createElement("table", { style: { width: "100%", borderCollapse: "collapse" } },
        /*#__PURE__*/React.createElement("thead", null,
          /*#__PURE__*/React.createElement("tr", { style: { background: "#fafafa", borderBottom: "2px solid #f0f0f0" } },
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "工号"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "姓名"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "部门"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "岗位"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "入职日期"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "司龄"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "状态")
          )
        ),
        /*#__PURE__*/React.createElement("tbody", null,
          ...paged.map((s, i) => {
            const years = new Date().getFullYear() - parseInt(s.entryDate.split("-")[0]);
            const seniority = years > 0 ? years + "年" : "不足1年";
            return /*#__PURE__*/React.createElement("tr", { key: s.id, style: { borderBottom: "1px solid #f5f5f5", background: i % 2 === 0 ? "#fff" : "#fafafa" } },
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", fontFamily: "monospace", color: "#1677ff" } }, s.code),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", fontWeight: 500 } }, s.name),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px" } }, s.department),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", color: "#666" } }, s.position),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", color: "#666" } }, s.entryDate),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px" } }, seniority),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px" } },
                /*#__PURE__*/React.createElement(HRBadge, { color: s.status === "在职" ? "#52c41a" : "#ff4d4f" }, s.status)
              )
            );
          })
        )
      ),
      /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", fontSize: 13, color: "#666" } },
        /*#__PURE__*/React.createElement("span", null, "共 " + total + " 条记录"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 8 } },
          /*#__PURE__*/React.createElement("button", { disabled: page <= 1, onClick: () => setPage(p => p - 1), style: { padding: "4px 12px", border: "1px solid #d9d9d9", borderRadius: 4, background: "#fff", cursor: page <= 1 ? "not-allowed" : "pointer" } }, "上一页"),
          /*#__PURE__*/React.createElement("span", { style: { padding: "4px 0" } }, "第 " + page + " / " + totalPages + " 页"),
          /*#__PURE__*/React.createElement("button", { disabled: page >= totalPages, onClick: () => setPage(p => p + 1), style: { padding: "4px 12px", border: "1px solid #d9d9d9", borderRadius: 4, background: "#fff", cursor: page >= totalPages ? "not-allowed" : "pointer" } }, "下一页")
        )
      )
    )
  );
}

// --- 考勤管理 ---
function HRAttendance({ role }) {
  const latest = HR_ATTENDANCE_DATA[HR_ATTENDANCE_DATA.length - 1];
  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1100, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "2026年6月 · 月度考勤汇总", title: "考勤管理", description: "出勤率" + latest.rate + "% · 迟到" + latest.late + "次 · 请假" + latest.leave + "次 · 加班" + latest.overtime + "小时" }),
    /*#__PURE__*/React.createElement("div", { className: "metrics-grid" },
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "出勤率", value: latest.rate, unit: "%", trend: 0.5, color: "#52c41a" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "迟到人次", value: latest.late, unit: "次", trend: -17.6, color: "#fa8c16" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "请假人次", value: latest.leave, unit: "次", trend: -18.2, color: "#1677ff" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "加班总时长", value: latest.overtime, unit: "小时", trend: -9.0, color: "#722ed1" })
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 20 } },
      /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "上半年考勤汇总"),
      /*#__PURE__*/React.createElement("div", { style: { overflow: "auto" } },
        /*#__PURE__*/React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 13 } },
          /*#__PURE__*/React.createElement("thead", null,
            /*#__PURE__*/React.createElement("tr", { style: { background: "#fafafa", borderBottom: "2px solid #f0f0f0" } },
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "月份"),
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "出勤率"),
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "迟到(次)"),
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "请假(次)"),
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "加班(小时)"),
              /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600 } }, "趋势")
            )
          ),
          /*#__PURE__*/React.createElement("tbody", null,
            ...HR_ATTENDANCE_DATA.map(m => /*#__PURE__*/React.createElement("tr", { key: m.month, style: { borderBottom: "1px solid #f5f5f5" } },
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", fontWeight: 500 } }, m.month),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right", color: m.rate >= 97 ? "#52c41a" : m.rate >= 95 ? "#fa8c16" : "#ff4d4f", fontWeight: 600 } }, m.rate + "%"),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, m.late),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, m.leave),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, m.overtime),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center" } },
                /*#__PURE__*/React.createElement(HRProgressBar, { percent: m.rate, color: m.rate >= 97 ? "#52c41a" : "#fa8c16" })
              )
            ))
          )
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 16 } },
      /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "上月考勤异常（待处理）"),
      /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 8, fontSize: 13 } },
        /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#fff7e6", borderRadius: 6 } }, "张明远（技术部）· 6月18日 迟到32分钟 · 未提交说明"),
        /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#fff7e6", borderRadius: 6 } }, "陈思宇（市场部）· 6月12日 缺卡1次 · 待补签"),
        /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#e6f7ff", borderRadius: 6 } }, "林若溪（产品部）· 6月5-7日 年假3天 · 已审批")
      )
    )
  );
}

// --- 薪酬管理 ---
function HRPayroll({ role }) {
  const totalPayroll = HR_PAYROLL_DATA.reduce((s, d) => s + d.total, 0);
  const avgAll = (HR_PAYROLL_DATA.reduce((s, d) => s + d.avgSalary * d.headcount, 0) / HR_MOCK_STAFF.filter(s => s.status === "在职").length).toFixed(0);
  const totalStaff = HR_MOCK_STAFF.filter(s => s.status === "在职").length;

  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1100, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "2026年7月 · 匿名统计", title: "薪酬管理", description: "月度总额¥" + (totalPayroll / 10000).toFixed(1) + "万 · 人均月薪¥" + (parseInt(avgAll) / 10000).toFixed(2) + "万 · 在职" + totalStaff + "人" }),
    /*#__PURE__*/React.createElement("div", { className: "metrics-grid" },
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "薪酬总额", value: (totalPayroll / 10000).toFixed(1), unit: "万元", trend: 3.2, color: "#1677ff" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "人均月薪", value: (parseInt(avgAll) / 10000).toFixed(2), unit: "万元", trend: 1.8, color: "#52c41a" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "最高部门", value: "技术部", unit: "¥2.85万", color: "#722ed1" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "薪酬人数", value: totalStaff, unit: "人", color: "#13c2c2" })
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 20, overflow: "auto" } },
      /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "各部门薪酬明细"),
      /*#__PURE__*/React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 13 } },
        /*#__PURE__*/React.createElement("thead", null,
          /*#__PURE__*/React.createElement("tr", { style: { background: "#fafafa", borderBottom: "2px solid #f0f0f0" } },
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "部门"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "人数"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "人均月薪"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "部门总额"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "right", fontWeight: 600 } }, "占比")
          )
        ),
        /*#__PURE__*/React.createElement("tbody", null,
          ...HR_PAYROLL_DATA.map(d => {
            const pct = (d.total / totalPayroll * 100).toFixed(1);
            return /*#__PURE__*/React.createElement("tr", { key: d.dept, style: { borderBottom: "1px solid #f5f5f5" } },
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", fontWeight: 500 } }, d.dept),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, d.headcount),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right", fontFamily: "monospace" } }, "¥" + (d.avgSalary / 10000).toFixed(2) + "万"),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right", fontFamily: "monospace", fontWeight: 600 } }, "¥" + (d.total / 10000).toFixed(2) + "万"),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } },
                /*#__PURE__*/React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8, justifyContent: "flex-end" } },
                  /*#__PURE__*/React.createElement("span", null, pct + "%"),
                  /*#__PURE__*/React.createElement("div", { style: { width: 80 } }, /*#__PURE__*/React.createElement(HRProgressBar, { percent: pct, color: HR_DEPARTMENTS.find(dd => dd.name === d.dept)?.color || "#1677ff" }))
                )
              )
            );
          }),
          /*#__PURE__*/React.createElement("tr", { style: { background: "#fafafa", fontWeight: 600 } },
            /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px" } }, "合计"),
            /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, totalStaff),
            /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right", fontFamily: "monospace" } }, "¥" + (parseInt(avgAll) / 10000).toFixed(2) + "万"),
            /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right", fontFamily: "monospace", color: "#1677ff" } }, "¥" + (totalPayroll / 10000).toFixed(2) + "万"),
            /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "right" } }, "100%")
          )
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 } },
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "薪酬结构（参考）"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "基本工资"), /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "60%")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: 60, color: "#1677ff" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "绩效工资"), /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "25%")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: 25, color: "#52c41a" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "补贴与津贴"), /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "10%")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: 10, color: "#fa8c16" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "社保公积金"), /*#__PURE__*/React.createElement("span", { style: { color: "#666" } }, "5%")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: 5, color: "#722ed1" })
          )
        )
      ),
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "本月薪酬变动"),
        /*#__PURE__*/React.createElement("div", { style: { fontSize: 13, color: "#666", lineHeight: 2 } },
          /*#__PURE__*/React.createElement("div", null, "· 技术部2人转正调薪（+¥3,000/月）"),
          /*#__PURE__*/React.createElement("div", null, "· 产品部1人晋升调薪（+¥5,000/月）"),
          /*#__PURE__*/React.createElement("div", null, "· 市场部1人离职停薪（-¥15,000/月）"),
          /*#__PURE__*/React.createElement("div", null, "· 销售部季度绩效奖金发放（总额¥86,000）"),
          /*#__PURE__*/React.createElement("div", null, "· 全员年度公积金基数调整（7月起生效）")
        )
      )
    )
  );
}

// --- 招聘管理 ---
function HRRecruit({ role }) {
  const totalCandidates = HR_RECRUIT_POSITIONS.reduce((s, p) => s + p.candidates, 0);
  const totalInterviewed = HR_RECRUIT_POSITIONS.reduce((s, p) => s + p.interviewed, 0);
  const totalOffered = HR_RECRUIT_POSITIONS.reduce((s, p) => s + p.offered, 0);
  const urgencyCount = HR_RECRUIT_POSITIONS.filter(p => p.urgency === "紧急").length;

  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1200, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "在招岗位 · 候选人管道", title: "招聘管理", description: HR_RECRUIT_POSITIONS.length + "个在招岗位（紧急×" + urgencyCount + "）· 候选人" + totalCandidates + "人 · 面试中" + totalInterviewed + "人 · 已发Offer" + totalOffered + "人" }),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginBottom: 16 } },
      /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 32, justifyContent: "center", padding: "16px 0" } },
        /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 32, fontWeight: 700, color: "#1677ff" } }, totalCandidates),
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: "#999", marginTop: 4 } }, "简历投递")
        ),
        /*#__PURE__*/React.createElement("div", { style: { textAlign: "center", paddingTop: 12, color: "#d9d9d9", fontSize: 20 } }, "→"),
        /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 32, fontWeight: 700, color: "#fa8c16" } }, totalInterviewed),
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: "#999", marginTop: 4 } }, "面试中")
        ),
        /*#__PURE__*/React.createElement("div", { style: { textAlign: "center", paddingTop: 12, color: "#d9d9d9", fontSize: 20 } }, "→"),
        /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 32, fontWeight: 700, color: "#52c41a" } }, totalOffered),
          /*#__PURE__*/React.createElement("div", { style: { fontSize: 12, color: "#999", marginTop: 4 } }, "已发 Offer")
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 } },
      ...HR_RECRUIT_POSITIONS.map(p => /*#__PURE__*/React.createElement("div", { key: p.id, className: "card" },
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 } },
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("h3", { style: { margin: 0, fontSize: 15 } }, p.title),
            /*#__PURE__*/React.createElement("p", { style: { margin: "2px 0 0", color: "#666", fontSize: 12 } }, p.dept + " · " + p.budget)
          ),
          /*#__PURE__*/React.createElement(HRBadge, { color: p.urgency === "紧急" ? "#ff4d4f" : p.urgency === "普通" ? "#fa8c16" : "#52c41a" }, p.urgency)
        ),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", gap: 16, marginTop: 10, fontSize: 13 } },
          /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
            /*#__PURE__*/React.createElement("div", { style: { fontWeight: 600, color: "#1677ff" } }, p.candidates),
            /*#__PURE__*/React.createElement("div", { style: { color: "#999", fontSize: 11 } }, "候选人")
          ),
          /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
            /*#__PURE__*/React.createElement("div", { style: { fontWeight: 600, color: "#fa8c16" } }, p.interviewed),
            /*#__PURE__*/React.createElement("div", { style: { color: "#999", fontSize: 11 } }, "面试中")
          ),
          /*#__PURE__*/React.createElement("div", { style: { textAlign: "center" } },
            /*#__PURE__*/React.createElement("div", { style: { fontWeight: 600, color: "#52c41a" } }, p.offered),
            /*#__PURE__*/React.createElement("div", { style: { color: "#999", fontSize: 11 } }, "已发Offer")
          )
        )
      ))
    )
  );
}

// --- 绩效管理 ---
function HRPerformance({ role }) {
  const totalStaff = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.S + d.A + d.B + d.C + d.D, 0);
  const totalS = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.S, 0);
  const totalA = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.A, 0);
  const totalB = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.B, 0);
  const totalC = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.C, 0);
  const totalD = HR_PERFORMANCE_DATA.reduce((s, d) => s + d.D, 0);

  return /*#__PURE__*/React.createElement("div", { className: "view-container", style: { maxWidth: 1100, margin: "0 auto" } },
    /*#__PURE__*/React.createElement(PageHeader, { eyebrow: "2026年Q2 · 4-6月考核周期", title: "绩效管理", description: "参评" + totalStaff + "人 · S级" + totalS + "人 · A级" + totalA + "人 · 优良率" + ((totalS+totalA)/totalStaff*100).toFixed(1) + "%" }),
    /*#__PURE__*/React.createElement("div", { className: "metrics-grid" },
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "S级（卓越）", value: totalS, unit: "人", color: "#eb2f96" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "A级（优秀）", value: totalA, unit: "人", color: "#52c41a" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "B级（良好）", value: totalB, unit: "人", color: "#1677ff" }),
      /*#__PURE__*/React.createElement(HRMetricCard, { label: "C+D（待改进）", value: totalC + totalD, unit: "人", color: "#ff4d4f" })
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 20, overflow: "auto" } },
      /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 16px 0", fontSize: 15 } }, "各部门绩效分布"),
      /*#__PURE__*/React.createElement("table", { style: { width: "100%", borderCollapse: "collapse", fontSize: 13 } },
        /*#__PURE__*/React.createElement("thead", null,
          /*#__PURE__*/React.createElement("tr", { style: { background: "#fafafa", borderBottom: "2px solid #f0f0f0" } },
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "left", fontWeight: 600 } }, "部门"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600 } }, "S"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600 } }, "A"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600 } }, "B"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600, color: "#ff4d4f" } }, "C"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600, color: "#ff4d4f" } }, "D"),
            /*#__PURE__*/React.createElement("th", { style: { padding: "10px 12px", textAlign: "center", fontWeight: 600 } }, "优良率")
          )
        ),
        /*#__PURE__*/React.createElement("tbody", null,
          ...HR_PERFORMANCE_DATA.map(d => {
            const sum = d.S + d.A + d.B + d.C + d.D;
            const excellentRate = ((d.S + d.A) / sum * 100).toFixed(1);
            return /*#__PURE__*/React.createElement("tr", { key: d.dept, style: { borderBottom: "1px solid #f5f5f5" } },
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", fontWeight: 500 } }, d.dept),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center", color: "#eb2f96", fontWeight: 600 } }, d.S),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center", color: "#52c41a" } }, d.A),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center" } }, d.B),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center", color: "#ff4d4f" } }, d.C),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center", color: "#ff4d4f" } }, d.D),
              /*#__PURE__*/React.createElement("td", { style: { padding: "10px 12px", textAlign: "center" } },
                /*#__PURE__*/React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6, justifyContent: "center" } },
                  /*#__PURE__*/React.createElement("span", { style: { fontWeight: 600, color: excellentRate >= 50 ? "#52c41a" : "#fa8c16" } }, excellentRate + "%"),
                  /*#__PURE__*/React.createElement("div", { style: { width: 60 } }, /*#__PURE__*/React.createElement(HRProgressBar, { percent: excellentRate, color: excellentRate >= 50 ? "#52c41a" : "#fa8c16" }))
                )
              )
            );
          })
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 } },
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "绩效分布概览"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } },
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "S · 卓越"), /*#__PURE__*/React.createElement("span", null, totalS + "人 (" + (totalS/totalStaff*100).toFixed(1) + "%)")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: totalS/totalStaff*100, color: "#eb2f96" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "A · 优秀"), /*#__PURE__*/React.createElement("span", null, totalA + "人 (" + (totalA/totalStaff*100).toFixed(1) + "%)")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: totalA/totalStaff*100, color: "#52c41a" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "B · 良好"), /*#__PURE__*/React.createElement("span", null, totalB + "人 (" + (totalB/totalStaff*100).toFixed(1) + "%)")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: totalB/totalStaff*100, color: "#1677ff" })
          ),
          /*#__PURE__*/React.createElement("div", null,
            /*#__PURE__*/React.createElement("div", { style: { display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 } }, /*#__PURE__*/React.createElement("span", null, "C+D · 待改进"), /*#__PURE__*/React.createElement("span", null, (totalC+totalD) + "人 (" + ((totalC+totalD)/totalStaff*100).toFixed(1) + "%)")),
            /*#__PURE__*/React.createElement(HRProgressBar, { percent: (totalC+totalD)/totalStaff*100, color: "#ff4d4f" })
          )
        )
      ),
      /*#__PURE__*/React.createElement("div", { className: "card" },
        /*#__PURE__*/React.createElement("h3", { style: { margin: "0 0 12px 0", fontSize: 15 } }, "Q2 TOP 5 绩优员工"),
        /*#__PURE__*/React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 8, fontSize: 13 } },
          /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#fff0f6", borderRadius: 6, borderLeft: "3px solid #eb2f96" } }, "1. 张涛（技术部·高级工程师）S · 核心系统重构完成，性能提升40%"),
          /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#f6ffed", borderRadius: 6, borderLeft: "3px solid #52c41a" } }, "2. 沈怡（产品部·高级产品经理）A · 新产品线上线首月营收¥320万"),
          /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#f6ffed", borderRadius: 6, borderLeft: "3px solid #52c41a" } }, "3. 丁敏（销售部·大客户经理）A · 季度签约额¥1,260万，超额32%"),
          /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#f6ffed", borderRadius: 6, borderLeft: "3px solid #52c41a" } }, "4. 殷静（市场部·品牌经理）A · 品牌知名度调查提升18个百分点"),
          /*#__PURE__*/React.createElement("div", { style: { padding: "8px 12px", background: "#f6ffed", borderRadius: 6, borderLeft: "3px solid #52c41a" } }, "5. 赵雅琴（财务部·财务总监）A · 完成成本管控方案，节省¥840万/年")
        )
      )
    ),
    /*#__PURE__*/React.createElement("div", { className: "card", style: { marginTop: 16, textAlign: "center", padding: "12px", background: "#fff7e6", border: "1px solid #ffd591", borderRadius: 8, fontSize: 13, color: "#ad6800" } },
      "Q2绩效评审截止日期为7月25日，请各部门负责人及时完成。当前已完成 " + totalStaff + "/" + HR_MOCK_STAFF.filter(s => s.status === "在职").length + " 人评审"
    )
  );
}

function Home() {
  // 全局状态迁移至 Zustand（useAppStore），组件实现与交互逻辑保持不变
  const view = useAppStore((s) => s.view);
  const setView = useAppStore((s) => s.setView);
  const role = useAppStore((s) => s.role);
  const setRole = useAppStore((s) => s.setRole);
  const presentationMode = useAppStore((s) => s.presentationMode);
  const setPresentationMode = useAppStore((s) => s.setPresentationMode);
  const workbenchExpanded = useAppStore((s) => s.workbenchExpanded);
  const setWorkbenchExpanded = useAppStore((s) => s.setWorkbenchExpanded);
  const finModuleExpanded = useAppStore((s) => s.finModuleExpanded);
  const drawer = useAppStore((s) => s.drawer);
  const setDrawer = useAppStore((s) => s.setDrawer);
  const toast = useAppStore((s) => s.toast);
  const setToast = useAppStore((s) => s.setToast);
  const aiFloatOpen = useAppStore((s) => s.aiFloatOpen);
  const setAiFloatOpen = useAppStore((s) => s.setAiFloatOpen);
  const done = useAppStore((s) => s.done);
  const setDone = useAppStore((s) => s.setDone);
  const risks = useAppStore((s) => s.risks);
  const setRisks = useAppStore((s) => s.setRisks);
  const autoApproveThreshold = useAppStore((s) => s.autoApproveThreshold);
  const setAutoApproveThreshold = useAppStore((s) => s.setAutoApproveThreshold);
  // React 18 并发特性：视图切换放入 transition，保证输入/导航响应顺滑
  const [isPending, startTransition] = useTransition();
  const visibleGroups = useMemo(() => {
    const filtered = navGroups.map((group) => ({
      ...group,
      items: group.label === "方案与验收" ?
      presentationMode ? group.items : [] :
      group.items.filter((item) => roleAccess[role].includes(item.id))
    })).filter((group) => group.items.length > 0);
    if (typeof finModuleExpanded !== "undefined" && !finModuleExpanded) return [];
    return filtered;
  }, [role, presentationMode, finModuleExpanded]);
  const currentLabel = useMemo(() => navGroups.flatMap((g) => g.items).find((i) => i.id === view)?.label || workbenchSubnav.find((i) => i.id === view)?.label, [view]);
  // URL 深链接：?view=cash 初始化视图，视图切换时同步回 URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlView = params.get('view');
    if (urlView && urlView !== view) {
      const allowedMain = roleAccess[role]?.includes(urlView);
      const allowedWB = workbenchSubnav.some((item) => item.id === urlView && item.roles.includes(role));
      if (allowedMain || allowedWB) setView(urlView);
    }
  }, []); // 仅首次挂载
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') !== view) {
      params.set('view', view);
      const newUrl = `${window.location.pathname}?${params.toString()}`;
      window.history.replaceState(null, '', newUrl);
    }
  }, [view]);
  const showToast = useCallback((msg) => {setToast(msg);setTimeout(() => setToast(""), 2600);}, [setToast]);
  const navigateTo = (target) => {
    const allowedMain = roleAccess[role].includes(target);
    const allowedWorkbench = workbenchSubnav.some((item) => item.id === target && item.roles.includes(role));
    if (!allowedMain && !allowedWorkbench) { showToast("当前角色无权查看或操作该功能"); return; }
    startTransition(() => setView(target));
  };
  const resolveRisk = (id) => setDrawer({ type: "risk", id: String(id) });
  const changeRole = (next) => {setRole(next);setPresentationMode(false);setWorkbenchExpanded(true);setView(roleHome[next]);setDrawer(null);};
  const togglePresentation = () => {const next = !presentationMode;setPresentationMode(next);setView(next ? "blueprint" : roleHome[role]);};
  const confirmDrawer = (action) => {
    if (drawer?.type === "risk") setRisks((v) => v.filter((r) => r.id !== Number(drawer.id)));
    if (drawer?.type === "payment") {
      if (action === "reject") showToast("已驳回，付款退回申请人重新提交");
      else if (action === "ai") showToast("AI 系统已自动通过，流程进入出纳付款");
      else showToast("审批意见已提交，流程进入出纳付款");
      setDrawer(null);
      return;
    }
    showToast("处理记录已保存，状态已更新");setDrawer(null);
  };
  const diagnosisContent = useMemo(() => {
    if (!drawer || drawer.type !== "diagnosis") return null;
    return getDiagnosisData(drawer.id);
  }, [drawer]);
  const currentPayment = drawer && drawer.type === "payment" ? payments.find((p) => p.id === drawer.id) : null;
  const pmtNum = currentPayment ? Number(String(currentPayment.amount).replace(/[¥,万]/g, "")) * 10000 : 0;
  const isLargePayment = pmtNum > autoApproveThreshold;
  return /*#__PURE__*/React.createElement("div", { className: `app-shell ${role === "财务负责人" ? "" : "role-limited"}` }, /*#__PURE__*/
  React.createElement("aside", { className: "sidebar" }, /*#__PURE__*/
  React.createElement("div", { className: "brand" }, /*#__PURE__*/React.createElement("i", null, "财"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "财务云"), /*#__PURE__*/React.createElement("small", null, "财务管理协同平台"))), /*#__PURE__*/
  React.createElement(SidebarNav, { groups: visibleGroups, view: view, role: role, expanded: workbenchExpanded, setExpanded: setWorkbenchExpanded, navigate: navigateTo }), /*#__PURE__*/
  React.createElement("div", { className: "sidebar-foot" }, /*#__PURE__*/React.createElement("button", null, /*#__PURE__*/React.createElement("i", null, React.createElement(Icon, { name: "help", size: 15 })), /*#__PURE__*/React.createElement("span", null, "帮助与反馈")), /*#__PURE__*/React.createElement("button", null, /*#__PURE__*/React.createElement("i", null, React.createElement(Icon, { name: "settings", size: 15 })), /*#__PURE__*/React.createElement("span", null, "系统设置")))
  ), /*#__PURE__*/
  React.createElement("main", { id: "main-content" }, /*#__PURE__*/
  React.createElement("header", { className: "topbar" }, /*#__PURE__*/React.createElement("div", { className: "breadcrumb" }, /*#__PURE__*/React.createElement("span", null, "亿东商贸有限公司"), /*#__PURE__*/React.createElement("b", null, "/"), /*#__PURE__*/React.createElement("strong", null, currentLabel), presentationMode && /*#__PURE__*/React.createElement(Status, { tone: "amber" }, "汇报模式")), /*#__PURE__*/React.createElement("div", { className: "top-actions" }, /*#__PURE__*/React.createElement("button", { className: `presentation-toggle ${presentationMode ? 'active' : ''}`, onClick: togglePresentation }, presentationMode ? '退出汇报模式' : '进入汇报模式'), /*#__PURE__*/React.createElement("button", { className: "date-pill" }, "数据日期：2026-07-13⌄"), /*#__PURE__*/React.createElement("button", { className: "icon-btn", "aria-label": "搜索" }, React.createElement(Icon, { name: "search", size: 17 })), /*#__PURE__*/React.createElement("button", { className: "icon-btn notification", "aria-label": `通知: ${risks.length}条未读` }, React.createElement(Icon, { name: "bell", size: 17 }), /*#__PURE__*/React.createElement("i", { "aria-hidden": "true" }, risks.length)), /*#__PURE__*/React.createElement("div", { className: "role-switch" }, /*#__PURE__*/React.createElement("i", { className: "avatar" }, role === '财务负责人' ? '林' : role === '财务专员' ? '财' : role === '出纳' ? '出' : role === 'HR负责人' ? 'HR' : 'HR'), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("small", null, "模拟登录角色"), /*#__PURE__*/React.createElement("select", { value: role, onChange: (e) => changeRole(e.target.value) }, /*#__PURE__*/React.createElement("option", null, "财务负责人"), /*#__PURE__*/React.createElement("option", null, "财务专员"), /*#__PURE__*/React.createElement("option", null, "出纳"), /*#__PURE__*/React.createElement("option", null, "HR负责人"), /*#__PURE__*/React.createElement("option", null, "HR专员")))))), /*#__PURE__*/
  React.createElement("div", { className: "content" },
  view === "asset-management" && /*#__PURE__*/React.createElement(AssetInventoryView2, { toast: showToast }), " ",
  view === "inventory-management" && /*#__PURE__*/React.createElement(InventoryManagementView, { toast: showToast }), " ",
  ["opening-balance","business-entry","accounting-check"].includes(view) && /*#__PURE__*/React.createElement(AccountingOperationsView, { type: view, role: role, toast: showToast }), " ",
  view === "subjects" && /*#__PURE__*/React.createElement(AccountSubjectsView, { toast: showToast }), " ",
  view === "overview" && /*#__PURE__*/React.createElement(BossOverview, { navigate: navigateTo }), " ", view === "workbench" && (role === "财务负责人" ? /*#__PURE__*/React.createElement(LeaderWorkbench, { navigate: navigateTo }) : /*#__PURE__*/React.createElement(EmployeeWorkbench, { role: role, navigate: navigateTo })), " ", view === "hz-documents" && /*#__PURE__*/React.createElement(DocumentsView, { role: role }), " ", view === "hz-sourcevoucher" && /*#__PURE__*/React.createElement(SourceVoucherView, { role: role }), " ", view === "hz-cashmanagement" && /*#__PURE__*/React.createElement(CashManagementView, { role: role }), " ", view === "hz-voucher" && /*#__PURE__*/React.createElement(VoucherView, { role: role }), " ", view === "hz-voucherorganize" && /*#__PURE__*/React.createElement(VoucherOrganizeView, { role: role }), " ", view === "hz-vouchervoid" && /*#__PURE__*/React.createElement(VoucherVoidView, { role: role }), " ", view === "hz-voucherquery" && /*#__PURE__*/React.createElement(VoucherQueryView, { role: role }), " ", view === "hz-reconcile" && /*#__PURE__*/React.createElement(ReconcileView, { role: role }), " ", view === "hz-bankrecon" && /*#__PURE__*/React.createElement(BankReconView, { role: role }), " ", view === "hz-ledger" && /*#__PURE__*/React.createElement(LedgerView, { role: role }), " ", view === "hz-balance" && /*#__PURE__*/React.createElement(BalanceView, { role: role }), " ", view === "hz-reports" && /*#__PURE__*/React.createElement(ReportsView, { role: role }), " ", view === "hz-closing" && /*#__PURE__*/React.createElement(ClosingHZView, { role: role }), " ", view === "hz-tax" && /*#__PURE__*/React.createElement(TaxView, { role: role }), " ", view === "hz-settings" && /*#__PURE__*/React.createElement(SettingsView, { role: role }), " ", view === "cash" && /*#__PURE__*/React.createElement(CashView, { role: role, onDiagnosis: () => setDrawer({ type: "diagnosis", id: "cash" }) }),
  view === "receivable" && /*#__PURE__*/React.createElement(ReceivableView, { onCollect: (customer) => setDrawer({ type: "collect", id: customer }), role: role, onDiagnosis: () => setDrawer({ type: "diagnosis", id: "receivable" }) }), " ", view === "payable" && /*#__PURE__*/React.createElement(PayableView, { onDetail: (id) => setDrawer({ type: "payment", id }), onDiagnosis: () => setDrawer({ type: "diagnosis", id: "payable" }) }),
  view === "inventory" && /*#__PURE__*/React.createElement(ProductionSalesView, { role: role, onDiagnosis: () => setDrawer({ type: "diagnosis", id: "productionSales" }) }),
  view === "budget" && /*#__PURE__*/React.createElement(BudgetView, { onDiagnosis: () => setDrawer({ type: "diagnosis", id: "budget" }) }), " ", view === "profit" && /*#__PURE__*/React.createElement(ProfitView, { onDiagnosis: () => setDrawer({ type: "diagnosis", id: "budget" }) }), " ", view === "closing" && /*#__PURE__*/React.createElement(ClosingView, { role: role, done: done, toggle: (id) => {setDone((v) => v.includes(id) ? v.filter((x) => x !== id) : [...v, id]);showToast('月结任务状态已更新');} }),
  view === "risk" && /*#__PURE__*/React.createElement(RiskView, { risks: risks, resolve: resolveRisk, onDiagnosis: () => setDrawer({ type: "diagnosis", id: "risk" }) }), " ", view === "import" && /*#__PURE__*/React.createElement(ImportView, { toast: showToast, role: role }),
  view === "blueprint" && /*#__PURE__*/React.createElement(BlueprintView, { navigate: setView }), " ", view === "data" && /*#__PURE__*/React.createElement(DataRequirementView, null), " ", view === "boundary" && /*#__PURE__*/React.createElement(BoundaryView, null),  view === "hr-overview" && /*#__PURE__*/React.createElement(HROverview, { role: role }), " ",
  view === "hr-org" && /*#__PURE__*/React.createElement(HROrgChart, { role: role }), " ",
  view === "hr-staff" && /*#__PURE__*/React.createElement(HRStaffList, { role: role }), " ",
  view === "hr-attendance" && /*#__PURE__*/React.createElement(HRAttendance, { role: role }), " ",
  view === "hr-payroll" && /*#__PURE__*/React.createElement(HRPayroll, { role: role }), " ",
  view === "hr-recruit" && /*#__PURE__*/React.createElement(HRRecruit, { role: role }), " ",
  view === "hr-perf" && /*#__PURE__*/React.createElement(HRPerformance, { role: role }), " ",

  )
  ),
  drawer && /*#__PURE__*/React.createElement("div", { className: "overlay", onClick: () => setDrawer(null) }, /*#__PURE__*/React.createElement("aside", { className: "drawer", onClick: (e) => e.stopPropagation() }, /*#__PURE__*/React.createElement("button", { className: "drawer-close", onClick: () => setDrawer(null), "aria-label": "关闭抽屉" }, "×"),
  drawer.type === "collect" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", { className: "eyebrow" }, "应收催收记录"), /*#__PURE__*/React.createElement("h2", null, drawer.id), /*#__PURE__*/React.createElement("div", { className: "drawer-summary" }, /*#__PURE__*/React.createElement("span", null, "逾期金额", /*#__PURE__*/React.createElement("strong", null, "¥680,000")), /*#__PURE__*/React.createElement("span", null, "逾期天数", /*#__PURE__*/React.createElement("strong", { className: "red" }, "32天"))), /*#__PURE__*/React.createElement("label", null, "本次联系结果", /*#__PURE__*/React.createElement("select", null, /*#__PURE__*/React.createElement("option", null, "客户已承诺回款"), /*#__PURE__*/React.createElement("option", null, "客户暂时无法回款"), /*#__PURE__*/React.createElement("option", null, "未联系上客户"), /*#__PURE__*/React.createElement("option", null, "存在账款争议"))), /*#__PURE__*/React.createElement("label", null, "承诺回款日期", /*#__PURE__*/React.createElement("input", { type: "date", defaultValue: "2026-07-16" })), /*#__PURE__*/React.createElement("label", null, "跟进说明", /*#__PURE__*/React.createElement("textarea", { defaultValue: "已与客户财务负责人电话沟通，对方承诺本周四前支付首期款项。" })), /*#__PURE__*/React.createElement("div", { className: "drawer-note" }, "保存后系统将在承诺日期前一天自动提醒责任人。")),
  drawer.type === "payment" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", { className: "eyebrow" }, "付款审批 · ", currentPayment?.id), /*#__PURE__*/React.createElement("h2", null, currentPayment?.vendor), /*#__PURE__*/React.createElement("div", { className: "amount-block" }, /*#__PURE__*/React.createElement("span", null, "申请付款金额"), /*#__PURE__*/React.createElement("strong", null, currentPayment?.amount), /*#__PURE__*/React.createElement("small", null, (currentPayment?.category || "") + " · 2026年6月账期")), /*#__PURE__*/React.createElement("div", { className: "check-list" }, /*#__PURE__*/React.createElement("h3", null, "系统检查结果"), /*#__PURE__*/React.createElement("div", { className: "ok" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, "合同信息完整"), /*#__PURE__*/React.createElement("b", null, "已匹配")), /*#__PURE__*/React.createElement("div", { className: "ok" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, "发票金额一致"), /*#__PURE__*/React.createElement("b", null, "已核验")), isLargePayment ? /*#__PURE__*/React.createElement("div", { className: "warn" }, /*#__PURE__*/React.createElement("i", null, "!"), /*#__PURE__*/React.createElement("span", null, "大额付款提醒"), /*#__PURE__*/React.createElement("b", null, "超过 " + (autoApproveThreshold / 10000) + " 万元，需负责人审核")) : /*#__PURE__*/React.createElement("div", { className: "ok" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, "小额付款"), /*#__PURE__*/React.createElement("b", null, "AI 可自动通过")), /*#__PURE__*/React.createElement("div", { className: "ok" }, /*#__PURE__*/React.createElement("i", null, "✓"), /*#__PURE__*/React.createElement("span", null, "重复付款检查"), /*#__PURE__*/React.createElement("b", null, "未发现"))), role === "财务负责人" ? /*#__PURE__*/React.createElement("label", null, "小额自动审批阈值（元）", /*#__PURE__*/React.createElement("input", { type: "number", value: autoApproveThreshold, onChange: (e) => setAutoApproveThreshold(Number(e.target.value) || 0) })) : null, /*#__PURE__*/React.createElement("label", null, "审批意见", /*#__PURE__*/React.createElement("textarea", { placeholder: isLargePayment ? "请输入审批意见（选填）" : "AI 自动通过可补充意见（选填）" }))),
  drawer.type === "risk" && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", { className: "eyebrow" }, "异常处理"), /*#__PURE__*/React.createElement("h2", null, risks.find((r) => r.id === Number(drawer.id))?.title), /*#__PURE__*/React.createElement("div", { className: "amount-block risk-detail" }, /*#__PURE__*/React.createElement("span", null, "异常说明"), /*#__PURE__*/React.createElement("p", null, risks.find((r) => r.id === Number(drawer.id))?.desc)), /*#__PURE__*/React.createElement("label", null, "处理动作", /*#__PURE__*/React.createElement("select", null, /*#__PURE__*/React.createElement("option", null, "已联系相关责任人"), /*#__PURE__*/React.createElement("option", null, "调整付款或回款计划"), /*#__PURE__*/React.createElement("option", null, "升级至财务负责人"), /*#__PURE__*/React.createElement("option", null, "确认属于误报"))), /*#__PURE__*/React.createElement("label", null, "处理说明", /*#__PURE__*/React.createElement("textarea", { placeholder: "记录处理过程、结果和后续安排", defaultValue: "已核实异常情况，并与相关责任人确认处理方案。" })), /*#__PURE__*/React.createElement("label", null, "处理结果", /*#__PURE__*/React.createElement("select", null, /*#__PURE__*/React.createElement("option", null, "处理完成，申请关闭"), /*#__PURE__*/React.createElement("option", null, "持续跟进"), /*#__PURE__*/React.createElement("option", null, "需要负责人决策")))),
  diagnosisContent && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("p", { className: "eyebrow" }, "AI诊断分析"), /*#__PURE__*/React.createElement("h2", null, diagnosisContent.moduleLabel), /*#__PURE__*/
  React.createElement("div", { className: "diagnosis-drawer-body" }, /*#__PURE__*/
  React.createElement("div", { className: "diag-drawer-summary" }, /*#__PURE__*/React.createElement(Status, { tone: diagnosisContent.tone }, diagnosisContent.tone === "green" ? "整体健康" : diagnosisContent.tone === "amber" ? "需关注" : "有风险"), /*#__PURE__*/React.createElement("p", null, diagnosisContent.summary)), /*#__PURE__*/
  React.createElement("div", { className: "diag-drawer-items" },
  diagnosisContent.items.map((it, i) => /*#__PURE__*/React.createElement("div", { className: `diag-drawer-item ${it.severity}`, key: i }, /*#__PURE__*/
  React.createElement("div", { className: "diag-drawer-item-head" }, /*#__PURE__*/React.createElement("i", { className: it.severity }, it.severity === "red" ? "!" : it.severity === "amber" ? "!" : "✓"), /*#__PURE__*/React.createElement("strong", null, it.title)), /*#__PURE__*/
  React.createElement("div", { className: "diag-drawer-detail" }, /*#__PURE__*/React.createElement("div", { className: "diag-drawer-row" }, /*#__PURE__*/React.createElement("span", null, "分析"), /*#__PURE__*/React.createElement("p", null, it.detail)), /*#__PURE__*/
  React.createElement("div", { className: "diag-drawer-row" }, /*#__PURE__*/React.createElement("span", null, "建议"), /*#__PURE__*/React.createElement("p", null, it.suggestion)))
  ))
  )
  ), /*#__PURE__*/
  React.createElement("div", { className: "drawer-note", style: { marginTop: 16 } }, "以上诊断基于当前模拟数据与规则分析，实际系统将结合历史趋势与AI模型给出更精确结论。"), /*#__PURE__*/
  React.createElement("div", { className: "drawer-actions" }, /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => setDrawer(null) }, "关闭"))
  ),
  (drawer?.type === "collect" || drawer?.type === "payment" || drawer?.type === "risk") && /*#__PURE__*/React.createElement("div", { className: "drawer-actions" }, /*#__PURE__*/React.createElement("button", { className: "secondary", onClick: () => setDrawer(null) }, "取消"), drawer?.type === "payment" && (role === "财务负责人" ? (isLargePayment ? /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => confirmDrawer("approve") }, "审批通过") : /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => confirmDrawer("ai") }, "AI 自动通过")) : /*#__PURE__*/React.createElement("span", { className: "drawer-hint" }, "仅财务负责人可审批付款")), drawer?.type === "payment" && role === "财务负责人" && /*#__PURE__*/React.createElement("button", { className: "danger", onClick: () => confirmDrawer("reject") }, "驳回"), (drawer?.type === "collect" || drawer?.type === "risk") && /*#__PURE__*/React.createElement("button", { className: "primary", onClick: () => confirmDrawer("save") }, "保存记录")),
  )),
  toast && /*#__PURE__*/React.createElement("div", { className: "toast", role: "alert", "aria-live": "polite" }, /*#__PURE__*/React.createElement("i", { "aria-hidden": "true" }, "✓"), toast),
  role === "财务负责人" && /*#__PURE__*/React.createElement(AIFloatingCenter, { open: aiFloatOpen, onToggle: () => setAiFloatOpen((v) => !v), onOpenDrawer: (v) => setDrawer({ type: "diagnosis", id: v }), badge: 6 })
  );
}



  

export { Home, CaishuView };
