import { useEffect, useState, useRef } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import DocumentViewer from '../components/DocumentViewer'

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const [docs, setDocs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [search, setSearch] = useState('')
  const [viewDoc, setViewDoc] = useState(null)
  const [tab, setTab] = useState('mine') // 'mine' | 'shared'
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef()

  useEffect(() => { fetchDocs() }, [tab])

  async function fetchDocs() {
    setLoading(true)
    let query = supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (tab === 'mine') query = query.eq('owner_id', user.id)
    else query = query.neq('owner_id', user.id).eq('is_public', true)

    const { data, error } = await query
    if (!error) setDocs(data || [])
    setLoading(false)
  }

  async function handleUpload(file) {
    if (!file) return
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword', 'image/png', 'image/jpeg', 'text/plain']
    if (!allowed.includes(file.type)) {
      alert('Chỉ hỗ trợ PDF, Word, ảnh và text.')
      return
    }
    if (file.size > 20 * 1024 * 1024) {
      alert('File tối đa 20MB.')
      return
    }

    setUploading(true)
    setUploadProgress(10)
    const ext = file.name.split('.').pop()
    const path = `${user.id}/${Date.now()}.${ext}`

    const { error: storageErr } = await supabase.storage
      .from('documents')
      .upload(path, file)

    if (storageErr) { alert('Lỗi upload: ' + storageErr.message); setUploading(false); return }
    setUploadProgress(70)

    const { data: { publicUrl } } = supabase.storage.from('documents').getPublicUrl(path)

    const { error: dbErr } = await supabase.from('documents').insert({
      title: file.name,
      file_url: publicUrl,
      file_path: path,
      file_type: file.type,
      file_size: file.size,
      owner_id: user.id,
      is_public: false,
    })

    setUploadProgress(100)
    if (!dbErr) fetchDocs()
    else alert('Lỗi lưu thông tin: ' + dbErr.message)
    setTimeout(() => { setUploading(false); setUploadProgress(0) }, 600)
  }

  async function deleteDoc(doc) {
    if (!confirm(`Xoá "${doc.title}"?`)) return
    await supabase.storage.from('documents').remove([doc.file_path])
    await supabase.from('documents').delete().eq('id', doc.id)
    fetchDocs()
  }

  async function togglePublic(doc) {
    await supabase.from('documents').update({ is_public: !doc.is_public }).eq('id', doc.id)
    fetchDocs()
  }

  const filtered = docs.filter(d => d.title.toLowerCase().includes(search.toLowerCase()))

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1024 / 1024).toFixed(1) + ' MB'
  }

  function fileIcon(type) {
    if (type?.includes('pdf')) return '📄'
    if (type?.includes('word')) return '📝'
    if (type?.includes('image')) return '🖼️'
    return '📃'
  }

  function formatDate(str) {
    return new Date(str).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
  }

  return (
    <div className="dash">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <svg width="28" height="28" viewBox="0 0 36 36" fill="none">
            <rect width="36" height="36" rx="10" fill="#1a1a2e"/>
            <path d="M9 10h12a5 5 0 010 10H9V10z" fill="#e94560"/>
            <path d="M9 20h14a3 3 0 010 6H9v-6z" fill="#e9456099"/>
          </svg>
          <span>DocShare</span>
        </div>

        <nav>
          <button className={tab === 'mine' ? 'nav-item active' : 'nav-item'} onClick={() => setTab('mine')}>
            <span>📁</span> Tài liệu của tôi
          </button>
          <button className={tab === 'shared' ? 'nav-item active' : 'nav-item'} onClick={() => setTab('shared')}>
            <span>🌐</span> Tài liệu công khai
          </button>
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">{user?.email?.[0]?.toUpperCase()}</div>
          <div className="user-info">
            <span className="user-name">{user?.user_metadata?.full_name || 'Người dùng'}</span>
            <span className="user-email">{user?.email}</span>
          </div>
          <button className="sign-out" onClick={signOut} title="Đăng xuất">↩</button>
        </div>
      </aside>

      {/* Main */}
      <main className="main">
        <header className="topbar">
          <h2>{tab === 'mine' ? 'Tài liệu của tôi' : 'Tài liệu công khai'}</h2>
          <div className="topbar-right">
            <div className="search-wrap">
              <span>🔍</span>
              <input placeholder="Tìm kiếm..." value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            {tab === 'mine' && (
              <button className="btn-upload" onClick={() => fileRef.current?.click()}>
                + Tải lên
              </button>
            )}
          </div>
        </header>

        {/* Drop zone */}
        {tab === 'mine' && (
          <div
            className={`drop-zone ${dragOver ? 'active' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files[0]) }}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" hidden
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.txt"
              onChange={e => handleUpload(e.target.files[0])} />
            {uploading ? (
              <div className="upload-progress">
                <div className="progress-bar"><div style={{ width: uploadProgress + '%' }} /></div>
                <span>Đang tải lên... {uploadProgress}%</span>
              </div>
            ) : (
              <>
                <span className="drop-icon">☁️</span>
                <p>Kéo thả file vào đây hoặc <strong>click để chọn</strong></p>
                <small>PDF, Word, ảnh, text — tối đa 20MB</small>
              </>
            )}
          </div>
        )}

        {/* Danh sách */}
        {loading ? (
          <div className="empty-state">Đang tải...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <span>📭</span>
            <p>{search ? 'Không tìm thấy tài liệu nào.' : 'Chưa có tài liệu. Hãy tải lên file đầu tiên!'}</p>
          </div>
        ) : (
          <div className="doc-grid">
            {filtered.map(doc => (
              <div key={doc.id} className="doc-card">
                <div className="doc-icon">{fileIcon(doc.file_type)}</div>
                <div className="doc-info">
                  <h3 title={doc.title}>{doc.title}</h3>
                  <span>{formatSize(doc.file_size)} · {formatDate(doc.created_at)}</span>
                </div>
                <div className="doc-actions">
                  <button className="act-btn view" onClick={() => setViewDoc(doc)} title="Xem">👁</button>
                  <a className="act-btn dl" href={doc.file_url} download target="_blank" rel="noreferrer" title="Tải xuống">⬇</a>
                  {tab === 'mine' && (
                    <>
                      <button
                        className={`act-btn pub ${doc.is_public ? 'on' : ''}`}
                        onClick={() => togglePublic(doc)}
                        title={doc.is_public ? 'Đang công khai — click để ẩn' : 'Đang riêng tư — click để công khai'}
                      >{doc.is_public ? '🌐' : '🔒'}</button>
                      <button className="act-btn del" onClick={() => deleteDoc(doc)} title="Xoá">🗑</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Document Viewer */}
      {viewDoc && <DocumentViewer doc={viewDoc} onClose={() => setViewDoc(null)} />}
    </div>
  )
}
