import { BlockDefinition } from './types';

const blockRegistry = new Map<string, BlockDefinition>();

export function registerBlock(definition: BlockDefinition) {
  blockRegistry.set(definition.type, definition);
}

export function getBlockDefinition(type: string): BlockDefinition | undefined {
  return blockRegistry.get(type);
}

export function getAllBlocks(): BlockDefinition[] {
  return Array.from(blockRegistry.values());
}

export function getBlocksByCategory(category: string): BlockDefinition[] {
  return getAllBlocks().filter(block => block.category === category);
}

// Initial Core Blocks Setup
export const initialBlocks: BlockDefinition[] = [
  {
    type: 'section',
    label: 'Section',
    category: 'layout',
    icon: 'square',
    defaultProps: {},
    defaultTokens: { display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-8)' },
    propertySchema: [],
    acceptsChildren: true,
  },
  {
    type: 'container',
    label: 'Container',
    category: 'layout',
    icon: 'box',
    defaultProps: {},
    defaultTokens: { width: '100%', padding: 'var(--space-4)', display: 'flex', flexDirection: 'column' },
    propertySchema: [],
    acceptsChildren: true,
  },
  {
    type: 'heading',
    label: 'Heading',
    category: 'elements',
    icon: 'type',
    defaultProps: { text: 'Heading', level: 2 },
    defaultTokens: { fontSize: 'var(--text-2xl)', fontWeight: 'bold' },
    propertySchema: [
      { key: 'text', label: 'Text', type: 'text', defaultValue: 'Heading' },
      { key: 'level', label: 'Level', type: 'number', defaultValue: 2 },
    ],
    acceptsChildren: false,
  },
  {
    type: 'paragraph',
    label: 'Paragraph',
    category: 'elements',
    icon: 'align-left',
    defaultProps: { text: 'Enter some text...' },
    defaultTokens: { fontSize: 'var(--text-base)', textColor: 'var(--text-secondary)' },
    propertySchema: [
      { key: 'text', label: 'Text', type: 'textarea', defaultValue: 'Enter some text...' },
    ],
    acceptsChildren: false,
  },
  {
    type: 'button',
    label: 'Button',
    category: 'elements',
    icon: 'mouse-pointer',
    defaultProps: { text: 'Click Me', variant: 'primary', href: '' },
    defaultTokens: { padding: 'var(--space-2) var(--space-4)', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary)', textColor: 'var(--color-neutral-50)' },
    propertySchema: [
      { key: 'text', label: 'Text', type: 'text', defaultValue: 'Click Me' },
      { key: 'href', label: 'Link URL', type: 'url', defaultValue: '' },
    ],
    acceptsChildren: false,
  },
  {
    type: 'link',
    label: 'Link',
    category: 'elements',
    icon: 'link',
    defaultProps: { text: 'Link', href: '#', target: '_blank' },
    defaultTokens: { fontSize: 'var(--text-base)', textColor: 'var(--color-primary)', textDecoration: 'underline' },
    propertySchema: [
      { key: 'text', label: 'Text', type: 'text', defaultValue: 'Link' },
      { key: 'href', label: 'Href URL', type: 'url', defaultValue: '#' },
    ],
    acceptsChildren: false,
  },
  {
    type: 'svg',
    label: 'SVG Icon',
    category: 'elements',
    icon: 'image',
    defaultProps: { content: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/></svg>' },
    defaultTokens: { width: '40px', height: '40px', textColor: 'var(--text-primary)' },
    propertySchema: [
      { key: 'content', label: 'SVG Code', type: 'textarea', defaultValue: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor"/></svg>' },
    ],
    acceptsChildren: false,
  }
];

initialBlocks.forEach(registerBlock);
