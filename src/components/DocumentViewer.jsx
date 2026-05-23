export default function DocumentViewer({ doc, onClose }) {
  function renderContent() {
    if (doc.file_type?.includes('pdf')) {
      return (
        <iframe
          src={doc.file_url + '#toolbar=1'}
          title={doc.title}
          style={{ width: '100%', height: '100%', border: 'none' }}
        />
      )
    }
    if (doc.file_type?.includes('image')) {
      return (
        <div className="viewer-img-wrap">
          <img src={doc.file_url} alt={doc.title} />
        </div>
      )
    }
    // Word, text và các loại khác — link tải xuống
    return (
      <div className="viewer-fallback">
        <span>📄</span>
        <p>Định dạng này không thể xem trực tiếp.</p>
        <a href={doc.file_url} download target="_blank" rel="noreferrer" className="btn-primary">
          Tải xuống để xem
        </a>
      </div>
    )
  }

  return (
    <div className="viewer-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="viewer-modal">
        <div className="viewer-header">
          <h3>{doc.title}</h3>
          <button className="viewer-close" onClick={onClose}>✕</button>
        </div>
        <div className="viewer-body">
          {renderContent()}
        </div>
      </div>
    </div>
  )
}
