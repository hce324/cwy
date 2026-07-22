# 财务云 · 财务管理协同平台（Web 前端）

> 技术栈迁移版：基于原始单文件 `index_final.html` 的 **React 18 + TypeScript + Ant Design + ECharts + Zustand** 重构实现。
> 迁移原则：**保持现有页面的所有展示内容、布局结构和交互逻辑完全不变，仅替换底层技术栈。**

## 技术栈

| 能力 | 选型 | 说明 |
| --- | --- | --- |
| 视图框架 | **React 18** | `createRoot` 并发渲染 + `useTransition`/`Suspense`/`React.lazy` |
| 语言 | **TypeScript** | 新增模块完整类型；原脚本机械迁移部分以 `// @ts-nocheck` 豁免逐行类型检查 |
| UI 组件框架 | **Ant Design 5 + @ant-design/pro-components** | `ConfigProvider` + Professional Authority 主题令牌 + `App` 上下文 + 中文 locale |
| 数据可视化 | **ECharts 5** | 按需引入 pie/line/bar（tree-shaking），通过 `buildDonut`/`buildLineArea`/`buildBarChart` 构造器使用 |
| 全局状态 | **Zustand** | 切片模式：UI 切片 + 数据切片通过 `StateCreator` 组合为统一 `useAppStore` |
| 构建工具 | **Vite 5** | 开发服务器、manual chunks（react/echarts/antd 独立分包） |

## 命令

```bash
npm install            # 安装依赖（Node 18+，推荐 20+）
npm run dev            # 启动开发服务器（默认 http://localhost:5173）
npm run build          # 类型检查 + 生产构建（tsc -b && vite build）
npm run preview        # 预览生产构建（端口 4173）
```

## 目录结构

```
cwy/
├─ index.html                   # 入口 HTML（仅挂载 #root）
├─ package.json
├─ tsconfig.json / tsconfig.node.json
├─ vite.config.ts               # manual chunks：react/echarts/antd 独立分包
├─ scripts/extract.cjs          # 一次性迁移辅助脚本（从原 HTML 提取 CSS 与脚本）
└─ src/
   ├─ main.tsx                  # 入口：ConfigProvider(Professional Authority 主题) + App + ErrorBoundary + SkipLink + Suspense
   ├─ legacy.tsx                # 主应用组件（机械迁移，@ts-nocheck，React.createElement，~30 个视图）
   ├─ react-augment.d.ts        # 放宽 React.createElement 类型，兼容机械迁移代码
   ├─ store.ts                  # Zustand 组合 store（StateCreator 组合 UI + 数据切片）
   ├─ store/
   │  ├─ types.ts               # 状态类型 + makeSetter 工厂（兼容 (prev) => next 和直接值两种 setter 签名）
   │  ├─ ui.ts                  # UI 切片：view/drawer/toast/展开态/汇报模式/AI 浮窗
   │  └─ data.ts                # 数据切片：role/risks/done/autoApproveThreshold
   ├─ components/
   │  ├─ icons.tsx              # 统一 SVG 图标库（Lucide 风格线性图标，22 个语义化 name）
   │  ├─ ErrorBoundary.tsx      # 错误边界 + 重试按钮 + onError 回调
   │  ├─ SkipLink.tsx           # 键盘跳过导航（accessibility：聚焦时显示，跳至 #main-content）
   │  ├─ Skeleton.tsx           # 仪表盘骨架屏（纯 CSS 脉冲动画，零 JS 开销）
   │  └─ EmptyState.tsx         # 通用空状态组件（无数据时显示引导性内容）
   ├─ charts/
   │  ├─ EChart.tsx             # ECharts 通用容器（init/setOption/ResizeObserver 自适应/销毁）
   │  └─ options.ts             # buildDonut / buildLineArea / buildBarChart option 构造器
   ├─ lazyViews.tsx             # 懒加载 CaishuView（DeepSeek AI 助手，配合 Suspense）
   ├─ global.css                # 基础样式（原始迁移，CSS 变量 + 全局重置 + 布局 + 所有组件样式）
   └─ design-refresh.css        # v5 Professional Warmth 设计系统覆盖层（令牌重定义 + 微交互升级）
```

## React 18 并发特性

- `useTransition`：`navigateTo` 切换视图时通过 `startTransition` 包裹，保证输入/导航响应顺滑。
- `Suspense` + `React.lazy`：`CaishuView`（财枢 AI 助手）懒加载，配合 `<Suspense fallback={<DashboardSkeleton />}>` 边界，避免阻塞首屏与其它视图切换。
- `ErrorBoundary`：捕获渲染异常，展示友好错误页并提供重试按钮。

