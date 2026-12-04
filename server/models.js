import { randomBytes } from 'node:crypto'
import mongoose, { Schema, Types } from 'mongoose'

const { model, models } = mongoose

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    fullname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phoneEnc: { type: String },
    gender: { type: Number, enum: [0, 1], default: 0 },
    role: { type: Number, enum: [0, 1], default: 1 },
    profileimage: { type: String }
  },
  { timestamps: true }
)

const messageSchema = new Schema(
  {
    content: { type: String, trim: true, maxlength: 1000 },
    images: { type: [String], default: [] },
    to: { type: Types.ObjectId, ref: 'users', required: true, index: true }
  },
  { timestamps: true }
)

const fileSchema = new Schema(
  {
    _id: { type: String, default: () => randomBytes(18).toString('base64url') },
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    owner: { type: Types.ObjectId }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

const sessionSchema = new Schema({
  userId: { type: Types.ObjectId, required: true, index: true },
  jti: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
})

const throttleSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, index: { expires: 0 } }
})

const settingSchema = new Schema({
  _id: String,
  value: String
})

export const User = models.users || model('users', userSchema)
export const Message = models.messages || model('messages', messageSchema)
export const File = models.files || model('files', fileSchema)
export const Session = models.sessions || model('sessions', sessionSchema)
export const Throttle = models.throttles || model('throttles', throttleSchema)
export const Setting = models.settings || model('settings', settingSchema)
