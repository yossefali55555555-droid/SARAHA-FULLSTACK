import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { fail } from '../errors.js'
import { auth, resolveSession } from '../auth.js'
import { File, Session, Throttle, User } from '../models.js'
import { decryptText, encryptText, getSecrets, issueTokens } from '../security.js'
import { memoryUpload, saveImage } from '../upload.js'
import { loginSchema, signupSchema, validate } from '../validation.js'

const router = Router()

// hash جاهز عشان وقت الرد يفضل ثابت حتى لو المستخدم مش موجود
const DUMMY_HASH = '$2b$10$ZeFESpW6.pV4XxmeTQVguOC.NJiyDiC52T9jbK/1nTuCTuaH7yi.a'

const MAX_FAILS = 5
const WINDOW_MS = 15 * 60 * 1000

const ok = (res, data, msg = 'تم') => res.json({ msg, status: 200, data })

async function publicUser(user) {
  return {
    _id: user._id,
    username: user.username,
    fullname: user.fullname,
    email: user.email,
    phone: await decryptText(user.phoneEnc),
    gender: user.gender,
    profileimage: user.profileimage || null,
    createdAt: user.createdAt
  }
}

router.post('/create', validate(signupSchema), async (req, res) => {
  const { fullname, username, email, password, phone, gender } = req.body
  const exists = await User.findOne({ $or: [{ email }, { username }] }).lean()
  if (exists) fail(409, exists.username === username ? 'اسم المستخدم مستخدم قبل كده' : 'الإيميل مستخدم قبل كده')

  const user = await User.create({
    fullname,
    username,
    email,
    gender,
    password: await bcrypt.hash(password, 10),
    phoneEnc: phone ? await encryptText(phone) : undefined
  })
  const tokens = await issueTokens(user._id)
  res.status(201).json({ msg: 'تم إنشاء الحساب', status: 201, data: { ...tokens, user: await publicUser(user) } })
})

router.post('/login', validate(loginSchema), async (req, res) => {
  const { iden, password } = req.body
  const ip = String(req.headers['x-forwarded-for'] || req.ip || '').split(',')[0].trim()
  const key = `login:${iden}:${ip}`

  const attempts = await Throttle.findOne({ key }).lean()
  if (attempts && attempts.count >= MAX_FAILS) {
    const mins = Math.max(1, Math.ceil((attempts.expiresAt - Date.now()) / 60000))
    fail(429, `محاولات كتير غلط، جرب تاني بعد ${mins} دقيقة`)
  }

  const user = await User.findOne({ $or: [{ email: iden }, { username: iden }] })
  const match = await bcrypt.compare(password, user?.password || DUMMY_HASH)
  if (!user || !match) {
    try {
      await Throttle.updateOne(
        { key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date(Date.now() + WINDOW_MS) } },
        { upsert: true }
      )
    } catch (e) {
      if (e?.code !== 11000) throw e
    }
    fail(401, 'بيانات الدخول غلط')
  }

  await Throttle.deleteOne({ key })
  const tokens = await issueTokens(user._id)
  ok(res, { ...tokens, user: await publicUser(user) }, 'تم تسجيل الدخول')
})

router.get('/me', auth, async (req, res) => {
  ok(res, await publicUser(req.user))
})

router.get('/refreshtoken', async (req, res) => {
  const { user, jti } = await resolveSession(req.headers.authorization, 'refresh')
  const secrets = await getSecrets()
  const access = jwt.sign({ _id: String(user._id) }, secrets.access, { expiresIn: '30m', jwtid: jti })
  ok(res, { access })
})

router.get('/profile/:username', async (req, res) => {
  const user = await User.findOne({ username: String(req.params.username).toLowerCase() }).lean()
  if (!user) fail(404, 'المستخدم ده مش موجود')
  ok(res, {
    _id: user._id,
    username: user.username,
    fullname: user.fullname,
    profileimage: user.profileimage || null
  })
})

router.post('/upload', auth, memoryUpload.single('image'), async (req, res) => {
  if (!req.file) fail(400, 'اختار صورة الأول')
  const id = await saveImage(req.file, req.user._id)
  const old = req.user.profileimage
  req.user.profileimage = id
  await req.user.save()
  if (old) await File.deleteOne({ _id: old, owner: req.user._id })
  ok(res, { profileimage: id }, 'تم تغيير الصورة')
})

router.post('/logout', auth, async (req, res) => {
  await Session.deleteOne({ userId: req.user._id, jti: req.jti })
  ok(res, null, 'تم تسجيل الخروج')
})

router.post('/logoutall', auth, async (req, res) => {
  await Session.deleteMany({ userId: req.user._id })
  ok(res, null, 'تم تسجيل الخروج من كل الأجهزة')
})

export default router
