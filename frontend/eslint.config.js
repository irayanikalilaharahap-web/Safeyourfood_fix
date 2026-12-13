import js from '@eslint/js'
import globals from 'globals'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    // Skrip berjalan di Node, bukan di browser
    files: ['scripts/**/*.mjs', 'vite.config.js'],
    languageOptions: { globals: globals.node },
  },
])
