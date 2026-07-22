// 统一 SVG 图标系统（Lucide 风格线性图标）
// 所有图标使用 24x24 viewBox、currentColor 描边，视觉粗细与圆角一致，
// 通过 name 语义化引用，替换原先的文字/符号图标。
import React from 'react';

export type IconName =
  | 'dashboard' | 'briefcase' | 'sparkles' | 'wallet' | 'coins-in' | 'coins-out'
  | 'factory' | 'pie' | 'trending' | 'calendar-check' | 'alert' | 'upload'
  | 'users' | 'database' | 'shield' | 'search' | 'bell' | 'help' | 'settings'
  | 'chevron-down' | 'check' | 'building' | 'close';

const PATHS: Record<IconName, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.6" />
      <rect x="14" y="3" width="7" height="5" rx="1.6" />
      <rect x="14" y="12" width="7" height="9" rx="1.6" />
      <rect x="3" y="16" width="7" height="5" rx="1.6" />
    </>
  ),
  briefcase: (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2.5" />
      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
    </>
  ),
  sparkles: (
    <>
      <path d="M12 3.5 13.8 8.7 19 10.5l-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8L12 3.5Z" />
      <path d="M18.5 14.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2Z" />
      <path d="M5.5 15.5l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6.6-1.6Z" />
    </>
  ),
  wallet: (
    <>
      <path d="M19 7H6a2 2 0 0 1-2-2 2 2 0 0 1 2-2h12v4" />
      <path d="M4 5v14a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6" />
      <circle cx="16" cy="14.5" r="1.1" fill="currentColor" stroke="none" />
    </>
  ),
  'coins-in': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9M8.4 12.4l3.6 3.6 3.6-3.6" />
    </>
  ),
  'coins-out': (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16.5v-9M8.4 11.6 12 8l3.6 3.6" />
    </>
  ),
  factory: (
    <>
      <path d="M2.5 20.5a2 2 0 0 0 2 2h15a2 2 0 0 0 2-2v-12l-6.5 4.5v-4.5l-6.5 4.5V5a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v15.5Z" />
      <path d="M7 18.5h1M12 18.5h1M17 18.5h1" />
    </>
  ),
  pie: (
    <>
      <path d="M21.2 15.9A10 10 0 1 1 8.1 2.8" />
      <path d="M22 12A10 10 0 0 0 12 2v10h10Z" />
    </>
  ),
  trending: (
    <>
      <path d="M22 7l-8.5 8.5-5-5L2 17" />
      <path d="M16 7h6v6" />
    </>
  ),
  'calendar-check': (
    <>
      <rect x="3" y="4.5" width="18" height="17" rx="2.5" />
      <path d="M16 2.5v4M8 2.5v4M3 10.5h18" />
      <path d="m9 16 2 2 4-4" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 3.8 1.9 18a2 2 0 0 0 1.7 3h16.8a2 2 0 0 0 1.7-3L13.7 3.8a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4.5M12 17.5h.01" />
    </>
  ),
  upload: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m17 8-5-5-5 5M12 3v12" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  database: (
    <>
      <ellipse cx="12" cy="5" rx="8.5" ry="3" />
      <path d="M3.5 5v14c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3V5" />
      <path d="M3.5 12c0 1.7 3.8 3 8.5 3s8.5-1.3 8.5-3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-3.6 8-10V5.2L12 2 4 5.2V12c0 6.4 8 10 8 10Z" />
      <path d="m9 11.6 2 2 4-4.2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.4-4.4" />
    </>
  ),
  bell: (
    <>
      <path d="M6 8.5a6 6 0 0 1 12 0c0 6.5 2.7 8.5 2.7 8.5H3.3S6 15 6 8.5" />
      <path d="M10.4 20.5a1.9 1.9 0 0 0 3.2 0" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.2 9a2.9 2.9 0 0 1 5.7 1c0 1.9-2.9 2.6-2.9 4M12 17.5h.01" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.08a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.08a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.03Z" />
    </>
  ),
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M9 21v-3.5a1.5 1.5 0 0 1 1.5-1.5h3a1.5 1.5 0 0 1 1.5 1.5V21" />
      <path d="M8 7h1.5M8 10.5h1.5M14.5 7H16M14.5 10.5H16M11.2 7h1.6M11.2 10.5h1.6" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

export interface IconProps {
  name: IconName | string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 16, className, strokeWidth = 1.8 }: IconProps) {
  const node = (PATHS as Record<string, React.ReactNode>)[name] ?? PATHS.dashboard;
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {node}
    </svg>
  );
}
