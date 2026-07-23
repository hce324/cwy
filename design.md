# 财务云 · 设计规范（Design Spec）

> 版本：v5（与 `src/design-refresh.css` 设计系统 v5 — Professional Warmth 对齐）
> 设计方向：Swiss Modernism × 金融终端 × IBM Plex 排版
> 核心原则：**功能优先、克制配色、排版驱动、微妙交互**

- **本文档定位**：人类可读的设计规范，用于跨页面、跨模块保持风格一致。
- **唯一真源（Source of Truth）**：所有颜色 / 圆角 / 间距 / 阴影令牌以 `src/design-refresh.css` 的 `:root` 变量为准。改令牌先改 `design-refresh.css`，再回写本文件对应章节。
- **迭代方式**：新增组件或调整令牌后，在本文件对应节追加条目并标注日期；结构性变更（如新增圆角层级）需同步更新 `design-refresh.css` 与 `global.css`。

---

## Color

所有颜色通过 CSS 变量引用，禁止在业务代码里写死十六进制（图表构造器 `charts/options.ts` 例外，其色值需与下表一一对应）。

### 品牌与主色
| 语义 | 变量 | 值 | 用途 |
|---|---|---|---|
| 主蓝 | `--blue` | `#2968e8` | 主按钮、激活导航、链接、焦点环、图表主色 |
| 主蓝·深 | `--blue-600` | `#1d53c8` | 主按钮 hover |
| 主蓝·淡底 | `--blue-50` | `#eef3ff` | 选中/hover 浅底、文字按钮底 |
| 主蓝·浅边 | `--blue-100` | `#dae4fc` | 次级浅底 |

### 深底（侧边栏 / AI 头部）
| 变量 | 值 | 用途 |
|---|---|---|
| `--navy` | `#0c1c33` | 侧边栏纯色底 |
| `--navy2` | `#173050` | AI banner 头、对账确认框等深底 |
| `--navy3` | `#1e3d63` | 深底衍生 |

### 语义色（状态 / 图表分类）
| 语义 | 变量 | 值 | 用途 |
|---|---|---|---|
| 正向 / 上升 | `--teal` | `#0d9488` | KPI 同比上升、结果、正向状态、折线面积图主色 |
| 正向·浅 | `--teal-50` | `#ecfdf7` | 正向状态底 |
| 负向 / 风险 | `--red` | `#dc2626` | 下降、高风险行、超支、损失 |
| 负向·浅 | `--red-50` | `#fef2f2` | 风险 hover 底 |
| 预警 | `--amber` | `#d97706` | 进度预警、成本、投资现金流、账龄 l3 |
| 预警·浅 | `--amber-50` | `#fffbeb` | 预警状态底 |
| 强调 / 第三类数据 | `--purple` | `#6d28d9` | 融资现金流、紫罗兰状态、图表第 5 类 |

> ⚠️ **涨跌配色约定（重要）**：本财务云项目采用 **teal=上升/正向，red=下降/负向**（国际惯例），**不是** A 股「红涨绿跌」。所有 KPI 同比/环比、风险、图表必须沿用此语义，禁止混用两套涨跌色。
> 衍生浅色：`--teal-100 #caf0e4`、`--red-100 #fee2e2`、`--amber-100 #fef3c7`。

### 文字色阶
| 变量 | 值 | 用途 |
|---|---|---|
| `--ink` | `#101827` | 主文字、标题、数值 |
| `--ink-2` | `#364153` | 次级文字 |
| `--muted` | `#647289` | 辅助说明、表头、坐标轴标签 |
| `--muted-2` | `#94a0b5` | 单位、占位、最弱文字 |

### 表面与边框
| 变量 | 值 | 用途 |
|---|---|---|
| `--bg` | `#f4f6f9` | 页面底色 |
| `--panel` | `#ffffff` | 卡片/面板底 |
| `--line` | `#e4e8ef` | 主边框、分割线 |
| `--line-2` | `#f2f4f8` | 次级边框、斑马纹、轨道底 |

