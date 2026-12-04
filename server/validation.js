import { z } from 'zod'
import { fail } from './errors.js'

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {})
  if (!result.success) {
    const issues = result.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
    fail(400, issues[0]?.message || 'بيانات غير صالحة', issues)
  }
  req.body = result.data
  next()
}

const lower = z.string().trim().toLowerCase()

export const signupSchema = z.object({
  fullname: z.string().trim().min(2, 'الاسم لازم حرفين على الأقل').max(50, 'الاسم طويل (الحد 50 حرف)'),
  username: lower.regex(/^[a-z0-9_.]{3,20}$/, 'اسم المستخدم من 3 لـ 20 حرف إنجليزي أو أرقام أو _ .'),
  email: lower.pipe(z.email('الإيميل مش صحيح')),
  password: z
    .string('الباسورد مطلوب')
    .min(8, 'الباسورد لازم 8 حروف على الأقل')
    .max(72, 'الباسورد طويل (الحد 72 حرف)'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9]{10,15}$/, 'رقم الموبايل مش صحيح')
    .optional(),
  gender: z.union([z.literal(0), z.literal(1)]).optional()
})

export const loginSchema = z.object({
  iden: lower.min(1, 'اكتب الإيميل أو اسم المستخدم'),
  password: z.string('الباسورد مطلوب').min(1, 'الباسورد مطلوب').max(200)
})

export const messageSchema = z.object({
  to: z.string().trim().min(1, 'المستلم مطلوب').max(64),
  content: z.string().trim().max(1000, 'الرسالة طويلة (الحد 1000 حرف)').optional()
})
