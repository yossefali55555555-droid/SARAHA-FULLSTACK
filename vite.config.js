import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// في التطوير: الـ API بيشتغل جوا نفس سيرفر Vite، فأمر واحد (npm run dev) يكفي
function devApi(env) {
  return {
    name: 'saraha-dev-api',
    configureServer(server) {
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api')) return next()
        try {
          const { default: app } = await server.ssrLoadModule('/server/app.js')
          app(req, res, next)
        } catch (e) {
          next(e)
        }
      })
    }
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), devApi(loadEnv(mode, process.cwd(), ''))]
}))
