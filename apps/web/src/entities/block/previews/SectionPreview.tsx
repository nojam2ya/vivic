import React from 'react';
import { BlockNode } from '@vivic/editor-core';
import { BlockRenderer } from '@/widgets/canvas/BlockRenderer';
import { DroppableZone } from '@/features/block-dnd/DroppableZone';
import { DropIndicator } from '@/features/block-dnd/DropIndicator';

export const SectionPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  return (
    <DroppableZone id={node.id} acceptsChildren={true} className="w-full">
      <section 
        style={{
          backgroundColor: 'var(--block-background-color)',
          padding: 'var(--block-padding)',
          display: 'var(--block-display, flex)',
          flexDirection: 'var(--block-flex-direction, column)' as any,
          gap: 'var(--block-gap)',
          minHeight: 'var(--block-min-height, 100px)',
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
      </section>
    </DroppableZone>
  );
};
