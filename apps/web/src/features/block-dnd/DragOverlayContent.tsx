import React from 'react';
import { BlockDefinition } from '@vivic/editor-core';

interface DragOverlayContentProps {
  block: BlockDefinition;
}

export function DragOverlayContent({ block }: DragOverlayContentProps) {
  return (
    <div className="min-w-[140px] shadow-2xl opacity-90 flex flex-col items-center justify-center gap-2 p-3 rounded-xl border-2 border-[var(--color-primary)] bg-white cursor-grabbing z-[9999] pointer-events-none scale-105 transition-transform duration-200">
      <div className="text-xs font-semibold text-[var(--color-primary)]">
        {block.label}
      </div>
      <div className="w-8 h-1 bg-[var(--color-primary)]/20 rounded-full" />
    </div>
  );
}
