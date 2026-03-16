"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@vivic/ui';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { useTheme } from 'next-themes';

export function TopBar() {
  const projectName = useEditorStore(state => state.schema.projectName);
  const undo = useEditorStore(state => state.undo);
  const redo = useEditorStore(state => state.redo);
  const canUndo = useEditorStore(state => state.undoStack.length > 0);
  const canRedo = useEditorStore(state => state.redoStack.length > 0);
  
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isResetOpen, setIsResetOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleConfirmReset = () => {
    useEditorStore.getState().mutateSchema((draft) => {
      draft.rootBlock = {
        id: 'root',
        type: 'section',
        props: {},
        tokens: {
          backgroundColor: 'var(--surface-bg)',
          padding: 'var(--space-8)',
          minHeight: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)'
        },
        children: []
      };
      draft.projectName = 'Untitled Project';
    }, true);
    setIsResetOpen(false);
  };

  return (
    <div className="h-full flex items-center justify-between px-4 relative">
      <div className="flex items-center gap-4">
        <div className="font-bold text-lg tracking-tight">VIVIC</div>
        <div className="h-4 w-px bg-[var(--surface-border)]" />
        <span className="text-[var(--text-sm)] font-medium">
          <input
            type="text"
            value={projectName}
            onChange={(e) => useEditorStore.getState().setProjectName(e.target.value)}
            className="bg-transparent border-b border-transparent hover:border-[var(--surface-border)] focus:border-[var(--color-primary)] outline-none transition-colors"
          />
        </span>
      </div>

      <div className="flex items-center gap-2">
        {mounted && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="mr-2"
          >
            {theme === 'dark' ? '🌞 Light' : '🌙 Dark'}
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={!canUndo}
        >
           Undo
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={!canRedo}
        >
           Redo
        </Button>
        <Button 
          className="bg-red-500 hover:bg-red-600 text-white font-medium px-3 leading-tight h-8" 
          onClick={() => setIsResetOpen(true)}
        >
          Reset
        </Button>
        <Button 
          variant="primary" 
          size="sm"
          onClick={() => {
            useEditorStore.getState().generateExportCode();
            useEditorStore.getState().setExportModalOpen(true);
          }}
        >
          Export
        </Button>
      </div>

      {isResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-[var(--surface-bg)] text-[var(--text-primary)] rounded-lg shadow-xl p-6 w-[400px] border border-[var(--surface-border)]">
            <h3 className="text-lg font-bold mb-2">프로젝트 초기화</h3>
            <p className="text-sm text-[var(--text-secondary)] mb-6">
              모든 캔버스의 데이터가 초기 상태로 삭제됩니다. 계속하시겠습니까? (컨펌 후에도 Undo로 복원 가능합니다)
            </p>
            <div className="flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setIsResetOpen(false)}>취소</Button>
              <Button className="bg-red-500 hover:bg-red-600 text-white" onClick={handleConfirmReset}>초기화</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
