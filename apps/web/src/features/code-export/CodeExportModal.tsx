import React from 'react';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { Button } from '@vivic/ui';

export function CodeExportModal() {
  const isOpen = useEditorStore(state => state.exportModalOpen);
  const setOpen = useEditorStore(state => state.setExportModalOpen);
  const code = useEditorStore(state => state.generatedCode);

  if (!isOpen) return null;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
    alert('Code copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-[var(--surface-panel)] border border-[var(--surface-border)] rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-[var(--surface-border)] flex items-center justify-between">
          <h2 className="text-lg font-bold">Export HTML</h2>
          <button 
            onClick={() => setOpen(false)}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-auto p-4 bg-neutral-900">
          <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
            {code}
          </pre>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--surface-border)] flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>Close</Button>
          <Button variant="primary" onClick={copyToClipboard}>Copy Code</Button>
        </div>
      </div>
    </div>
  );
}
