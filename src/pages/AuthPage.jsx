import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('login') // 'login' | 'register'
  const [form, setForm] = useState({ email: '', password: '', fullName: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { error } = mode === 'login'
        ? await signIn(form.email, form.password)
        : await signUp(form.email, form.password, form.fullName)
      if (error) setError(error.message)
    } catch {
      setError('Có lỗi xảy ra, vui lòng thử lại.')
    }
    setLoading(false)
  }

  return (
    <div className="auth-bg">
      <div className="auth-card">
        <div className="auth-logo">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="10" fill="#1a1a2e"/>
            <path d="M9 10h12a5 5 0 010 10H9V10z" fill="#e94560"/>
            <path d="M9 20h14a3 3 0 010 6H9v-6z" fill="#e9456099"/>
          </svg>
          <span>DocShare</span>
        </div>

        <h1>{mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản'}</h1>
        <p className="auth-sub">
          {mode === 'login'
            ? 'Đăng nhập để tiếp tục quản lý tài liệu'
            : 'Bắt đầu chia sẻ tài liệu miễn phí'}
        </p>

        <form onSubmit={handle}>
          {mode === 'register' && (
            <div className="field">
              <label>Họ và tên</label>
              <input
                type="text" placeholder="Nguyễn Văn A" required
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
              />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input
              type="email" placeholder="email@example.com" required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Mật khẩu</label>
            <input
              type="password" placeholder="••••••••" required minLength={6}
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'}
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
            {mode === 'login' ? ' Đăng ký' : ' Đăng nhập'}
          </button>
        </p>
      </div>
    </div>
  )
}
