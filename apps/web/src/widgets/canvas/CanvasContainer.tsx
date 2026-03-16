import React from 'react';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { BlockRenderer } from './BlockRenderer';
import { DroppableZone } from '@/features/block-dnd/DroppableZone';
import { DropIndicator } from '@/features/block-dnd/DropIndicator';

export function CanvasContainer() {
  const rootBlock = useEditorStore(state => state.schema.rootBlock);

  return (
    <div className="h-full w-full overflow-auto p-12 bg-[var(--color-neutral-100)] flex justify-center items-start">
      <div 
        className="w-full max-w-[1000px] min-h-[800px] bg-white shadow-xl rounded-[var(--radius-lg)] overflow-hidden"
        style={{
          // Apply root block tokens
          backgroundColor: rootBlock.tokens.backgroundColor,
          padding: rootBlock.tokens.padding,
        }}
      >
        <DroppableZone id="root" acceptsChildren={true} className="flex flex-col min-h-[600px] h-full shadow-inner bg-white rounded-lg p-4">
          {rootBlock.children.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-[var(--text-secondary)] border-2 border-dashed border-[var(--surface-border)] m-4 rounded-[var(--radius-md)] flex-grow">
              <p className="text-sm">Drag or click blocks to start building</p>
            </div>
          ) : (
            <div className="flex flex-col w-full h-full relative">
              {rootBlock.children.map((child, index) => (
                <React.Fragment key={child.id}>
                  <DropIndicator parentId="root" index={index} />
                  <BlockRenderer node={child} />
                </React.Fragment>
              ))}
              <DropIndicator parentId="root" index={rootBlock.children.length} />
            </div>
          )}
        </DroppableZone>
      </div>
    </div>
  );
}