## 应用视图

`legacy.tsx` 包含以下视图（通过 `navigateTo` 切换，保持与原始页面一致）：

| 模块 | 视图名 | 说明 |
| --- | --- | --- |
| 财务总览 | `Overview` / `BossOverview` | KPI 面板、资金收支、应收账龄、利润瀑布、AI 横幅 |
| 资金管理 | `CashView` / `CashManagementView` | 银行账户卡片、资金缺口预测、现金流结构、银行对账 |
| 应收管理 | `ReceivableView` | 账龄分布、回款跟进、催收抽屉、客户明细 |
| 应付管理 | `PayableView` | 偿付能力环图、审批工作流、供应商应付排名、付款抽屉 |
| 产销管理 | `ProductionSalesView` | 5 个 tab（渠道/自播/达播/SKU/库存健康），含 KPI 与趋势图 |
| 库存管理 | `InventoryView` / `InventoryManagementView` | 台账/单据/盘点/汇总 tab |
| 预算执行 | `BudgetView` | 费用结构圆环、部门进度条、超预算明细 |
| 月结任务 | `ClosingView` | 进度环 + 任务卡片列表（勾选/完成态） |
| 风险异常 | `RiskView` | 三维指标 + 综合预警 + 风险列表（11 条初始数据） |
| 数据导入 | `ImportView` | 4 类导入卡片 + 上传区域 + 导入历史 |
| 财枢 AI | `CaishuView` | DeepSeek API 对话助手（localStorage 持久化密钥） |
| 方案与验收 | `BlueprintView` / `DataRequirementView` / `BoundaryView` | 角色蓝图、数据需求、边界管理 |
| 固定资产 | `AssetInventoryView` / `AssetInventoryView2` | 资产卡片表格、折旧管理 |
| 会计操作 | `AccountingOperationsView` / `AccountSubjectsView` 等 | 期初余额、凭证管理、账务处理、总账/明细账/余额表/报表 |
| 利润分析 | `ProfitView` | 利润瀑布图、三栏损益明细 |
| 协同工作台 | `DocumentsView` / `SourceVoucherView` / `VoucherView` 等 | 外部系统嵌入（iframe 壳）、凭证报账审批 |
| 诊断 | `DiagnosisView` | 经营诊断结果展示 |
| 税务 | `TaxView` | 税务管理 |
| 设置 | `SettingsView` | 系统设置 |

## Zustand 状态管理

采用切片模式，将 UI 瞬时态与业务数据分离：

```
store.ts ── StateCreator 组合 ── createUISlice + createDataSlice
    │
    ├── store/ui.ts   → view, drawer, toast, presentationMode, workbenchExpanded, aiFloatOpen
    └── store/data.ts → role, risks[13], done, autoApproveThreshold
```

`makeSetter<T>(set, get, key)` 工厂（`store/types.ts`）提供兼容 `useState` 的 setter 签名——同时支持 `setX(newValue)` 和 `setX(prev => next)`。调用方导入 `useAppStore` 即可访问所有状态与动作，无需感知切片边界。

## 图表迁移（ECharts）

原始页面使用 `conic-gradient` 圆环、内联 SVG、CSS 柱状条等手绘图表。已迁移的图表（数据、配色与展示含义与原页面完全一致）：

| 图表 | 位置 | 原实现 | 现实现 |
| --- | --- | --- | --- |
| 费用结构圆环 | 预算执行 | `conic-gradient .donut` | `buildDonut` 饼图 |
| 渠道/投流/SKU 分层等圆环 | 产销管理 | `conic-gradient .ps-donut` | `buildDonut` 饼图（覆盖全部 5 个 tab） |
| 存货状态分布圆环 | 库存管理 / 产销-库存健康 | `conic-gradient .inventory-ring` | `buildDonut` 饼图 |
| 资金余额历史趋势 | 资金管理 | 内联 SVG 折线面积 | `buildLineArea` 折线面积图 |
| 现金流结构 | 资金管理 | CSS div 柱状图 | `buildBarChart` 柱状图 |

其余图表（账龄柱状、周转趋势、利润瀑布、经营驾驶舱 SVG、CSS conic-gradient 进度环等）目前仍保留原 CSS/SVG 实现。后续按相同模式（新增 `options.ts` 构造器 + 注册 ECharts 组件 + `EChart` 容器替换）继续迁移。

### 添加新图表类型

