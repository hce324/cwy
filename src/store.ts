// 全局状态管理（Zustand）
// 将原 Home 组件中的 useState 全局状态与交互动作抽离到独立 store，
// 保证页面展示内容、布局与交互逻辑完全不变，仅替换状态管理的底层实现。
//
// 结构：store.ts 组合两个清晰分离的切片——
//   · src/store/ui.ts     —— UI/界面瞬时状态
//   · src/store/data.ts   —— 业务领域数据（角色/风险/任务/阈值）
// 对外仍导出统一的 useAppStore，调用方无需感知切片边界。
import { create } from 'zustand';
import { createUISlice } from './store/ui';
import { createDataSlice, initialRisks } from './store/data';
import type { AppState, Role, RiskItem, DrawerState } from './store/types';

export type { Role, RiskItem, DrawerState };
export { initialRisks };

export const useAppStore = create<AppState>()((...a) => ({
  ...createUISlice(...a),
  ...createDataSlice(...a)
}));
