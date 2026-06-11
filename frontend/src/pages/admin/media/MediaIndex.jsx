import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Trash2, Copy, Check } from 'lucide-react';
import { mediaService } from '@/services/mediaService';
import { getErrorMessage } from '@/utils/helpers';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

function MediaCard({ media, onDelete, onCopy }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(media.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onCopy?.();
  };

  return (
    <div className="media-card">
      <div className="media-thumb">
        {media.mime_type.startsWith('image/') ? (
          <img src={media.url} alt={media.alt_text || media.original_filename} loading="lazy" />
        ) : (
          <div className="media-file-icon">📄</div>
        )}
      </div>
      <div className="media-info">
        <span className="media-name" title={media.original_filename}>{media.original_filename}</span>
        <span className="media-size">{(media.size / 1024).toFixed(1)} KB</span>
      </div>
      <div className="media-actions">
        <button className="action-btn" onClick={handleCopy} title="Copy URL">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
        <button className="action-btn danger" onClick={() => onDelete(media.id)} title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export default function MediaIndex() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState(null);
  const fileRef = useRef(null);

  const fetchMedia = useCallback(() => {
    setLoading(true);
    mediaService.list({ page, per_page: 24 }).then(setResult).finally(() => setLoading(false));
  }, [page]);

  useEffect(() => { fetchMedia(); }, [fetchMedia]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    setUploading(true);
    try {
      await Promise.all(files.map((f) => mediaService.upload(f)));
      toast.success(`${files.length} file(s) uploaded.`);
      fetchMedia();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setUploading(false);
      fileRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    try {
      await mediaService.delete(deleteId);
      toast.success('Media deleted.');
      fetchMedia();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="admin-page">
      <div className="page-header">
        <h1>Media Library</h1>
        <button
          className="btn btn-primary"
          onClick={() => fileRef.current.click()}
          disabled={uploading}
        >
          <Upload size={16} /> {uploading ? 'Uploading…' : 'Upload Files'}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          style={{ display: 'none' }}
          onChange={handleUpload}
        />
      </div>

      {/* Drop zone hint */}
      <div
        className="upload-dropzone"
        onClick={() => fileRef.current.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const files = Array.from(e.dataTransfer.files);
          if (files.length) handleUpload({ target: { files } });
        }}
      >
        <Upload size={32} />
        <span>Click or drag files here to upload</span>
      </div>

      {loading ? <Spinner /> : (
        result?.data?.length === 0 ? (
          <div className="empty-state">No media uploaded yet.</div>
        ) : (
          <>
            <div className="media-grid">
              {result.data.map((m) => (
                <MediaCard key={m.id} media={m} onDelete={setDeleteId} />
              ))}
            </div>
            <Pagination meta={result.meta} onPageChange={setPage} />
          </>
        )
      )}

      <ConfirmDialog
        open={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Media"
        message="Delete this file permanently? This may break posts using it."
      />
    </div>
  );
}
