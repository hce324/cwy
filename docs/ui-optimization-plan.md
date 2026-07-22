# 财务云 · UI/UX 视觉优化方案

> **设计原则**: 克制但不平庸、专业但有记忆点、数据密度高但呼吸感好
> **基准**: v4 Swiss Modernism × 金融终端 · 在此之上注入品牌辨识度
> **更新日期**: 2026-07-22

---

## 目录

1. [全局设计系统升级](#1-全局设计系统升级)
2. [侧边栏与导航优化](#2-侧边栏与导航优化)
3. [顶栏优化](#3-顶栏优化)
4. [财务总览 Overview](#4-财务总览-overview)
5. [财务负责人总览 BossOverview](#5-财务负责人总览-bossoverview)
6. [资金管理 Cash](#6-资金管理-cash)
7. [应收管理 Receivable](#7-应收管理-receivable)
8. [应付与付款 Payable](#8-应付与付款-payable)
9. [产销管理 ProductionSales](#9-产销管理-productionsales)
10. [预算执行 Budget](#10-预算执行-budget)
11. [月结任务 Closing](#11-月结任务-closing)
12. [风险与异常 Risk](#12-风险与异常-risk)
13. [数据导入 Import](#13-数据导入-import)
14. [方案与验收 Blueprint/Boundary](#14-方案与验收-blueprintboundary)
15. [二级子页面优化](#15-二级子页面优化)
16. [图表与数据可视化](#16-图表与数据可视化)
17. [空状态与加载态](#17-空状态与加载态)
18. [实施优先级](#18-实施优先级)

---

## 1. 全局设计系统升级

### 1.1 字体方案：从系统字体升级到 IBM Plex Sans

**现状**: `"Microsoft YaHei","PingFang SC",Arial,sans-serif` — 通用但无辨识度

**优化方案**: 采用 **IBM Plex Sans**（Financial Trust 配对），中文保留 PingFang SC / Microsoft YaHei 回退。

```css
/* 新增到 design-refresh.css */
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap');

:root {
  --font-sans: 'IBM Plex Sans', 'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif;
  --font-mono: 'IBM Plex Mono', 'SF Mono', 'Cascadia Code', 'Consolas', monospace;
}

body {
  font-family: var(--font-sans);
  /* 全局启用 tabular-nums，确保数字对齐 */
  font-variant-numeric: tabular-nums;
}

/* 等宽数字用于所有数值 */
.metric-card > strong,
.data-table strong,
.metric-value,
.amount-block strong,
.summary-strip strong,
.kpi-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
```

**效果**: IBM Plex Sans 的字母骨架更宽、更方正，天然带有"制度感"和"可信赖感"——这是 Inter 或系统字体给不了的气质。配合 tabular-nums 数字等宽对齐，KPI 面板瞬间提升专业精度。

### 1.2 配色微调：暖化海军蓝

**现状**: `--navy: #0b1a2f` — 偏冷，接近纯黑蓝

**优化方案**: 微调色温，让深色区域更有"温度"，减少冰冷感。

```css
:root {
  /* 主色系 — 微暖深蓝，保留权威感但增加人情味 */
  --navy: #0c1c33;          /* 旧: #0b1a2f → 略微提亮 + 暖化 */
  --navy2: #173050;         /* 旧: #162d4a → 面板底色 */
  --navy3: #1e3d63;         /* 新增: 悬浮/激活态底色 */

  /* 品牌蓝 — 提升饱和度，更有记忆点 */
  --blue: #2968e8;          /* 旧: #2563eb → 更鲜明的蓝 */
  --blue-600: #1d53c8;
  --blue-50: #eef3ff;

  /* 墨水层次 — 更丰富的灰度 */
  --ink: #101827;           /* 旧: #111827 → 更深，对比度更高 */
  --ink-2: #364153;         /* 旧: #374151 */
  --muted: #647289;         /* 旧: #6b7280 → 略偏暖 */
  --muted-2: #94a0b5;       /* 旧: #9ca3af */

  /* 表面色 — 背景微暖 */
  --bg: #f4f6f9;            /* 旧: #f5f6f8 → 增加微蓝调 */
  --panel: #ffffff;
  --line: #e4e8ef;          /* 旧: #e5e7eb */
  --line-2: #f2f4f8;        /* 旧: #f3f4f6 */

  /* 阴影微调 — 更大范围更柔和 */
  --e1: 0 1px 2px rgba(12, 28, 51, 0.03);
  --e2: 0 1px 4px rgba(12, 28, 51, 0.05), 0 1px 2px rgba(12, 28, 51, 0.04);
  --e3: 0 4px 12px rgba(12, 28, 51, 0.05), 0 2px 4px rgba(12, 28, 51, 0.04);
}
```

### 1.3 间距节奏：建立更精细的空间层级

**现状**: `--rhythm: 16px; --rhythm-lg: 24px` — 只有两档

**优化方案**: 建立 4 级间距体系，让不同的内容区域有差异化的呼吸感。

```css
:root {
  --space-xs: 8px;    /* 紧凑元素间距：标签/图标内部 */
  --space-sm: 12px;   /* 组件内间距：表格单元格、状态徽章 */
  --space-md: 16px;   /* 卡片间距：KPI卡片、网格gap */
  --space-lg: 24px;   /* 区块间距：section之间、面板padding */
  --space-xl: 32px;   /* 大区块间距：content padding、大面板 */
  --space-2xl: 48px;  /* 页级间距：页面底部留白 */
}
```

### 1.4 圆角系统：建立语义化层级

**现状**: `--r-sm: 4px; --r-md: 6px; --r-lg: 8px` — 差异太小，感知不到层次

**优化方案**: 放大差距，让不同组件层级有清晰的圆角语义。

```css
:root {
  --r-item: 4px;      /* 行内元素：标签、徽章、进度条 */
  --r-control: 6px;   /* 控件：按钮、输入框、tab */
  --r-card: 10px;     /* 卡片/面板：metric-card、panel */
  --r-modal: 14px;    /* 模态层：抽屉、弹窗 */
}
```

### 1.5 微交互升级：克制但有"品质感"

在 v4 "无弹性、无发光"约束下，增加更细腻的反馈细节：

```css
/* 统一的 hover 过渡变量 */
:root {
  --transition-fast: 120ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 180ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 250ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* 卡片面板 hover — 用阴影深度而非位移表达 */
.panel:hover {
  border-color: #d1d6e0;
  box-shadow: var(--shadow-md);
  transition: box-shadow var(--transition-base), border-color var(--transition-base);
}

/* 表格行 hover — 左侧微指示条 */
.data-table .tr:hover:not(.th)::before,
.ps-row:hover::before,
.req-row:hover:not(.req-head)::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--blue);
  border-radius: 0 2px 2px 0;
  opacity: 0.6;
}

/* KPI 卡片点击反馈 */
.metric-card:active {
  background: #f8fafc;
  border-color: var(--blue);
  transition: background 80ms var(--ease), border-color 80ms var(--ease);
}
```

---

## 2. 侧边栏与导航优化

### 2.1 品牌区强化

**现状**: 纯蓝方块 logo + 文字，缺乏品牌仪式感

**优化**:

```css
/* 品牌 logo 升级为更精致的样式 */
.brand {
  padding: 0 12px;
  gap: 12px;
}
.brand > i {
  /* 改用几何图形 + 微阴影，而非纯色块 */
  background: #fff;
  color: var(--blue);
  font-weight: 800;
  box-shadow: 0 0 0 1px rgba(255,255,255,0.12);
  border-radius: 10px;
}
.brand strong {
  font-size: 17px;
  letter-spacing: 0.8px;
  font-weight: 700;
}
/* 增加副标题的品牌感 */
.brand small {
  font-size: 10px;
  color: #6b7fa0;
  letter-spacing: 0.6px;
  text-transform: uppercase;
}
```

### 2.2 导航组标题优化

**现状**: 小号全大写 + 大 letter-spacing，偏粗糙

**优化**: 缩小 letter-spacing，增加与下方按钮的视觉区分

```css
.nav-group > p {
  font-size: 10px;
  letter-spacing: 0.6px;    /* 旧: 1.2px */
  color: #556b85;           /* 旧: #7189a2 → 增加对比度 */
  font-weight: 600;
  padding-left: 14px;
  margin: 0 0 8px;
  text-transform: uppercase;
  /* 增加分组之间的间距 */
}
.nav-group {
  margin-top: 20px;         /* 旧: 17px */
}
.nav-group:first-child {
  margin-top: 8px;
}
```

### 2.3 导航项激活态精致化

**现状**: 纯蓝底 + 左侧白条，功能正确但略显生硬

**优化**: 增加微妙的过渡和更精致的选中态

```css
.nav-group button {
  height: 42px;             /* 旧: 43px */
  border-radius: 8px;
  margin: 1px 0;
  transition: background var(--transition-fast),
              color var(--transition-fast),
              transform var(--transition-fast);
}
/* 激活态 — 蓝底 + 左侧指示条 + 微内阴影 */
.nav-group button.active {
  background: var(--blue);
  color: #fff;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.25);
}
/* 左侧指示条更精致 */
.nav-group button.active::before {
  width: 3px;
  left: 0;
  top: 8px;
  bottom: 8px;
  border-radius: 0 3px 3px 0;
  background: #fff;
  opacity: 0.9;
}
/* 非激活 icon 颜色分层 */
.nav-group button:not(.active) i {
  color: #788faa;           /* 略提高对比度 */
}
/* hover 时 icon 颜色跟随 */
.nav-group button:hover:not(.active) i {
  color: #a0b5cd;
}
```

### 2.4 AI 导航项特殊样式

**现状**: 蓝底半透明高亮，不够醒目

**优化**: 增加专属视觉符号

```css
/* AI 高亮导航 — 使用专属边框色而非背景 */
.nav-group button.ai-highlight:not(.active) {
  background: rgba(37, 99, 235, 0.06);
  border: 1px solid rgba(37, 99, 235, 0.2);
  color: #93c5fd;
}
/* Sparkle 图标微动效 — 仅用于 AI 项 */
.nav-group button.ai-highlight:not(.active) i {
  animation: subtleGlow 3s ease-in-out infinite;
}
@keyframes subtleGlow {
  0%, 100% { opacity: 0.8; }
  50% { opacity: 1; }
}
```

### 2.5 侧边栏底部操作区

**现状**: 基本功能正确，但紧凑

```css
.sidebar-foot button {
  height: 40px;
  border-radius: 8px;
  color: #889db8;
  transition: all var(--transition-fast);
}
.sidebar-foot button:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #e2e8f0;
}
/* 分割线精致化 */
.sidebar-foot {
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  padding: 12px 0 16px;
}
```

### 2.6 侧边栏折叠按钮

```css
.sidebar-collapse-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.03);
  display: grid;
  place-items: center;
  transition: background var(--transition-fast),
              border-color var(--transition-fast);
}
.sidebar-collapse-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
}
```

---

## 3. 顶栏优化

### 3.1 视觉效果

**现状**: 纯白实底 + 细线，非常克制

**优化**: 增加极细微的表面处理

```css
.topbar {
  background: rgba(255, 255, 255, 0.95);
  border-bottom: 1px solid var(--line);
  box-shadow: 0 1px 3px rgba(12, 28, 51, 0.02);  /* 增加极微阴影 */
  height: 60px;                                     /* 旧: 68px → 更紧凑 */
}
```

### 3.2 面包屑精致化

```css
.breadcrumb {
  font-size: 12px;
  gap: 6px;
}
.breadcrumb span, .breadcrumb b {
  color: var(--muted);
}
.breadcrumb strong {
  font-weight: 600;
  color: var(--ink);
}
```

### 3.3 日期选择与图标按钮

```css
.date-pill {
  height: 34px;
  padding: 0 12px;
  border-radius: 8px;
  border-color: var(--line);
  font-size: 12px;
  color: var(--ink-2);
  transition: border-color var(--transition-fast),
              background var(--transition-fast);
}
.date-pill:hover {
  border-color: var(--blue);
  background: var(--blue-50);
}

.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border-color: var(--line);
  color: var(--muted);
  transition: all var(--transition-fast);
}
.icon-btn:hover {
  background: var(--line-2);
  color: var(--ink);
}
```

---

## 4. 财务总览 Overview

### 4.1 角色场景卡

**现状**: 白底卡片，信息简单

**优化**: 增加微妙的左侧色条和图标

```css
.role-context {
  border-radius: var(--r-card);
  background: #fff;
  border: 1px solid var(--line);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  /* 左侧品牌色条 */
  border-left: 3px solid var(--blue);
}
.role-context > i {
  /* 新增角色图标 */
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--blue-50);
  color: var(--blue);
}
```

### 4.2 KPI 卡片

**优化**: 增加微妙的数值强调和趋势指示

```css
.metric-card {
  padding: 18px 20px;
  border-radius: var(--r-card);
}
/* 数值更突出 */
.metric-card > strong {
  font-size: 26px;
  font-weight: 700;
  margin: 10px 0 8px;
  letter-spacing: -0.5px;
  font-family: var(--font-mono);
}
/* 趋势指示 — 增加微型箭头图标 */
.metric-foot .up::before {
  content: "↑ ";
  font-size: 10px;
}
```

### 4.3 资金收支趋势图

**现状**: 手动 CSS bar-pair 柱状图

**优化**: 替换为 ECharts 专业图表，统一视觉语言

```jsx
// 使用 buildLineArea 替换 bar-pair CSS 图表
<EChart option={buildLineArea(data)} style={{ width: "100%", height: 200 }} />
```

### 4.4 利润瀑布图

**现状**: CSS div 柱状图，无渐变（v4 特性）

**优化**: 使用 ECharts 瀑布图，增加数据标签

### 4.5 应收账龄条

**现状**: 水平分段条，已比较干净

**优化**: 增加百分比标签和更清晰的色彩层次

```css
.aging-bar {
  height: 10px;
  border-radius: 6px;
  overflow: hidden;
  margin: 20px 0 14px;
}
.aging-bar i {
  transition: filter 0.15s var(--ease);
}
.aging-bar:hover i {
  filter: brightness(0.9);
}
```

### 4.6 AI 横幅

**现状**: 深色横幅，比较醒目

**优化**: 增加更精致的排版和间距

```css
.ai-overview-banner {
  border-radius: var(--r-card);
  padding: 24px 28px;
  background: #162942;     /* 替换纯黑 #1e293b */
}
.ai-banner-icon {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--blue);
  /* 增加微妙的 ring */
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.2);
}
.ai-overview-content h2 {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -0.2px;
}
.ai-chip {
  font-size: 10px;
  padding: 5px 10px;
  border-radius: 6px;
  font-weight: 500;
}
```

---

## 5. 财务负责人总览 BossOverview

### 5.1 Bento 栅格优化

**现状**: 12 列 CSS Grid bento 布局

**优化**: 增加更精细的 gap 层次

```css
.boss-bento {
  gap: 20px;               /* 旧: var(--rhythm) = 16px */
  margin-bottom: 20px;
}
.boss-grid {
  gap: 20px;
}
```

### 5.2 KPI 卡片样式

**现状**: 标准 metric-card

**优化**: 负责人视图的卡片更大、更强调

```css
.boss-overview .metric-card {
  min-height: 110px;
  padding: 20px 22px;
}
.boss-overview .metric-card > strong {
  font-size: 28px;
}
```

### 5.3 趋势图 SVG

**现状**: 手动 SVG 折线

**优化**: 使用 ECharts 统一渲染

### 5.4 风险列表

**现状**: 简洁但缺乏视觉层次

**优化**: 增加严重程度色条

```css
.boss-risk {
  padding: 12px 0;
  /* 左侧色条 */
  position: relative;
}
.boss-risk::before {
  content: "";
  position: absolute;
  left: -22px;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 2px 2px 0;
}
.boss-risk.red::before { background: var(--red); }
.boss-risk.amber::before { background: var(--amber); }
```

---

## 6. 资金管理 Cash

### 6.1 银行账户卡片

**现状**: 三栏网格，简洁

**优化**: 增加银行 logo 占位和更清晰的视觉层次

```css
.account-card {
  border-radius: var(--r-card);
  padding: 20px;
  transition: box-shadow var(--transition-base),
              border-color var(--transition-base);
}
.account-card:hover {
  border-color: var(--blue);
  box-shadow: var(--shadow-md);
}
/* 银行标记更精致 */
.bank-mark {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 14px;
}
```

### 6.2 资金缺口预测列表

**现状**: 列表行，基础样式

**优化**: 增加时间线视觉

```css
.forecast-list > div {
  padding-left: 16px;
  position: relative;
}
/* 时间线圆点 */
.forecast-list > div::before {
  content: "";
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--line);
}
.forecast-list > div .red::before { background: var(--red); }
.forecast-list > div .green::before { background: var(--teal); }
```

### 6.3 现金流结构图

**现状**: 手动 CSS 堆积柱状图

**优化**: 使用 ECharts 堆积柱状图

---

## 7. 应收管理 Receivable

### 7.1 汇总条优化

**现状**: 标准 summary-strip

**优化**: 逾期金额增加微妙的红色背景

```css
.summary-strip > div:has(strong.red) {
  background: rgba(229, 72, 77, 0.03);
  border-radius: 8px;
}
```

### 7.2 账龄分布图

**现状**: CSS 柱状图，4列

**优化**: 每列顶部增加数据标签，hover 时高亮

```css
.aging-col:hover .aging-bar-wrap {
  filter: brightness(0.9);
}
.aging-col strong {
  font-family: var(--font-mono);
}
```

### 7.3 数据表格

**现状**: 功能完善

**优化**: 
- 高风险行加左侧红色标识
- 逾期天数 > 30 的行整行微红背景
- 表格 hover 改为浅蓝而非灰色

```css
.data-table .tr:has(.red) {
  background: rgba(229, 72, 77, 0.02);
}
.data-table .tr:hover:not(.th) {
  background: #f4f8ff;    /* 浅蓝而非灰色 */
}
```

### 7.4 回款负责人 KPI 卡片

**现状**: 已较完善

**优化**: 进度条增加渐变端点、达成率数字增加颜色标记

---

## 8. 应付与付款 Payable

### 8.1 偿付能力环形图

**现状**: conic-gradient 自定义 ring

**优化**: 使用 ECharts 环形图统一渲染

### 8.2 审批工作流

**现状**: 横向步骤条

**优化**: 增加步骤之间的动画连接线

```css
.workflow {
  border-radius: var(--r-card);
  padding: 24px 28px;
}
/* 当前步骤增加呼吸感 */
.workflow .current > i {
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.15);
  animation: workflowPulse 2s ease-in-out infinite;
}
@keyframes workflowPulse {
  0%, 100% { box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1); }
  50% { box-shadow: 0 0 0 8px rgba(37, 99, 235, 0.05); }
}
```

### 8.3 供应商应付排名

**现状**: 列表，表现力一般

**优化**: 增加排名徽章 + 金额对比条

```css
.vendor-payable-row .rank {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  font-weight: 700;
  font-size: 10px;
}
/* TOP 1-3 金色 */
.vendor-payable-row:nth-child(1) .rank,
.vendor-payable-row:nth-child(2) .rank,
.vendor-payable-row:nth-child(3) .rank {
  background: #fff7e6;
  color: #c37a10;
}
```

---

## 9. 产销管理 ProductionSales

### 9.1 Tab 导航

**现状**: 灰底胶囊 tab

**优化**: 更精致的 tab 样式

```css
.ps-tabs {
  background: var(--line-2);
  border-radius: 10px;
  padding: 5px;
  gap: 4px;
}
.ps-tabs button {
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 12px;
  font-weight: 500;
  transition: all var(--transition-fast);
}
.ps-tabs button.active {
  background: #fff;
  color: var(--blue);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(12, 28, 51, 0.06);
}
.ps-tabs button:hover:not(.active) {
  color: var(--ink);
  background: rgba(255, 255, 255, 0.5);
}
```

### 9.2 KPI 卡片

**现状**: 标准 ps-kpi

**优化**: 增加趋势迷你图标

### 9.3 产销趋势图

**现状**: CSS bar-pair 柱状图

**优化**: 使用 ECharts 组合图（柱状 + 折线）

### 9.4 渠道/自播/达播/SKU 子页面

**现状**: 每个 tab 有独立的图表和表格

**优化**: 
- 统一 ECharts 渲染
- ROI 数据用交通灯颜色编码
- 亏损/低效行增加视觉警告

```css
.ps-row .bad {
  color: var(--red);
  font-weight: 600;
}
.ps-row .good {
  color: var(--teal);
  font-weight: 600;
}
```

---

## 10. 预算执行 Budget

### 10.1 汇总条

**现状**: 标准 summary-strip

**优化**: 预算执行率超过80%的指标增加视觉提醒

### 10.2 部门预算进度条

**现状**: 左-进度条-右 三列布局

**优化**: 进度条颜色根据执行率动态变化

```css
.progress i {
  transition: width 0.4s var(--ease);
}
/* 执行率 > 80% → 橙色 */
.progress i.warn {
  background: var(--amber);
}
/* 执行率 > 100% → 红色 */
.progress i.over {
  background: var(--red);
}
```

### 10.3 费用结构圆环图

**现状**: CSS conic-gradient 圆环

**优化**: ECharts 圆环图，增加中心文字

### 10.4 成本费用结构

**现状**: 列表 + 进度条

**优化**: 更清晰的视觉层次

### 10.5 超预算明细表

**现状**: 标准表格

**优化**: 超支行红色边框提醒

---

## 11. 月结任务 Closing

### 11.1 进度头部

**现状**: 深色背景 + 进度环 + 信息

**优化**: 进度环使用 ECharts 或 SVG 环，更流畅

```css
.closing-head {
  border-radius: var(--r-card);
  padding: 24px 30px;
  background: #162942;
}
/* 环形进度使用 EChart 替换 CSS conic-gradient */
```

### 11.2 任务卡片

**现状**: 已完成有删除线 + 透明度降低

**优化**: 增加勾选动画和更明显的状态区分

```css
.task-card {
  border-radius: 10px;
  padding: 14px 18px;
  transition: all var(--transition-base);
}
.task-card:hover {
  border-color: var(--blue);
  background: #f8faff;
}
.task-card.completed {
  background: #f8faf9;
  border-color: #d1e8df;
  opacity: 0.72;
}
/* 完成勾选标记动画 */
.task-card.completed > i {
  background: var(--teal);
  border-color: var(--teal);
  color: #fff;
  transition: all 0.2s var(--ease);
}
```

---

## 12. 风险与异常 Risk

### 12.1 风险面板

**现状**: Tab 切换 + 风险行列表

**优化**: 风险行增加严重程度左侧色条

```css
.risk-row {
  border-radius: 8px;
  margin: 2px 0;
  padding: 8px 0;
  position: relative;
}
.risk-row::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 10px;
  bottom: 10px;
  width: 3px;
  border-radius: 2px;
}
.risk-row .red::before { background: var(--red); }
.risk-row .amber::before { background: var(--amber); }
```

### 12.2 三维指标卡片

**现状**: 三列网格

**优化**: 增加指标值的大号展示

```css
.three-dim-val b {
  font-size: 16px;
  font-family: var(--font-mono);
  font-weight: 700;
}
```

### 12.3 综合指标预警卡片

**现状**: 交通灯 + 数值 + 公式，已比较完善

**优化**: 
- 优化卡片间距
- 交通灯增加微光晕

```css
.traffic-light {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}
.traffic-light.green {
  background: var(--teal);
  box-shadow: 0 0 8px rgba(13, 148, 136, 0.25);
}
.traffic-light.amber {
  background: var(--amber);
  box-shadow: 0 0 8px rgba(217, 119, 6, 0.25);
}
.traffic-light.red {
  background: var(--red);
  box-shadow: 0 0 8px rgba(220, 38, 38, 0.25);
}
```

---

## 13. 数据导入 Import

### 13.1 导入卡片

**现状**: 4 列网格 + 图标 + 描述

**优化**: 增加更明确的 action 区

```css
.import-card {
  border-radius: var(--r-card);
  padding: 20px;
  transition: box-shadow var(--transition-base),
              border-color var(--transition-base);
}
.import-card:hover {
  border-color: var(--blue);
  box-shadow: var(--shadow-md);
}
```

### 13.2 上传区域

**现状**: 虚线边框 + 图标 + 文字

**优化**: 增加拖拽视觉反馈、上传进度条样式

```css
.upload-zone {
  border: 2px dashed var(--line);
  border-radius: var(--r-card);
  padding: 48px 24px;
  transition: all var(--transition-base);
}
.upload-zone:hover {
  border-color: var(--blue);
  background: var(--blue-50);
}
/* 拖拽激活态 */
.upload-zone.drag-over {
  border-color: var(--blue);
  background: #eef3ff;
  border-style: solid;
}
```

### 13.3 导入历史

**现状**: 基础表格样式

**优化**: 成功/失败行增加左侧状态色条

---

## 14. 方案与验收 Blueprint/Boundary

### 14.1 角色卡片

**现状**: 顶部色条 + 图标 + 内容

**优化**: 顶部色条加粗到 4px，hover 时微提升

```css
.role-card {
  border-top-width: 4px;
  border-radius: var(--r-card);
  transition: box-shadow var(--transition-base),
              transform var(--transition-base);
}
.role-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}
```

### 14.2 流程映射行

**现状**: 网格布局

**优化**: 步骤之间的箭头更清晰

### 14.3 边界卡片

**现状**: 基本卡片样式

**优化**: 入场/离场/驻场用不同顶部色条区分

```css
.boundary-card {
  border-radius: var(--r-card);
  border-left: 4px solid var(--teal);
}
.boundary-card.out { border-left-color: var(--muted); }
.boundary-card.onsite { border-left-color: var(--amber); }
```

---

## 15. 二级子页面优化

### 15.1 工作台子导航

**现状**: 左侧缩进子导航，圆点标记

**优化**: 

```css
.workbench-subnav {
  margin: 2px 0 10px 16px;
  padding: 6px 0 6px 20px;
  border-left: 1px solid rgba(148, 163, 184, 0.25);
}
.workbench-subnav button {
  height: 34px;
  font-size: 12px;
  color: #879ab0;
  border-radius: 6px;
  padding: 0 10px;
  transition: all var(--transition-fast);
}
.workbench-subnav button::before {
  width: 4px;
  height: 4px;
  background: #98a9bd;
}
.workbench-subnav button:hover {
  color: #d0dbe8;
}
.workbench-subnav button.active {
  background: rgba(37, 99, 235, 0.2);
  color: #bfdbfe;
  font-weight: 500;
}
```

### 15.2 固定资产管理

**现状**: AssetInventoryView2 — 基本可用的资产管理界面

**优化**:
- 资产卡片表格增加折旧进度条
- 净值负数时红色高亮
- 资产详情弹窗样式统一

```css
.asset-modal {
  /* 弹窗统一样式 */
  background: rgba(12, 28, 51, 0.45);
  backdrop-filter: blur(4px);
}
.asset-modal-card {
  border-radius: var(--r-modal);
  background: #fff;
  box-shadow: var(--shadow-lg);
  padding: 28px 32px;
  max-width: 520px;
  width: 90%;
}
.asset-modal-close {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 0;
  background: var(--line-2);
  color: var(--muted);
  font-size: 18px;
  transition: all var(--transition-fast);
}
.asset-modal-close:hover {
  background: var(--line);
  color: var(--ink);
}
```

### 15.3 库存管理

**现状**: InventoryManagementView — tab 切换台账/单据/盘点/汇总

**优化**:
- 库存不足行增加红色库存进度条
- 单据状态用统一 status 组件

### 15.4 会计操作页面

**现状**: AccountingOperationsView — 期初余额、业务录入等

**优化**:
- 借贷方用颜色区分（借蓝贷橙/红）
- 金额输入使用等宽数字
- 校验通过/失败用统一状态指示

```css
/* 借贷方区分 */
.debit { color: var(--blue); }    /* 借方 */
.credit { color: var(--amber); }  /* 贷方 */
/* 金额显示 */
.amount {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  text-align: right;
}
```

### 15.5 子页面模块嵌入（iframe 页面）

**现状**: `.hz-module-shell` 中 iframe 嵌入外部系统

**优化**: 加载骨架屏 + 统一的顶部导航

---

## 16. 图表与数据可视化

### 16.1 ECharts 全局主题

**现状**: 按需引入 pie/line，无全局主题

**优化**: 创建统一 ECharts 主题

```typescript
// src/charts/theme.ts
const financialTheme = {
  color: ['#2968e8', '#0d9488', '#d97706', '#6d28d9', '#dc2626', '#64748b'],
  backgroundColor: 'transparent',
  textStyle: {
    fontFamily: "'IBM Plex Sans', 'PingFang SC', sans-serif",
    fontSize: 11,
    color: '#647289',
  },
  title: {
    textStyle: { fontSize: 14, fontWeight: 600, color: '#101827' },
  },
  legend: {
    textStyle: { fontSize: 10, color: '#647289' },
    itemWidth: 8, itemHeight: 8,
    itemGap: 16,
  },
  tooltip: {
    backgroundColor: '#fff',
    borderColor: '#e4e8ef',
    borderWidth: 1,
    textStyle: { color: '#101827', fontSize: 12 },
    boxShadow: '0 4px 12px rgba(12, 28, 51, 0.08)',
  },
  grid: { top: 10, right: 10, bottom: 24, left: 40 },
  xAxis: {
    axisLine: { lineStyle: { color: '#e4e8ef' } },
    axisTick: { show: false },
    axisLabel: { color: '#94a0b5', fontSize: 10 },
    splitLine: { show: false },
  },
  yAxis: {
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { color: '#94a0b5', fontSize: 10 },
    splitLine: { lineStyle: { color: '#f2f4f8' } },
  },
};

// 在 EChart.tsx 中使用 echarts.registerTheme('financial', financialTheme);
```

### 16.2 替换 CSS 图表为 ECharts

| 位置 | 现状 | 优化 |
|------|------|------|
| 资金收支趋势 bar-pair | CSS div | `buildLineArea` |
| 利润瀑布图 | CSS div | ECharts 瀑布图 |
| 应收/应付账龄图 | CSS div | ECharts 柱状图 |
| 应收周转趋势 | CSS div | `buildLineArea` |
| 预算费用圆环 | CSS conic-gradient | `buildDonut` |
| 现金流堆积图 | CSS div | ECharts 堆积柱状图 |
| 产销趋势 ps-bars | CSS div | ECharts 组合图 |
| 月结进度环 | CSS conic-gradient | ECharts 仪表盘 |
| 库存状态圆环 | ECharts donut | ✓ 已使用 |

### 16.3 Tooltip 交互增强

```typescript
// 统一 tooltip 配置
const tooltipConfig = {
  trigger: 'axis',
  backgroundColor: '#fff',
  borderColor: '#e4e8ef',
  borderWidth: 1,
  padding: [10, 14],
  textStyle: { color: '#101827', fontSize: 12, fontFamily: "'IBM Plex Sans', sans-serif" },
  extraCssText: 'border-radius: 8px; box-shadow: 0 4px 16px rgba(12, 28, 51, 0.1);',
};
```

---

## 17. 空状态与加载态

### 17.1 空状态

**现状**: 基础 empty div

**优化**: 更精致的空状态组件

```css
.empty {
  padding: 64px 24px;
  text-align: center;
}
.empty i {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: #f2f4f8;
  color: var(--muted);
  display: grid;
  place-items: center;
  font-size: 22px;
  margin: 0 auto 16px;
}
.empty h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--ink);
  margin: 0 0 6px;
}
.empty p {
  font-size: 12px;
  color: var(--muted);
  margin: 0;
  max-width: 260px;
  margin: 0 auto;
}
```

### 17.2 骨架屏

**现状**: Skeleton.tsx 已存在

**优化**: 增加更匹配卡片布局的骨架变体

### 17.3 加载指示器

**现状**: 无统一 spinner

**优化**: 增加品牌 spinner

```css
.spinner {
  width: 24px;
  height: 24px;
  border: 2.5px solid var(--line);
  border-top-color: var(--blue);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
```

---

## 18. 实施优先级

### P0 — 高影响、低成本（立即实施）

| # | 优化项 | 影响范围 |
|---|--------|----------|
| 1 | 字体升级到 IBM Plex Sans + tabular-nums | 全局 |
| 2 | 配色微调（暖化海军蓝 + 品牌蓝） | 全局 |
| 3 | 间距体系 4 级 scale | 全局 |
| 4 | 圆角语义化层级 | 全局 |
| 5 | 面板/卡片 hover 微交互 | 全局 |
| 6 | 表格行 hover 左侧指示条 | 所有表格 |
| 7 | 侧边栏导航激活态精致化 | 全局导航 |

### P1 — 高影响、中成本

| # | 优化项 | 影响范围 |
|---|--------|----------|
| 8 | ECharts 全局主题 | 所有图表页面 |
| 9 | CSS 图表 → ECharts 图表替换 | 总览/资金/应收/应付/预算 |
| 10 | 品牌区强化 | 侧边栏 |
| 11 | 空状态/加载态统一 | 全局 |
| 12 | 角色场景卡优化 | 总览 |
| 13 | AI 横幅精致化 | 总览/各子页 |

### P2 — 中影响、中成本

| # | 优化项 | 影响范围 |
|---|--------|----------|
| 14 | KPI 卡片数值等宽字体强调 | 所有指标卡片 |
| 15 | 进度条颜色动态变化 | 预算/月结 |
| 16 | 风险列表严重程度色条 | 风险/Boss |
| 17 | Tab 导航精致化 | 产销/应收/应付 |
| 18 | 供应商/产品排名金色徽章 | 应付/产销 |
| 19 | 资产/库存弹窗样式统一 | 资产/库存 |
| 20 | 固定资产/库存管理页面 | 子页面 |

### P3 — 低影响、高成本

| # | 优化项 | 影响范围 |
|---|--------|----------|
| 21 | 利润瀑布图 ECharts 版本 | 总览/Boss/利润 |
| 22 | 月结进度环 ECharts 版本 | 月结 |
| 23 | 导入拖拽上传增强 | 导入 |
| 24 | iframe 子页加载骨架屏 | 工作台子页 |

---

> **实施建议**: 先在 `design-refresh.css` 中追加 P0 变更，验证效果后再逐批推进 P1-P3。每批完成后截图对比，确保视觉一致性。
