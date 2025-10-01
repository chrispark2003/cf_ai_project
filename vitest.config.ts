import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'miniflare',
    environmentOptions: {
      bindings: {
        // Mock Cloudflare bindings for testing
        SECURITY_AGENT: 'DurableObjectNamespace',
        AI: 'Ai',
        VECTORIZE: 'VectorizeIndex',
        SESSIONS: 'KVNamespace'
      },
      // Enable experimental features for Workers testing
      compatibilityDate: '2024-09-29',
      compatibilityFlags: ['nodejs_compat']
    },
    setupFiles: ['./test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/**',
        'dist/**',
        'test/**',
        '**/*.d.ts'
      ]
    }
  },
  resolve: {
    alias: {
      '@': new URL('./src', import.meta.url).pathname
    }
  }
});