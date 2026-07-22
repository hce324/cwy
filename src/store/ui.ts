// UI 切片：界面呈现相关的瞬时状态（当前视图、抽屉、Toast、展开态、汇报模式、AI 浮窗）
// 与数据状态分离，便于独立测试与维护。
import type { StateCreator } from 'zustand';
import type { AppState, UISlice } from './types';
import { makeSetter } from './types';

export const createUISlice: StateCreator<AppState, [], [], UISlice> = (set, get) => ({
  view: 'overview',
  setView: makeSetter<string>(set, get, 'view'),

  presentationMode: false,
  setPresentationMode: makeSetter<boolean>(set, get, 'presentationMode'),

  workbenchExpanded: true,
  setWorkbenchExpanded: makeSetter<boolean>(set, get, 'workbenchExpanded'),

  finModuleExpanded: true,
  setFinModuleExpanded: makeSetter<boolean>(set, get, 'finModuleExpanded'),

  drawer: null,
  setDrawer: makeSetter<AppState['drawer']>(set, get, 'drawer'),

  toast: '',
  setToast: makeSetter<string>(set, get, 'toast'),

  aiFloatOpen: false,
  setAiFloatOpen: makeSetter<boolean>(set, get, 'aiFloatOpen'),

  hrModuleExpanded: true,
  setHrModuleExpanded: makeSetter<boolean>(set, get, 'hrModuleExpanded')
});
