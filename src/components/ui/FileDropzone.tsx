import { useRef, useState, type DragEvent } from 'react';
import { FileText, ImageIcon, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { cn, formatFileSize, toUploadedFile } from '../../lib/format';
import type { UploadedFile } from '../../types/oasis';
import { Tooltip } from './Tooltip';

interface FileDropzoneProps {
  value?: UploadedFile;
  onChange: (file: UploadedFile | undefined) => void;
  accept?: string;
  maxSizeMb?: number;
  label?: string;
  hint?: string;
  compact?: boolean;
  invalid?: boolean;
}

export function FileDropzone({
  value,
  onChange,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSizeMb = 5,
  label = 'Drag & drop a file here, or click to browse',
  hint = 'PDF, JPG or PNG · up to 5 MB',
  compact,
  invalid,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string>();

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    const acceptedExt = accept.split(',').map((a) => a.trim().toLowerCase());
    const ext = `.${file.name.split('.').pop()?.toLowerCase()}`;
    if (!acceptedExt.includes(ext)) {
      setError(`Unsupported file type (${ext}). Allowed: ${accept}`);
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`File is too large (${formatFileSize(file.size)}). Max ${maxSizeMb} MB.`);
      return;
    }
    setError(undefined);
    onChange(toUploadedFile(file));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      className="hidden"
      onChange={(e) => {
        handleFiles(e.target.files);
        e.target.value = '';
      }}
    />
  );

  if (value) {
    const isImage = value.type.startsWith('image/');
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-3">
        {input}
        {value.previewUrl ? (
          <img src={value.previewUrl} alt="" className="size-12 shrink-0 rounded-lg object-cover ring-1 ring-emerald-200" />
        ) : (
          <div className="grid size-12 shrink-0 place-items-center rounded-lg bg-white text-emerald-600 ring-1 ring-emerald-200">
            {isImage ? <ImageIcon className="size-5" /> : <FileText className="size-5" />}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-800">{value.name}</p>
          <p className="text-xs text-slate-500">{formatFileSize(value.size)} · ready to submit</p>
        </div>
        <Tooltip content="Replace file" labelOnly>
          <button type="button" onClick={() => inputRef.current?.click()} className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-navy-700" aria-label="Replace file">
            <RefreshCw className="size-4" />
          </button>
        </Tooltip>
        <Tooltip content="Remove file" labelOnly>
          <button type="button" onClick={() => onChange(undefined)} className="rounded-lg p-2 text-slate-500 hover:bg-white hover:text-rose-600" aria-label="Remove file">
            <Trash2 className="size-4" />
          </button>
        </Tooltip>
      </div>
    );
  }

  return (
    <div>
      {input}
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors',
          compact ? 'gap-1 px-4 py-4' : 'gap-2 px-6 py-8',
          dragging ? 'border-navy-500 bg-navy-50' : invalid ? 'border-rose-300 bg-rose-50/40' : 'border-slate-300 bg-slate-50/60 hover:border-navy-400 hover:bg-navy-50/50',
        )}
      >
        <div className={cn('grid place-items-center rounded-xl bg-white text-navy-600 shadow-sm ring-1 ring-slate-200', compact ? 'size-8' : 'size-11')}>
          <UploadCloud className={compact ? 'size-4' : 'size-5'} />
        </div>
        <p className="text-sm font-semibold text-slate-700">{label}</p>
        <p className="text-xs text-slate-500">{hint}</p>
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
