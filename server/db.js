import mongoose from 'mongoose'
import { HttpError } from './errors.js'
import { User, Message, File, Session, Throttle, Setting } from './models.js'

const state = (globalThis.__sarahaMongo ||= { promise: null })

const getUri = () => process.env.MONGODB_URI || process.env.MONGO_URI || process.env.db_url

async function open() {
  const uri = getUri()
  if (!uri) throw new HttpError(500, 'متغير MONGODB_URI مش متضاف في Environment Variables')

  await mongoose.connect(uri, {
    bufferCommands: false,
    maxPoolSize: 5,
    serverSelectionTimeoutMS: 8000
  })
  // يتأكد إن الـ unique indexes موجودة قبل أول كتابة
  await Promise.all([User, Message, File, Session, Throttle, Setting].map((m) => m.init()))
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1 && state.promise) return state.promise
  if (!state.promise || mongoose.connection.readyState === 0) {
    state.promise = open().catch((e) => {
      state.promise = null
      throw e
    })
  }
  return state.promise
}
