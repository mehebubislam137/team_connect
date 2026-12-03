import { useEffect, useRef } from 'react'
import { useWorkspace } from '../context/WorkspaceContext'

export default function FilesPage() {
  const { files, addFile, deleteFile } = useWorkspace()
  const objectUrls = useRef(new Set())

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const handleFileUpload = (event) => {
    const selectedFile = event.target.files?.[0]

    if (!selectedFile) return

    const fileUrl = URL.createObjectURL(selectedFile)
    objectUrls.current.add(fileUrl)

    addFile({
      file_name: selectedFile.name,
      file_url: fileUrl,
    })

    event.target.value = ''
  }

  return (
    <div className="page-section">
      <div className="section-header">
        <h2>Shared Files &amp; Inspection Reports</h2>
        <label className="primary-btn upload-btn">
          Upload file
          <input type="file" onChange={handleFileUpload} />
        </label>
      </div>

      <div className="table-card panel-card">
        {files.length === 0 ? (
          <div style={{ padding: '20px' }}>
            <div className="empty-state">
              <strong>No files uploaded yet</strong>
              <span>Attach maintenance photos, floor plans, or repair logs using the upload button.</span>
            </div>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>File Name</th>
                <th>Uploader</th>
                <th>Upload Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {files.map((file) => (
                <tr key={file.id}>
                  <td>{file.file_name}</td>
                  <td>{file.uploader}</td>
                  <td>{file.created_at}</td>
                  <td className="file-actions">
                    {file.file_url ? (
                      <>
                        <a href={file.file_url} className="link-btn" target="_blank" rel="noreferrer">
                          Open
                        </a>
                        <a href={file.file_url} className="link-btn" download={file.file_name}>
                          Download
                        </a>
                      </>
                    ) : (
                      <span className="file-unavailable">Saved in session history</span>
                    )}
                    <button
                      type="button"
                      className="link-btn"
                      style={{ marginLeft: '12px', color: 'var(--status-rejected)' }}
                      onClick={() => deleteFile(file.id)}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
