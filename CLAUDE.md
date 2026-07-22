# 财务云 · 财务管理协同平台

React 18 + TypeScript + Ant Design + ECharts + Zustand 构建的企业财务管理仪表盘。

## 命令

```bash
npm run dev          # 启动开发服务器 (http://localhost:5173)
npm run build        # 类型检查 + 生产构建 (tsc -b && vite build)
npm run preview      # 预览生产构建 (端口 4173)
```

## 技术栈

- **视图框架**: React 18 (createRoot 并发渲染)
- **语言**: TypeScript (strict: false — 渐进式迁移)
- **UI 组件**: Ant Design 5 + @ant-design/pro-components
- **数据可视化**: ECharts 5 (按需引入 pie/line — tree-shaking，非全量导入)
- **全局状态**: Zustand (切片模式：UI 切片 + 数据切片，通过 StateCreator 组合)
- **构建工具**: Vite 5 (manual chunks: react / echarts / antd 分离分包)

## 关键架构模式

### Zustand 切片 + makeSetter 工厂

仓库使用 Zustand 切片模式将状态分离，同时保持统一的 `useAppStore`：

```
store.ts          # StateCreator 组合 UI + 数据两个切片，导出 useAppStore
store/types.ts    # 类型定义 + makeSetter 工厂：同时支持 (prev) => next 和直接值更新
store/ui.ts       # UI 瞬时态（view/drawer/toast/展开态/汇报模式）
store/data.ts     # 业务数据（role/risks/done/autoApproveThreshold）
```

`makeSetter<T>(set, get, key)` 是核心抽象——它提供兼容 `useState` 的 setter 签名 `(v | (prev) => v)`，使从类组件机械迁移的代码无需重写调用点。

### legacy.tsx：机械迁移的 React.createElement 代码

`src/legacy.tsx` 从原始 `index_final.html` 机械提取生成，使用 `React.createElement`（非 JSX），顶部标注 `// @ts-nocheck`。这是为了保持业务内容零改动。**新功能必须在单独文件中以 JSX 方式编写**，不要复制此模式。`react-augment.d.ts` 放宽了 `createElement` 类型以通过编译，不改变运行时行为。

### ECharts 按需引入（tree-shaking）

`src/charts/EChart.tsx` 只注册 `PieChart`、`LineChart` 及 `TitleComponent`/`TooltipComponent`/`GridComponent`。添加柱状图/仪表盘等其他图表类型时，必须同步更新 `echarts.use([...])` 注册。

### 设计系统 v4：Professional Authority

`src/main.tsx` 中通过 Ant Design `ConfigProvider` 定义主题令牌（Swiss Modernism × 金融终端风格）。配色克制、圆角收紧（6/8px）、无发光/弹性动效、IBM Plex Sans 字体。`design-refresh.css` 在此基础上覆盖层。详细的 UI 优化计划见 `docs/ui-optimization-plan.md`。

## 目录结构

```
src/
├── main.tsx              # 入口：ConfigProvider + ErrorBoundary + SkipLink + Suspense
├── legacy.tsx            # 主应用组件（机械迁移，@ts-nocheck，React.createElement）
├── react-augment.d.ts    # 放宽 createElement 类型，兼容机械迁移代码
├── store.ts              # Zustand 组合 store（StateCreator 组合 UI + 数据切片）
├── store/
│   ├── types.ts          # 状态类型定义 + makeSetter 工厂
│   ├── ui.ts             # UI 切片（view/drawer/toast/展开态）
│   └── data.ts           # 数据切片（role/risks/done/autoApproveThreshold）
├── components/
│   ├── icons.tsx          # SVG 图标库（Lucide 风格线性图标）
│   ├── ErrorBoundary.tsx  # 错误边界 + 重试
│   ├── SkipLink.tsx       # 键盘跳过导航（accessibility）
│   ├── Skeleton.tsx       # 仪表盘骨架屏（CSS 脉冲动画）
│   └── EmptyState.tsx     # 通用空状态组件
├── charts/
│   ├── EChart.tsx         # ECharts 通用容器（按需引入 + ResizeObserver）
│   └── options.ts         # buildDonut / buildLineArea / buildBarChart 构造器
├── lazyViews.tsx          # 懒加载 CaishuView（DeepSeek AI 助手）
├── global.css             # 基础样式（原始迁移）
└── design-refresh.css     # v4 Professional Authority 设计系统覆盖层
```

## Agent skills

### Issue tracker

Issues are tracked as GitHub Issues. Use the `gh` CLI for all operations. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five canonical triage labels with their default names: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo — one `CONTEXT.md` at root + `docs/adr/`. See `docs/agents/domain.md`.