### 阴影（暖灰底调，绝不纯黑）
| 变量 | 值 |
|---|---|
| `--e1` | `0 1px 2px rgba(12,28,51,.03)` |
| `--e2` / `--shadow` | `0 1px 4px rgba(12,28,51,.05), 0 1px 2px rgba(12,28,51,.04)` |
| `--e3` / `--shadow-md` | `0 4px 12px rgba(12,28,51,.05), 0 2px 4px rgba(12,28,51,.04)` |
| `--e4` / `--shadow-lg` | `0 8px 24px rgba(12,28,51,.07), 0 4px 8px rgba(12,28,51,.04)` |

### 图表分类色板（categorical palette）
饼图/柱状图等多序列场景，按序取以下纯色（与 `metric-dot`、状态色一致）：
`--blue #2968e8` → `--teal #0d9488` → `--amber #d97706` → `--red #dc2626` → `--purple #6d28d9`。
次级/对比柱可用浅蓝 `#60a5fa`、`#bfdbfe`。第 6 类起不引入新色相，复用或降透明度。

**固定业务映射（写图表时勿改）**：
- 现金流：经营=`blue`，投资=`amber`，筹资=`purple`
- 账龄：l1=`blue`，l2=`#60a5fa`，l3=`amber`，l4=`red`
- 瀑布：收入=`blue`，成本=`amber`，损失=`red`，结果=`teal`
- 借贷方：借=`blue`，贷=`amber`

---

## Typography

- **字体族**
  - 无衬线：`--font-sans: 'IBM Plex Sans', 'PingFang SC', 'Microsoft YaHei', system-ui, -apple-system, sans-serif`（权重 400/500/600/700）
  - 等宽（仅数值）：`--font-mono: 'IBM Plex Mono', 'SF Mono', 'Cascadia Code', 'Consolas', monospace`
- **数值规则**：所有金额、百分比、KPI 数字使用 `font-mono` + `font-variant-numeric: tabular-nums` + `letter-spacing: -0.02em`。中文单位（元/万/%）回落到 `PingFang SC`/`Microsoft YaHei`，`13px / 500 / muted-2`，不跟主数字等大。
- **字号阶梯**
  | 元素 | 字号 / 字重 | 备注 |
  |---|---|---|
  | 页面标题 h1 | `22px / 700`，`letter-spacing: -0.3px` | `.page-header h1` |
  | 面板标题 h2 | `14px / 600` | `.panel-title h2` |
  | 眉标 eyebrow | `12px / 500`，`muted` | 页面副标题 |
  | KPI 主数值 | `26px / 700`（Boss 总览 `28px`） | `.metric-card > strong` |
  | KPI 标签 | `12px / 500`，`muted` | `.metric-head` |
  | 状态徽章 | `11px / 500` | `.status` |
  | 表头 | `11px / 600`，`muted`，`letter-spacing: .3px` | 吸顶 sticky |
  | 正文 / 单元格 | `13px` 基准 | |
- **渲染质感**：`body` 开启 `-webkit-font-smoothing: antialiased` 与 `text-rendering: optimizeLegibility`；`::selection` 用 `rgba(41,104,232,.15)`。

---

## Radius

语义化四级圆角，**禁止新增层级**（旧别名 `--r-sm/--r-md/--r-lg` 仅用于向后兼容）。

| 变量 | 值 | 适用 |
|---|---|---|
| `--r-item` | `4px` | 状态徽章、小标签、进度条、导航子项、焦点环 |
| `--r-control` | `6px` | 按钮、输入框/下拉、图标按钮、导航项、日期胶囊 |
| `--r-card` | `10px` | 面板、卡片、metric-card、上传区、AI banner |
| `--r-modal` | `14px` | 抽屉、弹窗、AI 浮层 |

图表圆角：柱状图顶部 `3–4px`，饼图扇区 `borderRadius: 3px` + `borderColor:#fff; borderWidth:2`。

---

## Layout

