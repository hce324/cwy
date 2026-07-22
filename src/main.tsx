import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider, App as AntApp, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { Home } from './legacy';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SkipLink } from './components/SkipLink';
import { DashboardSkeleton } from './components/Skeleton';
import './global.css';
import './design-refresh.css';

// 主题令牌 v4 — Professional Authority 设计系统
// Swiss Modernism × 金融终端：克制配色、收紧圆角、移除发光/渐变
const themeConfig = {
  token: {
    colorPrimary: '#2563eb',
    colorInfo: '#2563eb',
    colorSuccess: '#0d9488',
    colorWarning: '#d97706',
    colorError: '#dc2626',
    colorText: '#111827',
    colorTextSecondary: '#6b7280',
    colorTextTertiary: '#9ca3af',
    colorBorder: '#e5e7eb',
    colorBorderSecondary: '#f3f4f6',
    borderRadius: 6,
    borderRadiusLG: 8,
    borderRadiusSM: 4,
    fontSize: 14,
    fontSizeLG: 16,
    fontSizeHeading1: 24,
    fontSizeHeading2: 20,
    fontSizeHeading3: 16,
    lineWidth: 1,
    controlHeight: 36,
    controlHeightLG: 42,
    controlHeightSM: 28,
    wireframe: false,
    motionUnit: 0.12,
    fontFamily: '"Microsoft YaHei","PingFang SC",-apple-system,"Segoe UI",Arial,sans-serif'
  },
  components: {
    Button: {
      borderRadius: 6,
      controlHeight: 36,
      primaryShadow: 'none',
      fontWeight: 600,
      defaultShadow: 'none'
    },
    Card: {
      borderRadiusLG: 8,
      boxShadowTertiary: '0 1px 3px rgba(0,0,0,.06)'
    },
    Drawer: {
      borderRadiusLG: 8
    },
    Table: {
      borderRadius: 8,
      headerBg: '#f9fafb',
      headerColor: '#6b7280',
      rowHoverBg: '#f9fafb'
    },
    Modal: {
      borderRadiusLG: 8
    },
    Segmented: {
      borderRadius: 6
    },
    Input: {
      borderRadius: 6,
      controlHeight: 36
    },
    Select: {
      borderRadius: 6,
      controlHeight: 36
    },
    DatePicker: {
      borderRadius: 6
    }
  },
  algorithm: theme.defaultAlgorithm
};

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN} theme={themeConfig}>
      <AntApp>
        <SkipLink />
        <ErrorBoundary>
          <Suspense fallback={<DashboardSkeleton />}>
            <Home />
          </Suspense>
        </ErrorBoundary>
      </AntApp>
    </ConfigProvider>
  </React.StrictMode>
);
