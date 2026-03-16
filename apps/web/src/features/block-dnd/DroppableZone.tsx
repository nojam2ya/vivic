import { useDroppable } from '@dnd-kit/core';
import { useEditorStore } from '@/shared/store/useEditorStore';

interface DroppableZoneProps {
  id: string;
  acceptsChildren: boolean;
  children: React.ReactNode;
  className?: string;
}

export function DroppableZone({ id, acceptsChildren, children, className = '' }: DroppableZoneProps) {
  const activeBlock = useEditorStore(state => state.activeBlock);
  const isDragging = !!activeBlock;

  const { setNodeRef, isOver } = useDroppable({
    id,
    data: {
      type: 'canvas-zone',
      acceptsChildren,
    },
    disabled: !acceptsChildren,
  });

  return (
    <div
      ref={setNodeRef}
      data-droppable-id={id}
      className={`
        relative ${className} 
        transition-all duration-300
        ${isOver && acceptsChildren ? 'ring-4 ring-inset ring-[var(--color-primary)] bg-[var(--color-primary)]/10 backdrop-blur-[1px]' : ''}
        ${isDragging && acceptsChildren && !isOver ? 'ring-2 ring-dashed ring-[var(--color-primary)]/30 bg-[var(--color-primary)]/5' : ''}
      `}
      style={{ minHeight: acceptsChildren ? '60px' : 'auto', minWidth: acceptsChildren ? '100%' : 'auto' }}
    >
      {children}
    </div>
  );
}
