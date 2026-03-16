import React, { useState, useEffect, useCallback } from 'react';
import { BlockNode } from '@vivic/editor-core';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { LexicalInlineEditor } from '@/features/inline-edit/LexicalInlineEditor';

export const LinkPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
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
      <LexicalInlineEditor 
        key={`lexical-${node.id}`}
        nodeId={node.id} 
        initialText={String(node.props.text || 'Link')} 
        onBlur={() => setIsEditing(false)} 
      />
    );
  }

  return (
    <a 
      href={String(node.props.href || '#')}
      target={String(node.props.target || '_blank')}
      onClick={(e) => {
        e.preventDefault();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        useEditorStore.getState().setSelectedBlock(node.id);
        setIsEditing(true);
      }}
      className="cursor-pointer"
      style={{
        fontSize: node.tokens.fontSize as string || 'var(--block-font-size)',
        color: node.tokens.textColor as string || 'var(--color-primary)',
        textDecoration: node.tokens.textDecoration as string || 'underline',
      }}
    >
      {String(node.props.text || 'Link')}
    </a>
  );
};
