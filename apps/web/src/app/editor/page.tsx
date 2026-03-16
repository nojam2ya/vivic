'use client';
import React from 'react';
import { 
  DndContext, 
  pointerWithin, 
  DragOverlay,
  useSensor,
  useSensors,
  PointerSensor,
  MouseSensor
} from '@dnd-kit/core';
import { EditorShell } from '@/widgets/editor-shell/EditorShell';
import { TopBar } from '@/widgets/top-bar/TopBar';
import { LeftSidebar } from '@/widgets/left-sidebar/LeftSidebar';
import { CanvasContainer } from '@/widgets/canvas/CanvasContainer';
import { RightSidebar } from '@/widgets/right-sidebar/RightSidebar';
import { useDndHandlers } from '@/features/block-dnd/useDndHandlers';
import { CodeExportModal } from '@/features/code-export/CodeExportModal';
import { DragOverlayContent } from '@/features/block-dnd/DragOverlayContent';
import { useEditorStore } from '@/shared/store/useEditorStore';

export default function EditorPage() {
  const { handleDragStart, handleDragEnd } = useDndHandlers();
  const activeBlock = useEditorStore(state => state.activeBlock);

  // 센서 설정: 클릭과 구분하기 위해 3px 이상 이동 시에만 드래그로 간주
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 3,
      },
    })
  );

  // DnD SSR hydration mismatch 방지: 클라이언트에서만 DndContext 렌더링
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  if (!mounted) {
    return (
      <EditorShell
        topBar={<TopBar />}
        leftSidebar={<LeftSidebar />}
        canvas={<CanvasContainer />}
        rightSidebar={<RightSidebar />}
      />
    );
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      collisionDetection={pointerWithin}
    >
      <EditorShell
        topBar={<TopBar />}
        leftSidebar={<LeftSidebar />}
        canvas={<CanvasContainer />}
        rightSidebar={<RightSidebar />}
      />
      <DragOverlay dropAnimation={null}>
        {activeBlock ? <DragOverlayContent block={activeBlock} /> : null}
      </DragOverlay>
      <CodeExportModal />
    </DndContext>
  );
}
