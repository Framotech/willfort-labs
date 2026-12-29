'use client';

import { useState } from 'react';
import { UploadCloud } from 'lucide-react';

interface AdminMediaUploadProps {
  label?: string;
  namespace: string;
  accept?: string;
  onUploaded: (url: string, mimeType: string) => void;
}

export default function AdminMediaUpload({
  label = 'Upload media',
  namespace,
  accept = 'image/png,image/jpeg,image/webp,image/gif,video/mp4',
  onUploaded,
}: AdminMediaUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const uploadFile = (file: File) => {
    setUploading(true);
    setProgress(0);
    setError(null);

    const data = new FormData();
    data.append('file', file);
    data.append('namespace', namespace);

    const request = new XMLHttpRequest();
    request.open('POST', '/api/media/upload');
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    request.onload = () => {
      setUploading(false);
      setDragging(false);
      if (request.status >= 200 && request.status < 300) {
        try {
          const media = JSON.parse(request.responseText) as { url: string; mimeType: string };
          onUploaded(media.url, media.mimeType);
          return;
        } catch {
          setError('Unexpected response from media service.');
          return;
        }
      }
      try {
        const errBody = JSON.parse(request.responseText) as { error?: string };
        setError(errBody.error || `Upload failed (HTTP ${request.status}).`);
      } catch {
        setError(`Upload failed (HTTP ${request.status}).`);
      }
    };
    request.onerror = () => {
      setUploading(false);
      setDragging(false);
      setError('Network error while uploading media.');
    };
    request.send(data);
  };

  return (
    <div>
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files?.[0];
          if (file) uploadFile(file);
        }}
        className={`block cursor-pointer rounded-xl border border-dashed p-3.5 transition-colors ${
          dragging
            ? 'border-[var(--accent)] bg-[var(--accent-tint)]'
            : 'border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)]'
        }`}
      >
        <input
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) uploadFile(file);
          }}
        />
        <div className="flex items-center gap-2.5">
          <UploadCloud className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div>
            <span className="block font-mono text-[10px] font-semibold tracking-[0.12em] text-[var(--ink-muted)] uppercase">
              {label}
            </span>
            <span className="block text-xs text-[var(--ink-secondary)]">
              Drop a file here or choose from device (images &le; 5 MB, MP4 &le; 25 MB).
            </span>
          </div>
        </div>
        {uploading && (
          <div className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-canvas)]">
              <div
                className="h-full bg-[var(--accent)] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="mt-1.5 block font-mono text-[10px] text-[var(--ink-muted)]">
              Uploading {progress}%
            </span>
          </div>
        )}
      </label>
      {error && (
        <p
          role="alert"
          className="mt-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-500"
        >
          {error}
        </p>
      )}
    </div>
  );
}
