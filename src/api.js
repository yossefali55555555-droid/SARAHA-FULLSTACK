const KEY = 'saraha.tokens'
let memory = null

export const tokens = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || memory
    } catch {
      return memory
    }
  },
  set(value) {
    memory = value
    try {
      localStorage.setItem(KEY, JSON.stringify(value))
    } catch {
      /* التخزين مقفول: هنكمل بالذاكرة لحد ما الصفحة تتقفل */
    }
  },
  clear() {
    memory = null
    try {
      localStorage.removeItem(KEY)
    } catch {
      /* ignore */
    }
  }
}

export class ApiError extends Error {
  constructor(message, status = 0, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

async function parse(res) {
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

let refreshing = null

async function refreshAccess() {
  const current = tokens.get()
  if (!current?.refresh) throw new ApiError('الجلسة انتهت، سجل دخول تاني', 401)
  const res = await fetch('/api/user/refreshtoken', { headers: { Authorization: `Bearer ${current.refresh}` } })
  const body = await parse(res)
  if (!res.ok || !body?.data?.access) {
    tokens.clear()
    window.dispatchEvent(new Event('saraha:logout'))
    throw new ApiError('الجلسة انتهت، سجل دخول تاني', 401)
  }
  tokens.set({ ...current, access: body.data.access })
}

export async function request(path, { method = 'GET', json, form, auth = true } = {}, retried = false) {
  const headers = {}
  let body
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(json)
  } else if (form) {
    body = form
  }
  if (auth) {
    const t = tokens.get()
    if (t?.access) headers.Authorization = `Bearer ${t.access}`
  }

  let res
  try {
    res = await fetch(`/api${path}`, { method, headers, body })
  } catch {
    throw new ApiError('مفيش اتصال بالإنترنت، جرب تاني', 0)
  }
  const data = await parse(res)

  if (res.status === 401 && auth && !retried && tokens.get()?.refresh) {
    refreshing ||= refreshAccess().finally(() => {
      refreshing = null
    })
    await refreshing
    return request(path, { method, json, form, auth }, true)
  }
  if (!res.ok) {
    throw new ApiError(data?.msg || 'حصل خطأ غير متوقع، جرب تاني', res.status, data?.ERROptions)
  }
  return data
}
