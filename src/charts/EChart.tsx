import React, { useRef, useEffect } from 'react';
// 按需引入：仅注册用到的 chart 类型与组件，替代全量 `import * as echarts from 'echarts'`
import * as echarts from 'echarts/core';
import { PieChart, LineChart, BarChart } from 'echarts/charts';
import { TitleComponent, TooltipComponent, GridComponent, LegendComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([PieChart, LineChart, BarChart, TitleComponent, TooltipComponent, GridComponent, LegendComponent, CanvasRenderer]);

export type { ECharts } from 'echarts/core';

// 通用 ECharts 容器：负责初始化、按需 setOption、自适应尺寸与销毁。
export function EChart({
  option,
  style,
  className
}: {
  option: Record<string, unknown>;
  style?: React.CSSProperties;
  className?: string;
}) {
  const elRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!elRef.current) return;
    const chart = echarts.init(elRef.current);
    chartRef.current = chart;
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(elRef.current);
    return () => {
      ro.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option, true);
  }, [option]);

  return React.createElement('div', { ref: elRef, className, style });
}
