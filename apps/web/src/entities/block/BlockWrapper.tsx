import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { BlockNode, DesignTokens } from '@vivic/editor-core';
import { useEditorStore } from '@/shared/store/useEditorStore';

interface BlockWrapperProps {
  node: BlockNode;
  children: React.ReactNode;
}

/**
 * 💡 WHY BlockWrapper?
 * 모든 블록은 공통적으로 선택(Selection), 마우스 오버(Hover), 
 * 그리고 디자인 토큰(CSS Variables) 주입이 필요하다.
 * 이를 개별 프리뷰 컴포넌트(`ButtonPreview` 등)에 넣지 않고 
 * 고차 컴포넌트로 분리하여 SRP를 지킨다.
 */
export function BlockWrapper({ node, children }: BlockWrapperProps) {
  const isSelected = useEditorStore(
    React.useCallback((state) => state.selectedBlockId === node.id, [node.id])
  );
  const setSelectedBlock = useEditorStore(state => state.setSelectedBlock);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `canvas-${node.id}`,
    data: {
      type: 'canvas-block',
      blockId: node.id,
    },
  });

  // tokens to CSS variables mapping
  const style = React.useMemo(() => {
    const vars: React.CSSProperties = {};
    Object.entries(node.tokens).forEach(([key, value]) => {
      if (!value) return;
      // Map token key to CSS variable
      // For simplicity, we use the key as is, but in a real system 
      // we would use a map like `css-var-map.ts`
      const varName = `--block-${key.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`)}`;
      (vars as any)[varName] = value;
    });
    return vars;
  }, [node.tokens]);

  return (
    <div 
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedBlock(node.id);
      }}
      className={`
        relative group cursor-pointer 
        transition-all duration-200
        ${isSelected ? 'ring-2 ring-[var(--color-primary)] ring-offset-2' : 'hover:ring-1 hover:ring-[var(--surface-border)]'}
        ${isDragging ? 'opacity-30' : 'opacity-100'}
        rounded-[var(--radius-sm)]
      `}
    >
      {/* Selection Label */}
      {isSelected && (
        <div className="absolute -top-6 left-0 bg-[var(--color-primary)] text-[var(--color-neutral-50)] text-[10px] px-1.5 py-0.5 rounded-t-md font-bold uppercase pointer-events-none z-10">
          {node.type}
        </div>
      )}
      
      {children}
    </div>
  );
}
