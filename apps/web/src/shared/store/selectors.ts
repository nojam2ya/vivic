import { findNodeById, BlockNode, EditorSchema } from '@vivic/editor-core';
import { useEditorStore } from './useEditorStore';

type EditorState = ReturnType<typeof useEditorStore.getState>;

export const selectSelectedBlock = (state: EditorState): BlockNode | null => {
  if (!state.selectedBlockId) return null;
  return findNodeById(state.schema.rootBlock, state.selectedBlockId);
};

export const selectBlockById = (id: string) => (state: EditorState): BlockNode | null => {
  return findNodeById(state.schema.rootBlock, id);
};

export const selectSchema = (state: EditorState): EditorSchema => state.schema;
export const selectRootBlock = (state: EditorState): BlockNode => state.schema.rootBlock;
