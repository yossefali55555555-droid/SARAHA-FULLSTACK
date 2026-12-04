import { fileUrl } from '../utils.js'

export default function Avatar({ user, size = 40 }) {
  const initial = (user?.fullname || user?.username || '؟').trim().charAt(0)
  const src = fileUrl(user?.profileimage)
  return (
    <span className="avatar" style={{ '--size': `${size}px` }}>
      {src ? <img src={src} alt="" /> : <span aria-hidden="true">{initial}</span>}
    </span>
  )
}
