import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { produceWithPatches, applyPatches, Patch, enablePatches } from 'immer';
import { nanoid } from 'nanoid';
import {
  EditorSchema, BlockNode, BlockDefinition, DesignTokens,
  findNodeById, findParentNode, removeNodeFromTree, isDescendant,
  HtmlTransformer
} from '@vivic/editor-core';

enablePatches();

const MAX_HISTORY_LIMIT = 50;

interface HistoryAction {
  patches: Patch[]; 
  inversePatches: Patch[];
  selectedBlockIdBefore: string | null;
  selectedBlockIdAfter: string | null;
}

interface EditorState {
  schema: EditorSchema;
  selectedBlockId: string | null;
  undoStack: HistoryAction[];
  redoStack: HistoryAction[];
  previewMode: boolean;
  exportModalOpen: boolean;
  generatedCode: string;
  activeBlock: BlockDefinition | null;

  mutateSchema: (recipe: (draft: EditorSchema) => void, undoable?: boolean) => void;
  commitHistory: () => void;

  addBlock: (parentId: string, definition: BlockDefinition, index?: number) => void;
  removeBlock: (blockId: string) => void;
  moveBlock: (blockId: string, newParentId: string, newIndex: number) => void;
  duplicateBlock: (blockId: string) => void;
  updateBlockProps: (blockId: string, props: Partial<Record<string, unknown>>) => void;
  updateBlockTokens: (blockId: string, tokens: Partial<DesignTokens>, undoable?: boolean) => void;
  setSelectedBlock: (blockId: string | null) => void;
  undo: () => void;
  redo: () => void;
  setProjectName: (name: string) => void;
  setPreviewMode: (mode: boolean) => void;
  setExportModalOpen: (open: boolean) => void;
  generateExportCode: () => void;
  setActiveBlock: (block: BlockDefinition | null) => void;
}

const initialSchema: EditorSchema = {
  version: '1.0.0',
  projectName: 'Untitled Project',
  rootBlock: {
    id: 'root',
    type: 'section',
    props: {},
    tokens: {
      backgroundColor: 'var(--surface-bg)',
      padding: 'var(--space-8)',
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    },
    children: []
  },
  metadata: {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
};

export const useEditorStore = create<EditorState>()(
  immer((set, get) => ({
    schema: initialSchema,
    selectedBlockId: null,
    undoStack: [],
    redoStack: [],
    previewMode: false,
    exportModalOpen: false,
    generatedCode: '',
    activeBlock: null,

    mutateSchema: (recipe, undoable = true) => {
      const currentState = get();
      const currentSelectedId = currentState.selectedBlockId;
      
      const [nextSchema, patches, inversePatches] = produceWithPatches(currentState.schema, recipe);
      
      set((state) => {
        state.schema = nextSchema;
        
        if (!undoable || patches.length === 0) return;

        state.undoStack.push({ 
          patches, 
          inversePatches,
          selectedBlockIdBefore: currentSelectedId,
          selectedBlockIdAfter: state.selectedBlockId
        });
        
        if (state.undoStack.length > MAX_HISTORY_LIMIT) state.undoStack.shift();
        state.redoStack = [];
      });
    },

    commitHistory: () => {
      // Future hook for explicit history commits
    },

    addBlock: (parentId, definition, index) => {
      get().mutateSchema((draft) => {
        const parent = findNodeById(draft.rootBlock, parentId);
        if (!parent) return;

        const newBlock: BlockNode = {
          id: nanoid(),
          type: definition.type,
          props: { ...definition.defaultProps },
          tokens: { ...definition.defaultTokens },
          children: []
        };

        if (typeof index === 'number' && index >= 0) {
          parent.children.splice(index, 0, newBlock);
        } else {
          parent.children.push(newBlock);
        }
      });
    },

    removeBlock: (blockId) => {
      if (blockId === 'root') return;
      get().mutateSchema((draft) => {
        removeNodeFromTree(draft.rootBlock, blockId);
      });
      set((state) => {
        if (state.selectedBlockId === blockId) {
          state.selectedBlockId = null;
        }
      });
    },

    moveBlock: (blockId, newParentId, newIndex) => {
      if (blockId === 'root') return;
      if (blockId === newParentId) return;

      const current = get();
      const root = current.schema.rootBlock;

      if (isDescendant(root, blockId, newParentId)) return;

      const nodeToMove = findNodeById(root, blockId);
      if (!nodeToMove) return;

      const clone = JSON.parse(JSON.stringify(nodeToMove));

      get().mutateSchema((draft) => {
        removeNodeFromTree(draft.rootBlock, blockId);
        const newParent = findNodeById(draft.rootBlock, newParentId);
        if (newParent) {
          newParent.children.splice(newIndex, 0, clone);
        }
      });
    },

    duplicateBlock: (blockId) => {
      if (blockId === 'root') return;

      const current = get();
      const nodeToDuplicate = findNodeById(current.schema.rootBlock, blockId);
      const parent = findParentNode(current.schema.rootBlock, blockId);

      if (!nodeToDuplicate || !parent) return;

      const duplicateNode = (node: BlockNode): BlockNode => {
        return {
          ...JSON.parse(JSON.stringify(node)),
          id: nanoid(),
          children: node.children.map(duplicateNode)
        };
      };

      const newNode = duplicateNode(nodeToDuplicate);

      get().mutateSchema((draft) => {
        const parentInDraft = findParentNode(draft.rootBlock, blockId);
        if (parentInDraft) {
          const index = parentInDraft.children.findIndex(child => child.id === blockId);
          parentInDraft.children.splice(index + 1, 0, newNode);
        }
      });
    },

    updateBlockProps: (blockId, props) => {
      get().mutateSchema((draft) => {
        const node = findNodeById(draft.rootBlock, blockId);
        if (node) {
          node.props = { ...node.props, ...props };
        }
      });
    },

    updateBlockTokens: (blockId, tokens, undoable = true) => {
      get().mutateSchema((draft) => {
        const node = findNodeById(draft.rootBlock, blockId);
        if (node) {
          node.tokens = { ...node.tokens, ...tokens };
        }
      }, undoable);
    },

    setSelectedBlock: (blockId) => set((state) => {
      state.selectedBlockId = blockId;
    }),

    undo: () => set((state) => {
      if (state.undoStack.length === 0) return;
      const action = state.undoStack.pop()!;
      state.schema = applyPatches(state.schema, action.inversePatches);
      
      const restoredBlockId = action.selectedBlockIdBefore;
      if (!restoredBlockId) {
         state.selectedBlockId = null;
      } else {
         state.selectedBlockId = restoredBlockId;
      }
      
      state.redoStack.push(action);
    }),

    redo: () => set((state) => {
      if (state.redoStack.length === 0) return;
      const action = state.redoStack.pop()!;
      state.schema = applyPatches(state.schema, action.patches);
      state.selectedBlockId = action.selectedBlockIdAfter;
      state.undoStack.push(action);
    }),

    setProjectName: (name) => get().mutateSchema((draft) => {
      draft.projectName = name;
    }),

    setPreviewMode: (mode) => set({ previewMode: mode }),
    setExportModalOpen: (open) => set({ exportModalOpen: open }),

    generateExportCode: () => {
      const schema = get().schema;
      const transformer = new HtmlTransformer();
      const result = transformer.transform(schema);
      set({ generatedCode: result.code });
    },

    setActiveBlock: (block) => set({ activeBlock: block })
  }))
);
