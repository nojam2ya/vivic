export interface DesignTokens {
  textColor?: string;
  backgroundColor?: string;
  borderColor?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: string;
  padding?: string;
  margin?: string;
  gap?: string;
  display?: string;
  flexDirection?: string;
  justifyContent?: string;
  alignItems?: string;
  width?: string;
  height?: string;
  borderRadius?: string;
  shadow?: string;
  [key: string]: string | undefined; // For extensibility
}

export interface BlockNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  tokens: DesignTokens;
  children: BlockNode[];
}

export interface EditorSchema {
  version: string;
  projectName: string;
  rootBlock: BlockNode;
  metadata: {
    createdAt: string;
    updatedAt: string;
  };
}

export type BlockCategory = 'layout' | 'elements' | 'forms' | 'navigation' | 'data-display';

export interface PropertyField {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'select' | 'boolean' | 'url' | 'color-token';
  options?: Array<{ label: string; value: string }>;
  defaultValue?: unknown;
}

export interface BlockDefinition {
  type: string;
  label: string;
  category: BlockCategory;
  icon: string;
  defaultProps: Record<string, unknown>;
  defaultTokens: DesignTokens;
  propertySchema: PropertyField[];
  acceptsChildren: boolean;
}
