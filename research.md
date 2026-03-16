# QA 엣지 케이스 심층 분석 보고서 (Research & Analysis)

본 문서는 `test-result.md`에서 제기된 2가지 엣지 케이스(Edge Case)의 발생 원인을 코드 레벨에서 심층 분석하고, 리스크를 해소하기 위한 아키텍처적 해결 방안을 정의한 시니어 개발자 관점의 문서입니다.

## 1. RightSidebar 슬라이더 동기화 및 Patch 누락 문제

### 1.1 현상 및 문제 정의
- **위험 지점**: `RightSidebar.tsx`의 Gap 슬라이더 조정 시, `onChange` 핸들러에서 `undoable: false`로 상태를 갱신하고, `onMouseUp`에서 `undoable: true`로 최종 커밋하는 구조를 채택함.
- **발견된 문제**: 사용자가 드래그를 마치고 마우스를 놓는(Mouse Up) 시점에서의 값이 마지막 `onChange` 틱의 값과 **완전히 동일할 경우**, Zustand의 Immer 미들웨어(`produceWithPatches`)는 객체의 상태 변경 내역(Diff)을 감지하지 못해 패치를 생성하지 않는다(`patches.length === 0`).
- **결과**: `useEditorStore.ts`의 `mutateSchema` 로직은 패치가 비어있으면 `undoStack`에 상태를 푸시하지 않으므로, 슬라이더 조작의 전체 내역이 히스토리에 아예 기록되지 않는 버그가 발생한다.

### 1.2 관련 대상 파일 및 의존성 분석
- `apps/web/src/widgets/right-sidebar/RightSidebar.tsx`: Range Input DOM 이벤트 발생지 (`onChange`, `onMouseUp`)
- `apps/web/src/shared/store/useEditorStore.ts`: `mutateSchema` 및 Immer `produceWithPatches` 로직 처리부

### 1.3 해결 방안 (Resolution Strategy)
- **접근법**: 가장 간결하고 안전한 React 생태계 표준(Debounce Hook)을 도입하여, UI 패널과 스토어 업데이트 책임을 분리한다.
- **수정 가이드**:
  1. `RightSidebar` 컴포넌트 내에서 슬라이더 조작 시 `localGap` 등 **로컬 상태(Local State)**를 사용하여 즉각적인 UI 렌더링을 처리한다.
  2. `useDebounce` 혹은 `setTimeout` 기반의 Custom Hook을 활용하여 드래그 중에는 스토어 콜을 지연시킨다.
  3. 드래그가 멈추거나 지정된 시간(예: 300ms) 동안 변경이 없으면, 그때 단 한 번 `updateBlockTokens(id, {gap: localValue}, true)`를 `undoable: true` 상태로 호출한다.
  4. 캔버스의 실시간 반응(Zero-gravity)을 희생하지 않으려면, 커스텀 훅보다는 드래그 시작(`onPointerDown`) 시 스냅샷 변수를 `useRef`로 캐싱해두고, `onPointerUp` 시 강제로 커스텀 패치를 밀어넣는 우회로를 작성하거나, `RightSidebar`에서만 국지적인 커밋 래퍼 함수를 적용해야 한다.

---

## 2. Lexical 인라인 에디터 Unmount 시 데이터 유실 문제

### 2.1 현상 및 문제 정의
- **위험 지점**: `ParagraphPreview.tsx`에서 노드가 비선택 상태(`!isSelected`)가 되면 즉각적으로 `isEditing`을 `false`로 바꿔 `<LexicalInlineEditor>`를 DOM에서 언마운트(Unmount)함.
- **발견된 문제**: Lexical 에디터가 언마운트되는 속도가 DOM Event인 `blur` 이벤트의 콜백 발동 속도보다 빠를 수 있다. 즉, `onBlur` 훅이 트리거되기도 전에 Lexical 렌더링 트리가 날아가버려, `updateBlockProps`가 호출되지 않고 편집 중이던 텍스트 데이터 증발(Reset)이라는 **레이스 컨디션(Race Condition)**이 발생한다.

### 2.2 관련 대상 파일 및 의존성 분석
- `apps/web/src/entities/block/previews/ParagraphPreview.tsx`: 편집 모드 진입/해제 플래그(`isEditing`) 및 조건부 렌더링 통제 로직
- `apps/web/src/features/inline-edit/LexicalInlineEditor.tsx`: `OnBlurPlugin` 내부의 DOM Event Listener 할당 및 해제 메커니즘
- `apps/web/src/shared/store/useEditorStore.ts`: 스키마 업데이트 목적지 (`updateBlockProps`)

### 2.3 해결 방안 (Resolution Strategy)
- **접근법**: React 라이프사이클(Lifecycle)의 언마운트(`useEffect` Cleanup) 시점에 무조건 최신 텍스트 상태를 스토어로 강제 동기화(Flush)하는 방어 코드를 작성한다.
- **수정 가이드**:
  1. `LexicalInlineEditor.tsx` 내의 `OnBlurPlugin`에서 반환하는 Cleanup 콜백 함수 내부에 `editor.getEditorState().read(...)` 로직을 그대로 이식한다.
  2. 컴포넌트가 파괴될 때(=사용자가 급작스럽게 바깥이나 다른 블록을 클릭해 `isSelected`가 풀리며 Unmount 당할 때), 가장 마지막으로 편집된 `getTextContent()` 데이터를 스토어에 `updateBlockProps`로 쏜다.
  3. 언마운트와 `blur` 이벤트가 동시에 혹은 순차적으로 발동되어 `updateBlockProps`가 두 번 호출되더라도 안심할 수 있다. Immer(`produceWithPatches`)는 중복 텍스트 변경 이벤트 발생 시 객체 비교를 통해 "변경점 없음(Diff empty)"으로 판단, 추가 패치를 생성하지 않아 Undo/Redo 스택 구조체에 하등 해악을 끼치지 않는다.

> **종합**: 이상 2가지 엣지 케이스는 단순 렌더링 이슈를 넘어, 유저 관점에서 데이터 유실(Data Loss 및 History Loss) 직결 버그를 유발합니다. 분석된 내용을 차기 수정안이나 구현 페이즈에 즉각 반영 가능한 수준으로 검증 완료했습니다. (본 분석 단계 후 코드 작성 지시 대기)
