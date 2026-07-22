// 全局状态类型定义与共享工具
// 将 UI 状态（视图/抽屉/Toast…）与数据状态（角色/风险/任务…）在类型层面清晰分离。
import type { StoreApi } from 'zustand';

// 同时支持「值」与「(prev)=>next」的 setter 签名，兼容从 useState 机械迁移的调用点
export type Setter<T> = (v: T | ((prev: T) => T)) => void;

export type Role = '财务负责人' | '财务专员' | '出纳' | 'HR负责人' | 'HR专员';

export type DrawerState =
  | null
  | { type: 'collect'; id: string }
  | { type: 'payment'; id: string }
  | { type: 'risk'; id: string }
  | { type: 'diagnosis'; id: string };

export interface RiskItem {
  id: number;
  type: string;
  title: string;
  desc: string;
  owner: string;
  time: string;
  level: string;
}

// ── UI 切片：与界面呈现相关的瞬时状态 ──
export interface UISlice {
  view: string;
  setView: Setter<string>;
  presentationMode: boolean;
  setPresentationMode: Setter<boolean>;
  workbenchExpanded: boolean;
  setWorkbenchExpanded: Setter<boolean>;
  finModuleExpanded: boolean;
  setFinModuleExpanded: Setter<boolean>;
  drawer: DrawerState;
  setDrawer: Setter<DrawerState>;
  toast: string;
  setToast: Setter<string>;
  aiFloatOpen: boolean;
  setAiFloatOpen: Setter<boolean>;
  hrModuleExpanded: boolean;
  setHrModuleExpanded: Setter<boolean>;
}

// ── 数据切片：业务领域数据 ──
export interface DataSlice {
  role: Role;
  setRole: Setter<Role>;
  done: number[];
  setDone: Setter<number[]>;
  risks: RiskItem[];
  setRisks: Setter<RiskItem[]>;
  autoApproveThreshold: number;
  setAutoApproveThreshold: Setter<number>;
}

export interface AppState extends UISlice, DataSlice {}

// 通用 setter 工厂：在切片中内联构造兼容「值/函数」两种写法的更新器
export function makeSetter<T>(set: StoreApi<AppState>['setState'], get: StoreApi<AppState>['getState'], key: keyof AppState): Setter<T> {
  return (v: T | ((prev: T) => T)) =>
    set({ [key]: typeof v === 'function' ? (v as (prev: T) => T)(get()[key] as T) : v } as Partial<AppState>);
}
