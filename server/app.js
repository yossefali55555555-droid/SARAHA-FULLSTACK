import express from 'express'
import { connectDB } from './db.js'
import { errorHandler } from './errors.js'
import userRouter from './routes/user.js'
import messageRouter from './routes/message.js'
import filesRouter from './routes/files.js'

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', true)

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' })
  next()
})
app.use(express.json({ limit: '100kb' }))

// Express 5 بيمسك أخطاء الـ async لوحده ويبعتها لـ errorHandler
app.use('/api', async (req, res, next) => {
  await connectDB()
  next()
})

app.get('/api/health', (req, res) => res.json({ ok: true }))
app.use('/api/user', userRouter)
app.use('/api/message', messageRouter)
app.use('/api/files', filesRouter)
app.use('/api', (req, res) => res.status(404).json({ msg: 'المسار مش موجود', status: 404 }))

app.use(errorHandler)

export default app
