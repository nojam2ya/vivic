import { EditorSchema, BlockNode } from '../schema/types';
import { getBlockDefinition } from '../schema/registry';

export interface TransformResult {
  code: string;
  css?: string;
}

export interface Transformer {
  transform(schema: EditorSchema): TransformResult;
}

/**
 * 💡 WHY Transformer Pattern?
 * 하나의 스키마가 여러 환경(HTML, React, Vue 등)의 코드로 변환될 수 있어야 한다.
 * 이를 위해 변환 로직을 인터페이스 뒤에 숨기고 전략 패턴(Strategy Pattern)으로 구현한다.
 */
export class HtmlTransformer implements Transformer {
  transform(schema: EditorSchema): TransformResult {
    const cssVars: string[] = [];
    
    const generateHtml = (node: BlockNode, depth: number): string => {
      const indent = '  '.repeat(depth);
      const definition = getBlockDefinition(node.type);
      
      // 1. Generate local CSS variables for this node
      const nodeStyles = Object.entries(node.tokens)
        .filter(([_, v]) => !!v)
        .map(([k, v]) => `--block-${this.camelToKebab(k)}: ${v};`)
        .join(' ');

      const inlineStyle = nodeStyles ? ` style="${nodeStyles}"` : '';
      
      let tag = 'div';
      let attrs = '';
      if (node.type === 'heading') tag = `h${node.props.level || 2}`;
      if (node.type === 'paragraph') tag = 'p';
      if (node.type === 'section') tag = 'section';
      if (node.type === 'button') tag = 'button';
      if (node.type === 'link') {
        tag = 'a';
        attrs = ` href="${node.props.href || '#'}" target="${node.props.target || '_blank'}"`;
      }

      // 3. Handle content
      let content = node.props.text ? String(node.props.text) : '';
      if (node.type === 'svg' && node.props.content) {
        content = String(node.props.content);
      }
      
      // 4. Recursive children
      const childrenHtml = node.children.length > 0
        ? '\n' + node.children.map((child: BlockNode) => generateHtml(child, depth + 1)).join('\n') + '\n' + indent
        : content;

      return `${indent}<${tag}${attrs}${inlineStyle}>${childrenHtml}</${tag}>`;
    };

    const html = generateHtml(schema.rootBlock, 0);

    return {
      code: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${schema.projectName}</title>
  <style>
    body { margin: 0; font-family: sans-serif; }
    * { box-sizing: border-box; }
  </style>
</head>
<body>
${html}
</body>
</html>`,
    };
  }

  private camelToKebab(str: string): string {
    return str.replace(/[A-Z]/g, m => `-${m.toLowerCase()}`);
  }
}
