import { Router } from 'express'
import mongoose from 'mongoose'
import { fail } from '../errors.js'
import { auth } from '../auth.js'
import { File, Message, User } from '../models.js'
import { memoryUpload, saveImage } from '../upload.js'
import { messageSchema, validate } from '../validation.js'

const router = Router()
const ok = (res, data, msg = 'تم') => res.json({ msg, status: 200, data })

// الرسالة مجهولة: مفيش أي بيانات عن المرسل بتتخزن
router.post('/send', memoryUpload.single('images'), validate(messageSchema), async (req, res) => {
  const { to } = req.body
  const content = req.body.content?.replace(/\r\n?/g, '\n')
  if (!content && !req.file) fail(400, 'اكتب رسالة أو ضيف صورة')

  const target = mongoose.isValidObjectId(to)
    ? await User.findById(to).lean()
    : await User.findOne({ username: to.toLowerCase() }).lean()
  if (!target) fail(404, 'المستخدم ده مش موجود')

  const images = req.file ? [await saveImage(req.file)] : []
  await Message.create({ to: target._id, content: content || undefined, images })
  ok(res, null, 'الرسالة اتبعتت')
})

router.get('/getmessages', auth, async (req, res) => {
  const messages = await Message.find({ to: req.user._id }).sort({ createdAt: -1 }).limit(200).lean()
  ok(res, messages)
})

router.delete('/:id', auth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) fail(400, 'المعرّف مش صالح')
  const message = await Message.findOneAndDelete({ _id: req.params.id, to: req.user._id })
  if (!message) fail(404, 'الرسالة مش موجودة')
  if (message.images?.length) await File.deleteMany({ _id: { $in: message.images } })
  ok(res, null, 'تم حذف الرسالة')
})

export default router
