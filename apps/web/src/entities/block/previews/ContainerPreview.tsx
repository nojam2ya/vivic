import React from 'react';
import { BlockNode } from '@vivic/editor-core';
import { BlockRenderer } from '@/widgets/canvas/BlockRenderer';
import { DroppableZone } from '@/features/block-dnd/DroppableZone';
import { DropIndicator } from '@/features/block-dnd/DropIndicator';

export const ContainerPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  return (
    <DroppableZone id={node.id} acceptsChildren={true} className="max-w-full">
      <div 
        style={{
          backgroundColor: 'var(--block-background-color)',
          padding: 'var(--block-padding)',
          display: 'var(--block-display, flex)',
          flexDirection: 'var(--block-flex-direction, column)' as any,
          gap: 'var(--block-gap)',
          width: 'var(--block-width, 100%)',
          margin: 'var(--block-margin, 0 auto)',
        }}
        className="w-full h-full relative"
      >
        {node.children.map((child, index) => (
          <React.Fragment key={child.id}>
            <DropIndicator parentId={node.id} index={index} />
            <BlockRenderer node={child} />
          </React.Fragment>
        ))}
        <DropIndicator parentId={node.id} index={node.children.length} />
      </div>
    </DroppableZone>
  );
};
