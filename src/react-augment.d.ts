// 兼容层：原始代码大量使用 React.createElement 且组件缺少显式 Props 类型，
// 这里为 createElement 追加一个宽松重载，使其接受任意 props/children，
// 从而在不逐处标注类型的前提下通过 TypeScript 编译（不改变任何运行时行为）。
import 'react';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export function createElement(type: any, props?: any, ...children: any[]): any;
}
