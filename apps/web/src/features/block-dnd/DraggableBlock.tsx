import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { BlockDefinition } from '@vivic/editor-core';

interface DraggableBlockProps {
  block: BlockDefinition;
  children: React.ReactNode;
}

export function DraggableBlock({ block, children }: DraggableBlockProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${block.type}`,
    data: {
      type: 'palette-item',
      blockDefinition: block,
    },
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`relative cursor-grab active:cursor-grabbing 
        ${isDragging ? 'opacity-50 ring-2 ring-[var(--color-primary)]' : ''}`
      }
    >
      {children}
    </div>
  );
}
