import React, { memo } from 'react';
import { BlockNode } from '@vivic/editor-core';
import { BlockWrapper } from '@/entities/block/BlockWrapper';
import { HeadingPreview } from '@/entities/block/previews/HeadingPreview';
import { ParagraphPreview } from '@/entities/block/previews/ParagraphPreview';
import { ButtonPreview } from '@/entities/block/previews/ButtonPreview';
import { SectionPreview } from '@/entities/block/previews/SectionPreview';
import { ContainerPreview } from '@/entities/block/previews/ContainerPreview';
import { LinkPreview } from '@/entities/block/previews/LinkPreview';
import { SvgPreview } from '@/entities/block/previews/SvgPreview';

interface BlockRendererProps {
  node: BlockNode;
}

const previewMap: Record<string, React.FC<{ node: BlockNode }>> = {
  section: SectionPreview,
  container: ContainerPreview,
  heading: HeadingPreview,
  paragraph: ParagraphPreview,
  button: ButtonPreview,
  link: LinkPreview,
  svg: SvgPreview,
};

const PreviewContent = memo(({ node }: { node: BlockNode }) => {
  const Component = previewMap[node.type];
  if (!Component) {
    return (
      <div className="p-4 bg-red-50 text-red-500 border border-red-200 rounded">
        Unknown block type: {node.type}
      </div>
    );
  }
  return <Component node={node} />;
}, (prev, next) => prev.node === next.node);

PreviewContent.displayName = 'PreviewContent';

export function BlockRenderer({ node }: BlockRendererProps) {
  return (
    <BlockWrapper node={node}>
      <PreviewContent node={node} />
    </BlockWrapper>
  );
}
