import { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { useEditorStore } from '@/shared/store/useEditorStore';

export function useDndHandlers() {
  const addBlock = useEditorStore(state => state.addBlock);
  const moveBlock = useEditorStore(state => state.moveBlock);
  const setActiveBlock = useEditorStore(state => state.setActiveBlock);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'palette-item') {
      setActiveBlock(active.data.current.blockDefinition);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveBlock(null);
    const { active, over } = event;

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // 1. 팔레트에서 신규 블록 드롭 시도
    if (activeData?.type === 'palette-item' && activeData.blockDefinition) {
      const definition = activeData.blockDefinition;

      if (overData?.type === 'drop-indicator') {
        addBlock(overData.parentId, definition, overData.index);
        return;
      }

      const overId = String(over.id);
      const isOverZoneAccepting = overData?.acceptsChildren;

      if (isOverZoneAccepting) {
        addBlock(overId, definition);
      } else {
        addBlock('root', definition);
      }
      return;
    }

    // 2. 캔버스 내부 블록 이동 (Move)
    if (activeData?.type === 'canvas-block' && activeData.blockId) {
      const blockId = activeData.blockId;

      if (overData?.type === 'drop-indicator') {
        moveBlock(blockId, overData.parentId, overData.index);
      } 
      else if (overData?.type === 'canvas-zone') {
        const overId = String(over.id);
        // 영역에 드롭된 경우 맨 뒤로 이동 (large index)
        moveBlock(blockId, overId, 9999);
      }
    }
  };

  return { handleDragStart, handleDragEnd };
}
