import multer from 'multer'
import { fail } from './errors.js'
import { File } from './models.js'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024

// الصور بتتخزن في الداتابيز لأن Vercel مالوش هارد دائم
export const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 10 }
})

// بيتأكد من نوع الصورة من محتوى الملف نفسه مش من اللي العميل قاله
function sniff(buf) {
  if (buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (buf.subarray(0, 4).toString('latin1') === 'GIF8') return 'image/gif'
  if (buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP') {
    return 'image/webp'
  }
  return null
}

export async function saveImage(file, owner) {
  const contentType = sniff(file.buffer)
  if (!contentType) fail(400, 'الملف لازم يكون صورة (JPG / PNG / WEBP / GIF)')
  const doc = await File.create({ data: file.buffer, contentType, owner })
  return doc._id
}
