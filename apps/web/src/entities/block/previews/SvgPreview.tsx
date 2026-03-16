import React from 'react';
import { BlockNode } from '@vivic/editor-core';
import DOMPurify from 'isomorphic-dompurify';

export const SvgPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  const rawSvg = String(node.props.content || '<svg></svg>');
  
  // XSS 필터링 및 레이아웃 파괴 방지 (강제 반응형 viewBox 의존)
  const sanitizedSvg = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } })
    .replace(/width="[^"]*"/g, 'width="100%"')
    .replace(/height="[^"]*"/g, 'height="100%"');

  return (
    <div 
       className="flex items-center justify-center overflow-hidden"
       style={{
         width: node.tokens.width as string || '40px',
         height: node.tokens.height as string || '40px',
         color: node.tokens.textColor as string || 'inherit',
       }}
       dangerouslySetInnerHTML={{ __html: sanitizedSvg }} 
    />
  );
};
