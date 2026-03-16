import React from 'react';
import { BlockNode } from '@vivic/editor-core';

export const ButtonPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  return (
    <button 
      style={{
        backgroundColor: 'var(--block-background-color)',
        color: 'var(--block-text-color)',
        padding: 'var(--block-padding)',
        borderRadius: 'var(--block-border-radius)',
        fontSize: 'var(--block-font-size)',
        fontWeight: 'bold',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        border: 'none',
      }}
      className="transition-opacity hover:opacity-90"
    >
      {String(node.props.text || '')}
    </button>
  );
};
