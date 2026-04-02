import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-animalpenalty-dist-raw',
      configureServer(server) {
        const distDir = path.resolve(process.cwd(), 'AnimalPenalty', 'dist')

        server.middlewares.use('/AnimalPenalty/dist/', (req, res, next) => {
          if (!req.url) return next()
          if (!fs.existsSync(distDir)) return next()

          const safeUrl = req.url.split('?')[0] || '/'
          const rawPath = safeUrl === '/' ? '/index.html' : safeUrl
          const normalized = path.posix.normalize(rawPath)
          const targetPath = path.resolve(distDir, '.' + normalized)

          if (!targetPath.startsWith(distDir)) return next()
          if (!fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) return next()

          const ext = path.extname(targetPath).toLowerCase()
          const contentType = ext === '.html'
            ? 'text/html; charset=utf-8'
            : ext === '.js'
              ? 'application/javascript; charset=utf-8'
              : ext === '.css'
                ? 'text/css; charset=utf-8'
                : ext === '.json'
                  ? 'application/json; charset=utf-8'
                  : ext === '.svg'
                    ? 'image/svg+xml'
                    : ext === '.png'
                      ? 'image/png'
                      : ext === '.jpg' || ext === '.jpeg'
                        ? 'image/jpeg'
                        : ext === '.gif'
                          ? 'image/gif'
                          : ext === '.woff2'
                            ? 'font/woff2'
                            : 'application/octet-stream'

          try {
            const data = fs.readFileSync(targetPath)
            res.statusCode = 200
            res.setHeader('Content-Type', contentType)
            res.setHeader('Cache-Control', 'no-cache')
            res.end(data)
          } catch {
            next()
          }
        })
      }
    }
  ],
  server: {
    host: true,
    port: 5173
  },
  preview: {
    host: true,
    port: 4173
  }
})
