import { useEffect, useState } from 'react';
import { Download, FileCode2, X } from 'lucide-react';
import type { PhpSourceFile } from '../types/phone';

interface PhpExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PhpExportModal({ isOpen, onClose }: PhpExportModalProps) {
  const [files, setFiles] = useState<PhpSourceFile[]>([]);
  const [activePath, setActivePath] = useState<string>('index.php');

  useEffect(() => {
    if (isOpen && files.length === 0) {
      fetch('/api/php-files')
        .then((r) => r.json())
        .then((d) => {
          const list = (d.files || []) as PhpSourceFile[];
          setFiles(list);
          if (list.length > 0) {
            setActivePath(list[0].path);
          }
        })
        .catch(() => {});
    }
  }, [isOpen, files.length]);

  if (!isOpen) return null;

  const activeFile = files.find((f) => f.path === activePath) || files[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="php-export-title"
    >
      <div className="w-full max-w-5xl h-[85vh] flex flex-col bg-white rounded-xl border border-[#E5E5E0] shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E5E0] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="php-export-title" className="text-lg font-semibold text-zinc-950">
              PHP / MySQL / JavaScript / HTML & CSS Source Bundle
            </h2>
            <p className="text-xs text-zinc-500">
              Complete self-hostable LAMP/XAMPP implementation of the Meridian Mobile phone sales system.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href="/api/export-php"
              download="meridian-mobile-php.zip"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#18181B] text-white text-xs font-medium hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Download ZIP Package
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PHP source viewer"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] text-zinc-600 hover:text-zinc-950"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-12">
          <aside className="md:col-span-4 lg:col-span-3 border-b md:border-b-0 md:border-r border-[#E5E5E0] bg-[#F7F7F5] p-3 overflow-y-auto space-y-1">
            {files.map((f) => {
              const active = f.path === activeFile?.path;
              return (
                <button
                  key={f.path}
                  type="button"
                  onClick={() => setActivePath(f.path)}
                  className={`w-full text-left px-3 py-2 rounded-md text-xs font-mono flex items-center gap-2 transition-colors ${
                    active
                      ? 'bg-white text-zinc-950 font-semibold border border-[#E5E5E0]'
                      : 'text-zinc-600 hover:text-zinc-950 hover:bg-white/60'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0 text-zinc-400" />
                  <span className="truncate">{f.path}</span>
                </button>
              );
            })}
          </aside>

          <div className="md:col-span-8 lg:col-span-9 min-h-0 flex flex-col bg-[#18181B] text-zinc-100">
            {activeFile ? (
              <>
                <div className="px-4 py-2.5 border-b border-zinc-800 text-xs font-mono text-zinc-400 flex justify-between">
                  <span>{activeFile.path}</span>
                  <span>{activeFile.language}</span>
                </div>
                <pre className="flex-1 p-4 overflow-auto text-xs font-mono leading-relaxed text-zinc-200">
                  <code>{activeFile.content}</code>
                </pre>
              </>
            ) : (
              <div className="p-8 text-xs text-zinc-400">Loading source files...</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
