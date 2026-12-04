import { Router } from 'express'
import { fail } from '../errors.js'
import { File } from '../models.js'

const router = Router()

router.get('/:id', async (req, res) => {
  const file = await File.findById(String(req.params.id).slice(0, 64)).lean()
  if (!file) fail(404, 'الصورة مش موجودة')
  const data = Buffer.from(file.data.buffer ?? file.data)
  res.set({
    'Content-Type': file.contentType,
    'Content-Length': data.length,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox"
  })
  res.end(data)
})

export default router
