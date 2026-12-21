import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['wechat/quiz.js', 'wechat/animalStories.js', 'dist/', 'dist-animals/', 'node_modules/', 'Claude Code version/', '.ui-backups/', 'apk-iteration/android/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['wechat/**/*.js', '*-wechat.cjs'],
    languageOptions: { globals: { ...globals.node, Page: 'readonly', App: 'readonly', wx: 'readonly' } },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-expressions': 'off',
    },
  },
)
