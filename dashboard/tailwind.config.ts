import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';

type Scale = Record<'50' | '100' | '200' | '300' | '400' | '500' | '600' | '700' | '800' | '900' | '950', string>;

/**
 * 浅色主题：组件里的类名仍按深色界面书写（text-red-300、bg-red-950/20 …），
 * 这里把色阶翻转过来。500–700 用于实心按钮和徽标，保持原值。
 */
const light = (c: Scale): Scale => ({
  50: c[950], 100: c[900], 200: c[900], 300: c[800], 400: c[700],
  500: c[600], 600: c[600], 700: c[700],
  800: c[200], 900: c[100], 950: c[50],
});

/** 中性色按用途取值：900 是卡片底，700/600 是边框，500 以下是文字 */
const neutral: Scale = {
  50: '#0c111d', 100: '#101828', 200: '#1d2939', 300: '#344054', 400: '#475467',
  500: '#667085', 600: '#c3cad5', 700: '#e4e7ec', 800: '#f7f8fa', 900: '#ffffff', 950: '#f9fafb',
};

/** 原来并存的橙、天蓝、紫、青统一为一个主色 */
const accent = light(colors.blue);

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      textColor: { slate: { 600: '#667085' } },
      colors: {
        slate: neutral,
        blue: accent, orange: accent, sky: accent, violet: accent, cyan: accent,
        red: light(colors.red),
        green: light(colors.green),
        emerald: light(colors.emerald),
        yellow: light(colors.amber),
        amber: light(colors.amber),
        purple: light(colors.purple),
        brand: {
          50: '#f0fdf4',
          500: '#22c55e',
          600: '#16a34a',
          900: '#14532d',
        },
      },
      keyframes: {
        shimmer: {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.5s infinite',
      },
    },
  },
  plugins: [],
};

export default config;
