import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { assistant } from './assistant'

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', 'OPENAI_')
  return {
    plugins: [react(), {
      name:'standalone-animals',
      transformIndexHtml: {
        order:'pre',
        handler(html) {
          if(mode!=='animals') return html
          return html.replace('/src/main.tsx','/src/animalEntry.tsx')
            .replace('MusicLens | AI Music Insights','MusicLens | 你是哪只音乐动物？')
            .replace('Private, local rankings from Spotify Extended Streaming History.','12 道选择题，遇见你的音乐动物。')
        }
      }
    }, {
      name: 'musiclens-local-api',
      configureServer(server) {
        server.middlewares.use('/api/musiclens', assistant(env.OPENAI_API_KEY, env.OPENAI_MODEL))
      }
    }],
    build: { sourcemap: false },
  }
})
