import React from 'react';
import { initialBlocks, BlockDefinition } from '@vivic/editor-core';
import { DraggableBlock } from '@/features/block-dnd/DraggableBlock';
import { useEditorStore } from '@/shared/store/useEditorStore';

export function LeftSidebar() {
  const addBlock = useEditorStore(state => state.addBlock);

  // Group blocks by category
  const categories = initialBlocks.reduce((acc, block) => {
    if (!acc[block.category]) acc[block.category] = [];
    acc[block.category].push(block);
    return acc;
  }, {} as Record<string, BlockDefinition[]>);

  const handleAddBlock = (block: BlockDefinition) => {
    addBlock('root', block);
  };

  return (
    <div className="p-4 flex flex-col gap-6">
      <div className="text-[var(--text-xs)] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
        Blocks
      </div>

      {Object.entries(categories).map(([category, blocks]) => (
        <div key={category} className="flex flex-col gap-2">
          <div className="text-[var(--text-xs)] font-medium capitalize text-[var(--text-secondary)] px-1">
            {category}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {blocks.map(block => (
              <div key={block.type} className="relative group">
                {/* 드래그 가능한 래퍼 */}
                <DraggableBlock block={block}>
                  <div 
                    onClick={() => handleAddBlock(block)}
                    className="w-full flex flex-col items-center justify-center gap-2 p-3 rounded-[var(--radius-md)] border border-[var(--surface-border)] hover:border-[var(--color-primary)] hover:bg-[var(--color-neutral-100)] transition-all cursor-pointer"
                  >
                    <div className="text-[var(--text-xs)] font-medium text-[var(--text-primary)] group-hover:text-[var(--color-primary)]">
                      {block.label}
                    </div>
                  </div>
                </DraggableBlock>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
