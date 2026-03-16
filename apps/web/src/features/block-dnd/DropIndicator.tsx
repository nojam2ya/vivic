import React from 'react';
import { useDroppable } from '@dnd-kit/core';

interface DropIndicatorProps {
  parentId: string;
  index: number;
}

export function DropIndicator({ parentId, index }: DropIndicatorProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `indicator-${parentId}-${index}`,
    data: {
      type: 'drop-indicator',
      parentId,
      index,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={`h-2 w-full transition-colors duration-200 
        ${isOver ? 'bg-[var(--color-primary)]' : 'bg-transparent'}
      `}
      style={{ margin: '-4px 0', zIndex: 10, position: 'relative' }}
    />
  );
}
