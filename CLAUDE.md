# 财务云 · 财务管理协同平台

React 18 + TypeScript + Ant Design + ECharts + Zustand 构建的企业财务管理仪表盘。

## 技术栈

- **视图框架**: React 18 (createRoot 并发渲染)
- **语言**: TypeScript
- **UI 组件**: Ant Design 5 + @ant-design/pro-components
- **数据可视化**: ECharts 5 (按需引入 pie/line)
- **全局状态**: Zustand
- **构建工具**: Vite 5

## 目录结构

```
src/
├── main.tsx           # 入口：ConfigProvider + ErrorBoundary + SkipLink + Suspense
├── legacy.tsx          # 主应用组件（机械迁移，@ts-nocheck）
├── store.ts            # Zustand 组合 store
├── store/
│   ├── types.ts        # 状态类型定义
│   ├── ui.ts           # UI 切片（view/drawer/toast/展开态）
│   └── data.ts         # 数据切片（role/risks/done/autoApproveThreshold）
├── components/
│   ├── icons.tsx        # SVG 图标库（Lucide 风格）
│   ├── ErrorBoundary.tsx # 错误边界 + 重试
│   ├── SkipLink.tsx     # 键盘跳过导航
│   ├── Skeleton.tsx     # 仪表盘骨架屏
│   └── EmptyState.tsx   # 通用空状态
├── charts/
│   ├── EChart.tsx       # ECharts 容器（按需引入）
│   └── options.ts       # 圆环/折线图 option 构造器
├── lazyViews.tsx        # 懒加载 CaishuView
├── global.css           # 基础样式（原始迁移）
└── design-refresh.css   # v4 设计系统覆盖层
```

## Agent skills

### Issue tracker

Issues are tracked as GitHub Issues. Use the `gh` CLI for all operations. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five canonical triage labels with their default names: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo — one `CONTEXT.md` at root + `docs/adr/`. See `docs/agents/domain.md`.
