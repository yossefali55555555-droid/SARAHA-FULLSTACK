import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import jwt from 'jsonwebtoken'
import { randomUUID } from 'node:crypto'
import { Session, Setting } from './models.js'

const ACCESS_TTL = '30m'
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000

// الأسرار بتتولد مرة واحدة وتتخزن في الداتابيز، فمفيش غير MONGODB_URI في الـ env
let secretsPromise
export function getSecrets() {
  secretsPromise ||= (async () => {
    const read = async () => {
      const doc = await Setting.findById('secrets').lean()
      return doc ? JSON.parse(doc.value) : null
    }
    const existing = await read()
    if (existing) return existing

    const fresh = {
      access: randomBytes(48).toString('hex'),
      refresh: randomBytes(48).toString('hex'),
      enc: randomBytes(32).toString('hex')
    }
    try {
      await Setting.updateOne(
        { _id: 'secrets' },
        { $setOnInsert: { value: JSON.stringify(fresh) } },
        { upsert: true }
      )
    } catch (e) {
      if (e?.code !== 11000) throw e
    }
    return (await read()) || fresh
  })().catch((e) => {
    secretsPromise = undefined
    throw e
  })
  return secretsPromise
}

export async function issueTokens(userId) {
  const secrets = await getSecrets()
  const jti = randomUUID()
  const payload = { _id: String(userId) }
  const access = jwt.sign(payload, secrets.access, { expiresIn: ACCESS_TTL, jwtid: jti })
  const refresh = jwt.sign(payload, secrets.refresh, { expiresIn: '7d', jwtid: jti })
  await Session.create({ userId, jti, expiresAt: new Date(Date.now() + REFRESH_TTL_MS) })
  return { access, refresh }
}

export async function verifyToken(token, type) {
  const secrets = await getSecrets()
  return jwt.verify(token, type === 'refresh' ? secrets.refresh : secrets.access)
}

export async function encryptText(text) {
  const { enc } = await getSecrets()
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', Buffer.from(enc, 'hex'), iv)
  const body = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()])
  return [iv, cipher.getAuthTag(), body].map((b) => b.toString('hex')).join(':')
}

export async function decryptText(value) {
  if (!value) return null
  try {
    const { enc } = await getSecrets()
    const [iv, tag, body] = value.split(':').map((h) => Buffer.from(h, 'hex'))
    const decipher = createDecipheriv('aes-256-gcm', Buffer.from(enc, 'hex'), iv)
    decipher.setAuthTag(tag)
    return Buffer.concat([decipher.update(body), decipher.final()]).toString('utf8')
  } catch {
    return null
  }
}
