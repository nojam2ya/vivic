import React, { useState, useEffect, useCallback } from 'react';
import { BlockNode } from '@vivic/editor-core';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { LexicalInlineEditor } from '@/features/inline-edit/LexicalInlineEditor';

export const HeadingPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  const level = (node.props.level as number) || 2;
  const Tag = `h${level}` as any;
  const [isEditing, setIsEditing] = useState(false);
  const isSelected = useEditorStore(
    useCallback((state) => state.selectedBlockId === node.id, [node.id])
  );

  useEffect(() => {
    if (!isSelected && isEditing) {
      setIsEditing(false);
    }
  }, [isSelected, isEditing]);

  if (isEditing) {
    return (
      <Tag 
        style={{
          color: 'var(--block-text-color)',
          fontSize: 'var(--block-font-size)',
          fontWeight: 'var(--block-font-weight)',
          textAlign: 'var(--block-text-align)' as any,
        }}
      >
        <LexicalInlineEditor 
          key={`lexical-${node.id}`}
          nodeId={node.id} 
          initialText={String(node.props.text || '')} 
          onBlur={() => setIsEditing(false)} 
        />
      </Tag>
    );
  }

  return (
    <Tag 
      onDoubleClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        useEditorStore.getState().setSelectedBlock(node.id);
        setIsEditing(true);
      }}
      className="cursor-text"
      style={{
        color: 'var(--block-text-color)',
        fontSize: 'var(--block-font-size)',
        fontWeight: 'var(--block-font-weight)',
        textAlign: 'var(--block-text-align)' as any,
      }}
    >
      {String(node.props.text || 'Heading')}
    </Tag>
  );
};
