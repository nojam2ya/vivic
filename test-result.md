# 접근성/사용성 테스트 결과 (실패·이슈만 기록)

---

## 1. 키보드 네비게이션 중심 편집 (Keyboard Accessibility)

### 1-1. Tab 순서
- **문제**: `tabIndex` 미설정으로 좌측 메뉴 → 에디터 상단 → 캔버스 → 우측 패널의 논리적 포커스 순서가 보장되지 않음. 포커스가 갇히거나 예측 불가한 순서로 이동할 수 있음.

### 1-2. 포커스 링
- **문제**: 일부 요소에서 `focus:outline-none focus:ring-1` 사용으로 마우스 클릭 시에도 링이 노출됨. 키보드 전용 `focus-visible` 미적용. (`RightSidebar.tsx` 192, 216, 243, 260행)
- **문제**: `TopBar.tsx:53` 상단 바 버튼은 `focus:border`만 사용, 링 없음.

---

## 2. 인터랙션 및 단축키 일관성 (Shortcut Logic)

### 2-1. ESC 다중 컨텍스트
- **문제**: 텍스트 편집 종료 → 블록 선택 해제로 이어지는 계층적 ESC 처리 미구현. 앱 레벨에서 `setSelectedBlock(null)`을 호출하는 ESC 핸들러 없음. Lexical 내부 ESC만 동작.

### 2-2. Ctrl+Z / Ctrl+D 등 단축키
- **문제**: `useEditorStore`에 undo/redo 로직은 있으나 키보드 바인딩 없음. `addEventListener('keydown')` 또는 단축키 훅 미사용.

### 2-3. DnD 키보드
- **문제**: `editor/page.tsx` DndContext에 `PointerSensor`, `MouseSensor`만 사용. `KeyboardSensor` 미사용으로 드래그 앤 드롭을 키보드로 수행 불가.

---

## 3. 스크린 리더와 시맨틱 정보 (Screen Reader Readiness)

### 3-1. 아이콘 버튼 aria-label/title
- **문제**: `RightSidebar.tsx:125-133` Align Items 아이콘 버튼에 aria-label 없음.
- **문제**: `RightSidebar.tsx:15-22` 컬러 피커 버튼에 aria-label 없음.
- **문제**: `CodeExportModal.tsx:23-28` 닫기(✕) 버튼에 aria-label 없음.

### 3-2. 드래그 핸들러
- **문제**: `BlockWrapper.tsx`, `DraggableBlock.tsx` 드래그 핸들에 `aria-roledescription` 및 동작 안내 미제공.

---

## 4. 시인성 및 사용성 오류 방어 (Visual Usability)

### 4-1. 비활성화 버튼 대비
- **문제**: `Button.tsx:11` `disabled:opacity-50` 적용. WCAG 4.5:1 기준으로 대비 부족 가능성. Undo 비활성화 시 희미하게 보일 수 있음.

### 4-2. 블록 삭제 UI
- **문제**: `removeBlock`은 store에 있으나 호출하는 UI(삭제 버튼, Floating 바) 미구현.

---

## 5. 모달 접근성

### 5-1. Reset 모달
- **문제**: 커스텀 모달 사용은 하지만 `role="dialog"`, `aria-modal`, `aria-labelledby` 미설정. 포커스 트랩 없음.

---

## 6. UI/UX 및 가독성 (test-ui-list.md)

### 6-1. Zero-Gravity Editing

#### 1-1. Floating Toolbar 플리핑
- **문제**: 블록 선택 시 Floating Toolbar 미구현 (`decision.md` P0-7: UI 미바인딩). 플리핑/뷰포트 검증 대상 없음.

#### 1-2. Bubble Menu
- **문제**: 텍스트 범위 드래그 선택 시 볼드 등 Bubble Menu 미구현. Lexical FloatingToolbarPlugin/BubbleMenu 검색 0건.

### 6-2. 시각적 피드백 및 트랜지션

#### 2-1. 드래그 Ghost Scale down
- **문제**: `DragOverlayContent.tsx:10` `scale-105` 적용으로 Ghost가 원본보다 **확대**됨. 체크리스트 요구(Scale down으로 드롭 위치 가리지 않기)와 반대.

#### 2-2. Drop Indicator 들여쓰기
- **문제**: `DropIndicator.tsx` 단순 수평 막대만 사용. 중첩 시 `marginLeft`/`paddingLeft` 등으로 깊이(Indentation) 구분 없음. 계층 구조 가시성 부족.

#### 2-3. Framer Motion layoutId
- **문제**: `layoutId` 검색 0건. 블록 순서 변경 시 Framer Motion 기반 부드러운 리오더 애니메이션 미적용. 기존 decision/plan에서 언급된 "블록 리오더 시 주변 요소 밀림" 미구현.

### 6-3. 가독성과 레이아웃 일관성

#### 3-1. 인풋박스 긴 변수명
- **문제**: RightSidebar `input`/`select`(`RightSidebar.tsx:213-223`, `256-265`)에 `text-overflow: ellipsis`, `overflow-x: auto` 미적용. `var(--color-brand-primary-light)` 등 긴 값 시 넘침 가능.

#### 3-2. Section/Container Grid 다단
- **문제**: `SectionPreview.tsx`, `ContainerPreview.tsx`에 `gridTemplateColumns`, `alignItems` 스타일 미적용. RightSidebar에서 2~4열 선택 시 `alignItems: 'stretch'` 토큰은 주입되나, Preview 컴포넌트가 해당 CSS 변수를 사용하지 않음. 다단 시 열 높이 정렬 동작 불가.

### 6-4. 환경 대응

#### 4-1. 뷰포트 전환 드롭다운
- **문제**: Desktop/Tablet/Mobile 전환 UI 미구현. 에디터 캔버스 너비 실시간 전환 불가.

#### 4-2. 좁은 창 시 캔버스
- **문제**: `EditorShell.tsx` 고정 `grid-cols-[var(--editor-sidebar-left-w)_1fr_var(--editor-sidebar-right-w)]` 사용. `min-width`, `min-content` 등 최소 캔버스 보장 없음. 창 축소 시 중앙 캔버스가 과도하게 압축될 수 있음.