- **应用骨架**：`sidebar（深底固定） + topbar（白底 60px） + content` 的网格布局。
- **侧边栏**：`--navy` 纯色底；品牌区 `padding: 26px 14px 18px`；导航组标题 `10px / 600 / #556b85 / letter-spacing .6px`；导航项高 `42px`、`--r-control`；**激活态** = `blue` 纯色底 + 白色左侧指示条（3px）；AI 高亮项用 `blue-50` 浅底 + 呼吸光。
- **顶栏**：白底 `60px`，`border-bottom: 1px solid --line`，含面包屑 + 日期胶囊 + 图标按钮 + 头像；图标按钮 `34×34`、`--r-control`。
- **内容区**：`padding: 24px 32px 48px`（`--space-lg --space-xl`），`max-width: 1440px` 居中；子元素统一 `v4FadeIn .2s` 入场（无级联）。
- **栅格节奏**：主间距 `--space-md (16px)` 为网格 `gap` 基准（`--rhythm`）。常用布局：
  - KPI：`repeat(auto-fit, minmax(200px,1fr))`
  - 双栏：`.two-columns` 1fr 1fr
  - 预算页：`.budget-layout` `1.5fr 1fr`（宽+窄非等分布局）
  - Boss 总览：`.boss-bento` 12 列网格，按 `span 5/6/7` 组合（趋势 7 / 风险 5 / 瀑布 5 / 现金 7 / 排名 6+6）
- **响应式断点**
  - `≤1200px`：KPI 网格回流，双栏转单列
  - `≤860px`：骨架转单列、顶栏换行、内容 `padding: 16px 14px`、Bento 全 `1fr`
- **打印**：隐藏 sidebar/topbar/AI 浮层，内容铺满。

---

## Components

通用约定：容器默认 `--panel` 白底 + `1px solid --line` + `--shadow`（e2），hover 仅提升 `box-shadow`→`--shadow-md` 并微调 `border-color`，**不位移**；`border-radius: --r-card`。

- **Panel 面板**：`--r-card` + 细边框 + 轻阴影；标题 `h2 14px/600` + 副标 `12px muted`。
- **Metric Card 指标卡**：白底卡，`padding: 18px 20px`；顶部标签（muted）+ 主数值（26px mono）+ 右上 `metric-dot`（8px 圆点，按语义色）；无左侧彩条；hover 仅阴影/边框，`:active` 浅底 + 蓝边。
- **Buttons 按钮**
  - `.primary`：`--blue` 纯色底、无渐变、无阴影；hover `--blue-600`；`:active` `scale(.98)`
  - `.secondary`：白底 + `--line` 边 + `ink-2` 字；hover 浅灰底
  - `.text-btn`：蓝字、`--r-item`；hover `--blue-50` 底
- **Status 状态徽章**：`--r-item`、`11px/500`、`padding: 3px 8px`；按语义色配 `*-50` 浅底 + 对应深字（red/amber/teal/blue/purple/gray）。
- **Data Table 表格**：表头 `sticky` 吸顶、`#f8fafc` 底 + 下边线；行 hover `#f4f8ff`；偶数行斑马 `#fafbfd`；高风险行 hover 显左侧 `3px red` 指示条。
- **Form 控件**：`--r-control`；focus 时 `border-color:--blue` + `box-shadow: 0 0 0 3px rgba(41,104,232,.1)`，无 outline。
- **Drawer / Overlay 抽屉遮罩**：遮罩 `rgba(12,28,51,.4)` + `blur(2px)`；抽屉右侧开、`--r-modal` 左圆角、`v4FadeIn .2s` 入场。
- **Toast**：深底 `#1f2937`、`--r-md`、`font-size 13px`；`role="alert"` 供屏幕阅读器。
- **AI 模块**：浮层 FAB `blue` 纯色（`--r-control`），无紫罗兰渐变/脉冲；`ai-overview-banner` 用 `--navy2` 深底；聊天头像 user=`blue`、assistant=`navy2`；Tab 激活下划线纯 `blue`。
- **Progress 进度条**：轨道 `--line-2`、`--r-item`；填充 `blue`，`.warn`=`amber`，`.over`=`red`；宽度过渡 `0.4s --ease`。
- **Tabs（产销/预算）**：`.ps-tabs` 浅底胶囊 `--r-card`，激活项白底 + `blue` 字 + 轻阴影。
- **Skeleton 骨架屏**：加载态用 `#e5e7eb` 块 + `skPulse 1.5s` 脉冲；卡片 `borderRadius:8` 对齐 `--r-card`。
- **Empty / Spinner**：空状态图标 `48px`、`--r-card`、`--line-2` 底；Spinner `24px`、`border-top:--blue`、`spin .7s linear`。

