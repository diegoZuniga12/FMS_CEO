import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['pruebas/**/*.test.ts'],
    environment: 'node',
    testTimeout: 60_000,
    restoreMocks: true,
    unstubGlobals: true,
    coverage: { include: ['src/juego/**/*.js', 'src/mundo/**/*.ts'], exclude: ['src/juego/datos/**', 'src/mundo/datos/**'], reporter: ['text'] },
  },
})