1. 在 `src/charts/options.ts` 中新增构造器函数
2. 在 `src/charts/EChart.tsx` 中 `import` 新图表类型并添加到 `echarts.use([...])` 注册
3. 在 `legacy.tsx` 中用 `<EChart option={buildXxx(data)} />` 替换原 CSS/SVG

## 设计系统 v5：Professional Warmth

在「不改变业务内容与交互逻辑」前提下，对整体视觉与体验做了现代化升级。设计方向：**Swiss Modernism × 金融终端 × IBM Plex 排版**——功能优先、克制配色、排版驱动、微妙交互。

`global.css` 保留原始 CSS 变量与所有组件样式（完整布局 + 所有视图的类）。`design-refresh.css` 在 `global.css` 之后加载，仅覆写设计令牌与微交互层：

- **字体**：IBM Plex Sans（正文）+ IBM Plex Mono（数字等宽），Google Fonts 导入，中文回退 PingFang SC / Microsoft YaHei。全局启用 `tabular-nums` 数字对齐。
- **配色暖化**：深蓝 `#0c1c33`（原 `#0b1a30`）、品牌蓝 `#2968e8`（原 `#2e6bff`）、5 级灰度层次、暖灰底调阴影（`rgba(12,28,51,...)`）。
- **四级间距**：`--space-xs(8px)` / `--space-sm(12px)` / `--space-md(16px)` / `--space-lg(24px)` / `--space-xl(32px)`。
- **语义圆角**：`--r-item(4px)` 行内元素 → `--r-control(6px)` 控件 → `--r-card(10px)` 卡片 → `--r-modal(14px)` 模态层。
- **微交互**：统一过渡变量（120/180/250ms cubic-bezier）、面板 hover 阴影加深而无位移、表格行 hover 左侧蓝色指示条、KPI 卡片 click 反馈。
- **Ant Design 主题**：`src/main.tsx` 中 `ConfigProvider` 定义完整组件级令牌（Button/Card/Drawer/Table/Modal/Segmented/Input/Select/DatePicker 的圆角、高度、阴影），对齐设计系统。
- **动效降级**：所有过渡动画响应 `prefers-reduced-motion`，减少动效。

详细优化计划与实施优先级见 `docs/ui-optimization-plan.md`。

## 图标系统

`src/components/icons.tsx` 提供 22 个 Lucide 风格 SVG 线性图标（24x24 viewBox、`currentColor` 描边），通过 `name` 语义化引用。覆盖导航（dashboard/briefcase/wallet/factory/pie/alert/upload/settings/sparkles）、顶栏（search/bell/help）、通用操作（check/close/chevron-down/users/database/shield/building/coins-in/coins-out/trending/calendar-check）。

## 可访问性

- `SkipLink`：键盘导航跳过侧边栏（~20 个链接），聚焦时从顶部滑入。
- `focus-visible` 样式：蓝色 outline ring，全局一致。
- `ErrorBoundary`：渲染错误时展示 `role="alert"` 错误消息 + 重试按钮。
- `Skeleton`：加载态使用 `aria-busy="true"` + `aria-label="加载中"`。
- 语义化 HTML：`<main>` / `<nav>` / `<h1>`~`<h3>` 层级结构。

## 关于类型检查的说明

`src/legacy.tsx` 由原始 HTML 脚本经 `scripts/extract.cjs` 机械提取生成，保留全部 `React.createElement` 写法与既有交互逻辑。为保证「内容与布局完全不变」并快速获得可构建产物，该文件顶部标注 `// @ts-nocheck` 豁免逐行严格类型检查；**新增/重构模块（`store.ts`、`main.tsx`、`charts/*`、`components/*`）均保持完整 TypeScript 类型**。这是一种务实的渐进式迁移策略——核心业务表达零改动，类型安全在新代码中落地。

## 其他说明

- `CaishuView`（财枢 AI 助手）通过 `localStorage` + DeepSeek API 实现，迁移后行为保持不变（含原始 API Key，演示用途）。
- 角色切换（财务负责人/财务专员/出纳）、汇报模式、抽屉（催收/付款/风险/诊断）、Toast 等交互逻辑与原页面逐一对应。
- Ant Design Pro 组件（如 `ProLayout`）会改变整体布局，与「不改变布局」要求冲突，故未引入 Pro 布局组件；`@ant-design/pro-components` 已安装，可在此骨架之上按需接入具体 Pro 业务组件。
- Vite 构建配置中 `chunkSizeWarningLimit: 1500`（KB），因 ECharts 和 Ant Design 包体积较大。