---

## Animation

- **缓动**：`--ease: cubic-bezier(.4,0,.2,1)`（标准）、`--ease-out: cubic-bezier(0,0,.2,1)`；过渡时长 `--transition-fast 120ms` / `--transition-base 180ms` / `--transition-slow 250ms`。**禁止弹性/回弹缓动**。
- **入场**：`v4FadeIn`（仅 opacity 0→1，`.2s`），无位移、无级联 stagger。
- **Hover 微交互**：仅 `box-shadow` / `border-color` / `background` 变化；**默认不加 `translateY` / `scale`**（例外：按钮 `:active` 用 `scale(.98)`；`.role-card` hover 用 `translateY(-2px)`）。
- **图表动画**：`animationDuration: 400`、`animationEasing: 'cubicOut'`；tooltip `border-radius:8 + box-shadow`。
- **持续动效（克制）**：`subtleGlow`（AI 图标呼吸，3s）、`v4Pulse`（AI 脉冲点，2s）、`workflowPulse`（审批当前步呼吸光圈，2s）、`skPulse`（骨架，1.5s）、`spin`（加载，.7s linear）。均低透明度、慢节奏。
- **可访问性**：`@media (prefers-reduced-motion: reduce)` 下所有动画/过渡降至 `.01ms`；焦点环 `:focus-visible` 统一 `2px --blue` + `offset 2px`。

---

## Do Not

1. **不复用渐变**：品牌、按钮、AI 面板、进度条全部纯色。仅折线面积图的填充可用极淡同色线性渐变（`rgba(13,148,136,.12→0)`），其余禁止 gradient。
2. **不在 hover 上加位移/缩放**：卡片 hover 只动阴影与边框；按钮仅 `:active` 用 `scale(.98)`；除 `.role-card` 外不要 `translateY`。
3. **不引入弹性缓动**：只用 `cubic-bezier(.4,0,.2,1)` 系列，禁止 spring / back。
4. **不混用涨跌配色**：全站统一 teal=升/正向、red=降/负向；**禁止套用 A 股「红涨绿跌」**，避免与现有语义冲突。
5. **图表不多彩渐变/发光**：饼图扇区 `borderColor:#fff; borderWidth:2`、柱状图纯色 + 顶部小圆角；tooltip 白底细边，禁止阴影发光。
6. **不新增字体**：仅 `IBM Plex Sans`（UI）+ `IBM Plex Mono`（数值）+ 中文系统回落；数值一律 `mono + tabular-nums`，禁止用衬线或装饰字体。
7. **不破坏布局约束**：内容 `max-width:1440px` 居中、栅格 `gap` 基准 `16px`；不擅自改 sidebar 宽度 / topbar 高度（60px）/ 内容 padding。
8. **不新增圆角层级**：只用 `4 / 6 / 10 / 14` 四级（`--r-item/--r-control/--r-card/--r-modal`）。
9. **不忽略焦点可见性**：任何可交互元素 `:focus-visible` 必须显示 `2px --blue` 焦点环，禁止 `outline:none` 后不补偿。
10. **不写死令牌色值**（图表构造器除外）：业务/样式中颜色一律引用 CSS 变量，便于全局换肤与迭代。

---

### 迭代记录
- 2026-07-23 初版 v5：依据 `src/design-refresh.css`（设计系统 v5）、`src/charts/options.ts`、`src/components/*` 提炼，覆盖 Color / Typography / Radius / Layout / Components / Animation / Do Not 七节。
