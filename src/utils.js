export const fileUrl = (id) => (id ? `/api/files/${id}` : null)

const MAX_BYTES = 1.8 * 1024 * 1024

function toBlob(canvas, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('مش قادر أجهز الصورة'))), 'image/jpeg', quality)
  )
}

async function loadImage(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file)
    } catch {
      /* نجرب الطريقة التانية */
    }
  }
  const url = URL.createObjectURL(file)
  try {
    return await new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => reject(new Error('مش قادر أقرأ الصورة دي، جرب صورة JPG أو PNG'))
      img.src = url
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

// بتصغّر الصورة قبل الرفع عشان تعدي حد حجم الطلب في Vercel
export async function compressImage(file, { maxSide = 1280, quality = 0.82 } = {}) {
  if (!file?.type?.startsWith('image/')) throw new Error('الملف لازم يكون صورة')
  const img = await loadImage(file)
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(img.width * scale))
  canvas.height = Math.max(1, Math.round(img.height * scale))
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

  let q = quality
  let blob = await toBlob(canvas, q)
  while (blob.size > MAX_BYTES && q > 0.4) {
    q -= 0.1
    blob = await toBlob(canvas, q)
  }
  if (blob.size > MAX_BYTES) throw new Error('الصورة كبيرة أوي، اختار صورة أصغر')
  return new File([blob], 'image.jpg', { type: 'image/jpeg' })
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let done = false
    try {
      done = document.execCommand('copy')
    } catch {
      done = false
    }
    area.remove()
    return done
  }
}

const rtf = new Intl.RelativeTimeFormat('ar-EG', { numeric: 'auto' })
export function timeAgo(date) {
  const diff = (new Date(date).getTime() - Date.now()) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return 'دلوقتي'
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  if (abs < 7 * 86400) return rtf.format(Math.round(diff / 86400), 'day')
  return new Date(date).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })
}

export const profileLink = (username) => `${window.location.origin}/u/${username}`
