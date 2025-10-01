export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#eff6ff',
                    100: '#dbeafe',
                    500: '#3b82f6',
                    600: '#2563eb',
                    700: '#1d4ed8',
                    900: '#1e3a8a',
                },
                security: {
                    low: '#10b981',
                    medium: '#f59e0b',
                    high: '#ef4444',
                    critical: '#dc2626',
                },
                dashboard: {
                    bg: '#0f172a',
                    panel: '#1e293b',
                    border: '#334155',
                    text: '#f1f5f9',
                    muted: '#64748b',
                }
            },
            fontFamily: {
                mono: ['Monaco', 'Menlo', 'Ubuntu Mono', 'monospace'],
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'bounce-slow': 'bounce 2s infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
            },
            keyframes: {
                glow: {
                    '0%': { boxShadow: '0 0 5px rgb(59 130 246 / 0.5)' },
                    '100%': { boxShadow: '0 0 20px rgb(59 130 246 / 0.8), 0 0 30px rgb(59 130 246 / 0.4)' }
                }
            }
        },
    },
    plugins: [],
};
//# sourceMappingURL=tailwind.config.js.map