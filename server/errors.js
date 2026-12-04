export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const fail = (status, message, details) => {
  throw new HttpError(status, message, details)
}

const send = (res, status, msg, extra = {}) => res.status(status).json({ msg, status, ...extra })

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  if (err instanceof HttpError) {
    return send(res, err.status, err.message, err.details ? { ERROptions: err.details } : {})
  }
  if (err?.type === 'entity.parse.failed') return send(res, 400, 'البيانات المبعوتة مش صالحة')
  if (err?.type === 'entity.too.large') return send(res, 413, 'حجم البيانات كبير')
  if (err?.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') return send(res, 413, 'الصورة كبيرة، الحد الأقصى 2MB')
    return send(res, 400, 'مشكلة في رفع الملف')
  }
  if (err?.name === 'TokenExpiredError') return send(res, 401, 'الجلسة انتهت، سجل دخول تاني')
  if (err?.name === 'JsonWebTokenError' || err?.name === 'NotBeforeError') {
    return send(res, 401, 'التوكن مش صالح')
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0]
    const label = field === 'email' ? 'الإيميل' : field === 'username' ? 'اسم المستخدم' : 'القيمة'
    return send(res, 409, `${label} مستخدم قبل كده`)
  }
  if (err?.name === 'CastError') return send(res, 400, 'المعرّف مش صالح')
  if (/^Mongo|^Mongoose/.test(err?.name || '')) {
    console.error('[db]', err)
    return send(res, 503, 'مش قادر أتصل بقاعدة البيانات، حاول بعد شوية')
  }

  console.error('[server]', err)
  return send(res, 500, 'حصل خطأ في السيرفر')
}
