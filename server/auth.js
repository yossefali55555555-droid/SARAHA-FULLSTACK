import { fail } from './errors.js'
import { Session, User } from './models.js'
import { verifyToken } from './security.js'

export async function resolveSession(header, type = 'access') {
  if (!header || !header.startsWith('Bearer ')) fail(401, 'لازم تسجل دخول الأول')
  const payload = await verifyToken(header.slice(7).trim(), type)
  if (!payload.jti || !payload._id) fail(401, 'التوكن مش صالح')

  const session = await Session.findOne({ userId: payload._id, jti: payload.jti }).lean()
  if (!session) fail(401, 'أنت مسجل خروج، سجل دخول تاني')

  const user = await User.findById(payload._id)
  if (!user) fail(401, 'المستخدم مش موجود')
  return { user, jti: payload.jti }
}

export const auth = async (req, res, next) => {
  const { user, jti } = await resolveSession(req.headers.authorization)
  req.user = user
  req.jti = jti
  next()
}
