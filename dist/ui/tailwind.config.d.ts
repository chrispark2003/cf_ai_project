declare const _default: {
    content: string[];
    theme: {
        extend: {
            colors: {
                primary: {
                    50: string;
                    100: string;
                    500: string;
                    600: string;
                    700: string;
                    900: string;
                };
                security: {
                    low: string;
                    medium: string;
                    high: string;
                    critical: string;
                };
                dashboard: {
                    bg: string;
                    panel: string;
                    border: string;
                    text: string;
                    muted: string;
                };
            };
            fontFamily: {
                mono: [string, string, string, string];
            };
            animation: {
                'pulse-slow': string;
                'bounce-slow': string;
                glow: string;
            };
            keyframes: {
                glow: {
                    '0%': {
                        boxShadow: string;
                    };
                    '100%': {
                        boxShadow: string;
                    };
                };
            };
        };
    };
    plugins: never[];
};
export default _default;
//# sourceMappingURL=tailwind.config.d.ts.map