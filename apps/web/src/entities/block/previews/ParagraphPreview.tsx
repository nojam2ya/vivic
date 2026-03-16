import React, { useState, useEffect, useCallback } from 'react';
import { BlockNode } from '@vivic/editor-core';
import { useEditorStore } from '@/shared/store/useEditorStore';
import { LexicalInlineEditor } from '@/features/inline-edit/LexicalInlineEditor';

export const ParagraphPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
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
        initialText={String(node.props.text || '')} 
        onBlur={() => setIsEditing(false)} 
      />
    );
  }

  return (
    <p 
      onDoubleClick={(e) => {
        e.stopPropagation();
        useEditorStore.getState().setSelectedBlock(node.id);
        setIsEditing(true);
      }}
      className="cursor-text"
      style={{
        fontSize: 'var(--block-font-size)',
        color: 'var(--block-text-color)',
        textAlign: 'var(--block-text-align)' as any,
      }}
    >
      {String(node.props.text || 'Enter text...')}
    </p>
  );
};
