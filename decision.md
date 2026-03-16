# VIVIC 차세대 에디터 고도화 기획안

## 1. 현상 분석 (As-Is)

### 1.1 기술 스택

| 레이어 | 기술 | 비고 |
|---|---|---|
| Framework | Next.js (App Router) | `'use client'` 기반 SPA |
| Language | TypeScript | strict 아님, `any` 일부 존재 |
| State | Zustand + Immer | 단일 스토어, Undo/Redo 스택 포함 |
| DnD | `@dnd-kit/core` | `@dnd-kit/sortable` 미사용 |
| Validation | Zod | `EditorSchema` 검증용 |
| Style | Tailwind CSS v4 + CSS Variables | 디자인 토큰 시스템 |
| Monorepo | pnpm workspace + Turborepo | 5개 패키지 (`editor-core`, `shared/ui`, `shared/utils`, `entities`, `features`, `widgets`) |
| UI Components | `@vivic/ui` | Button, Input 2종만 존재 |

### 1.2 현재 구현된 기능

| 기능 | 상태 | 설명 |
|---|---|---|
| 블록 팔레트 (DnD 추가) | ✅ 완료 | 좌측 사이드바에서 캔버스로 드래그하여 블록 추가 |
| 캔버스 내 블록 이동 | ✅ 완료 | DropIndicator 기반 인덱스 지정 이동 |
| 블록 타입 | ⚠️ 최소 | Section, Container, Heading, Paragraph, Button (5종) |
| 블록 선택 & 속성 편집 | ✅ 완료 | 우측 패널에서 디자인 토큰 직접 편집 (raw text input) |
| Undo / Redo | ✅ 완료 | JSON.parse/stringify 기반 deep clone 스냅샷 |
| HTML Export | ✅ 완료 | HtmlTransformer (Strategy Pattern) |
| 다크모드 CSS 변수 | ⚠️ 선언만 | `.dark` 클래스 CSS Variable 선언은 있으나, 토글 UI 미구현 |
| 프리뷰 모드 | ⚠️ 상태만 | `previewMode` state 존재, 실제 전체 화면 프리뷰 UI 미구현 |
| 블록 복제 / 삭제 | ✅ 완료 | 스토어 액션 구현됨, UI 바인딩 미확인 |

### 1.3 데이터 구조 (Schema) 분석

```typescript
// 현재 BlockNode 구조
interface BlockNode {
  id: string;        // nanoid()
  type: string;      // 'section' | 'container' | 'heading' | 'paragraph' | 'button'
  props: Record<string, unknown>;   // 블록별 고유 속성 (text, level, href 등)
  tokens: DesignTokens;             // CSS Variable 매핑용 디자인 토큰
  children: BlockNode[];            // 중첩 트리 구조
}
```

**장점:**
- 트리 구조로 중첩 레이아웃 표현 가능
- `tokens`와 `props` 분리로 스타일/콘텐츠 관심사 분리
- `type` 기반 확장 가능 (Registry 패턴)
- Transformer를 통한 멀티 타겟 코드 생성 기반 마련

**한계점 및 기술적 부채:**
- **인라인 편집 불가**: 캔버스 내에서 텍스트를 직접 수정할 수 없고, 반드시 우측 패널을 거쳐야 함
- **Undo/Redo 비효율**: 매 동작마다 전체 스키마를 `JSON.parse(JSON.stringify())`로 복제 → O(n) 메모리 폭발 가능성
- **블록 타입 부족**: 실무에서 필요한 Image, Video, Divider, List, Form Input, Table 등 미지원
- **속성 편집 UX 부재**: 디자인 토큰을 raw text로 직접 입력 → 컬러 피커, 슬라이더, 드롭다운 등 시각적 편집 도구 없음
- **협업 불가**: 단일 사용자, 로컬 상태만 존재. 서버 동기화, 멀티 유저 개념 없음
- **영속성 없음**: 새로고침 시 모든 데이터 소실. 저장(persist) 로직 부재
- **이벤트/인터랙션 모델 미정의**: 블록에 onClick, onChange 등 사용자 인터랙션 바인딩 체계 없음
- **반응형(Responsive) 미지원**: 뷰포트 규격(Desktop/Tablet/Mobile) 전환 및 반응형 토큰 분기 없음
- **접근성(A11y) 미고려**: ARIA 속성, 키보드 네비게이션, 포커스 관리 전무

---

## 2. 기능 명세 (User Story + 우선순위)

### 2.1 UX Principles (Design Standard)

모든 기능 설계에 적용되는 기본 UX 원칙:

- **Zero-Gravity Editing**: 모든 편집 UI는 사용자의 시선(커서)을 따라다녀야 한다. 블록 선택 시 Floating Toolbar가 블록 상단에 등장하고, 텍스트 선택 시 Bubble Menu가 인라인으로 나타나며, 속성 편집은 컨텍스트에 가장 가까운 위치에서 이뤄진다. 사용자가 우측 패널까지 시선을 옮기는 것은 "보조 동선"이지 "주 동선"이 아니다.
- **Non-Destructive Properties**: 모든 스타일 변경은 `tokens` 객체 내에서만 반영되고, 원본 `BlockNode` 구조(`id`, `type`, `children`)는 절대 파괴되지 않는다. 이를 통해 Undo/Redo, 버전 히스토리, 테마 전환이 안전하게 작동한다.
- **Visual Feedback**: 드래그 앤 드롭 시 Drop Indicator(선형 하이라이트)뿐만 아니라, 반투명 Ghost Image(드래그 중인 블록의 축소판)와 주변 블록의 Layout Shift 애니메이션(Framer Motion `layoutId`)을 함께 제공하여, 사용자가 드롭 위치를 직관적으로 예측할 수 있게 한다.

---

### P0 — Must Have (MVP 완성 필수)

| # | 기능 | User Story | 비고 |
|---|---|---|---|
| P0-1 | **인라인 텍스트 편집** | 사용자는 캔버스 위의 Heading/Paragraph를 더블클릭하여 텍스트를 직접 수정할 수 있다 | Lexical 또는 contentEditable |
| P0-2 | **블록 타입 확장** | 사용자는 Image, Divider, Spacer, List, Link 블록을 추가할 수 있다 | Registry에 정의 추가 |
| P0-3 | **시각적 속성 편집 UI** | 사용자는 컬러 피커, 스페이싱 슬라이더, 폰트 셀렉터 등을 통해 직관적 스타일 편집을 한다 | RightSidebar 전면 개편 |
| P0-4 | **프로젝트 저장 / 불러오기** | 사용자는 작업물을 저장하고 다시 불러올 수 있다 | Phase 1: localStorage, Phase 2: API |
| P0-5 | **다크모드 토글** | 사용자는 에디터 UI의 라이트/다크 모드를 전환할 수 있다 | CSS Variable은 이미 선언됨 |
| P0-6 | **프리뷰 모드** | 사용자는 에디터 UI 없이 캔버스 결과물만 전체 화면으로 확인할 수 있다 | `previewMode` state 활용 |
| P0-7 | **블록 액션 툴바** | 사용자는 블록 선택 시 복제/삭제/이동 아이콘을 floating toolbar로 조작할 수 있다 | 현재 스토어 액션은 있으나 UI 미바인딩 |
| P0-8 | **반응형 뷰포트 전환** | 사용자는 Desktop/Tablet/Mobile 뷰포트 크기를 전환하여 캔버스를 확인할 수 있다 | 캔버스 컨테이너 width 제어 |

### P1 — Should Have (제품 차별화)

| # | 기능 | User Story | 비고 |
|---|---|---|---|
| P1-1 | **슬래시(/) 커맨드** | 사용자는 캔버스 빈 영역에서 `/`를 입력하여 블록 추가 메뉴를 빠르게 열 수 있다 | Command palette |
| P1-2 | **키보드 단축키** | 사용자는 Ctrl+Z(Undo), Ctrl+Shift+Z(Redo), Delete(삭제), Ctrl+D(복제) 등을 사용할 수 있다 | Global hotkey handler |
| P1-3 | **멀티 Transformer** | 사용자는 HTML 외에 React JSX, Tailwind HTML 등 다양한 형식으로 코드를 내보낼 수 있다 | Transformer 인터페이스 확장 |
| P1-4 | **블록 트리 뷰 (Layers Panel)** | 사용자는 좌측에서 블록 계층을 트리 형태로 보고, 드래그하여 순서를 변경할 수 있다 | Notion-like outline |
| P1-5 | **세련된 툴바 애니메이션** | 블록 선택/호버 시 부드러운 floating toolbar 등장, 사이드바 접기/펼치기 전환 효과 | Framer Motion |
| P1-6 | **Typography 시스템 강화** | 사용자는 미리 정의된 타이포그래피 프리셋(Display, Title, Body, Caption)을 원클릭 적용할 수 있다 | 토큰 프리셋 매핑 |
| P1-7 | **이미지 업로드 & 미디어 관리** | 사용자는 드래그 또는 파일 선택으로 이미지를 업로드하고 블록에 삽입할 수 있다 | FileReader → S3/R2 |
| P1-8 | **버전 히스토리** | 사용자는 이전 저장 버전 목록을 보고, 특정 시점으로 복원할 수 있다 | Undo 스택과 별도의 Named Snapshot |
| P1-9 | **마크다운 실시간 렌더링** | 사용자가 `**bold**`, `# heading` 등을 입력하면 즉시 서식이 적용된다 | 인라인 편집 위에 구축 |

### P2 — Nice to Have (장기 차별화)

| # | 기능 | User Story | 비고 |
|---|---|---|---|
| P2-1 | **실시간 동시 편집 (Collaboration)** | 여러 사용자가 동시에 같은 프로젝트를 편집하고, 각자의 커서를 실시간으로 볼 수 있다 | CRDT (Yjs) + WebSocket |
| P2-2 | **코멘트 시스템** | 사용자는 특정 블록에 코멘트를 남기고 스레드 형태로 토론할 수 있다 | 블록 ID 기반 anchor |
| P2-3 | **AI 문장 완성** | 사용자가 텍스트를 작성 중 Tab을 누르면 AI가 다음 문장을 제안한다 | LLM API 연동 (OpenAI/Claude) |
| P2-4 | **AI 요약 / 톤 변경** | 사용자는 선택한 텍스트 블록의 내용을 AI로 요약하거나 말투를 변경할 수 있다 | Context menu + LLM |
| P2-5 | **AI 레이아웃 생성** | 사용자가 "랜딩 페이지 만들어줘"라고 입력하면 AI가 블록 스키마를 생성해 캔버스에 배치한다 | JSON Schema 생성 → addBlock |
| P2-6 | **커스텀 코드 블록** | 사용자는 HTML/CSS/JS를 직접 작성하여 캔버스에 임베드할 수 있다 | sandboxed iframe |
| P2-7 | **템플릿 시스템** | 사용자는 미리 만들어진 페이지 템플릿(Landing, Blog, Portfolio)을 선택하여 시작할 수 있다 | JSON 프리셋 + UI Picker |
| P2-8 | **플러그인 아키텍처** | 외부 개발자가 커스텀 블록 타입과 Transformer를 플러그인으로 등록할 수 있다 | Registry 확장 + Dynamic import |

---

## 3. 기술 설계

### 3.1 아키텍처 변경안 요약

```
현재: BlockNode (plain JSON tree) → Zustand 단일 스토어 (JSON deep clone) → HTML Transformer

목표: BlockNode (확장 스키마)
        ↕ Immer Patches (delta-based undo/redo)
      Zustand 모듈 분리 → Plugin Registry → Multi-Transformer
        ↕ (P2: Yjs CRDT)          ↕
      Persistence Layer         AI Service Layer
      (localStorage → API)
        ↕
      Global Theme Provider (CSS Variables injection)
```

### 3.2 핵심 라이브러리 추천

| 영역 | 현재 | 추천 | 사유 |
|---|---|---|---|
| State History | JSON.parse/stringify deep clone | **Immer Patches** (`produceWithPatches`) | 전체 트리 복제 대신 변경 diff(patch/inversePatch)만 저장. 메모리 O(전체)→O(변경분). CRDT 도입 시 patch 단위 동기화와 자연스럽게 호환 |
| 인라인 텍스트 편집 | 없음 | **Lexical** (Meta 제작) | Tiptap(ProseMirror)보다 번들이 가볍고, 노드 단위 모듈화가 블록 에디터 구조에 최적화됨. `LexicalComposer` + `ContentEditable` 조합으로 Heading/Paragraph 블록 내 WYSIWYG 즉시 적용 가능 |
| 애니메이션 | 없음 | **Framer Motion** | `layoutId`를 활용한 Shared Element Transition — 사이드바 접기/펼치기 시 캔버스 리사이징, 블록 리오더 시 주변 요소 자연스러운 밀림 애니메이션, Floating Toolbar 등장/퇴장 |
| 컬러 피커 | 없음 | **@uiw/react-color** 또는 직접 구현 | 경량, headless. 디자인 토큰 편집에 적합 |
| 아이콘 | 없음 (텍스트로 대체) | **Lucide React** | Feather Icons 포크, 트리셰이킹 지원, 경량 |
| 키보드 단축키 | 없음 | 커스텀 `useHotkeys` 훅 | 의존성 최소화, 프로젝트 컨벤션 유지 |
| 영속성 | 없음 | **zustand/middleware/persist** → Phase 2: REST API | 기존 Zustand와 자연스럽게 통합 |
| 코드 하이라이팅 | 없음 (pre + 녹색 텍스트) | **Shiki** | WASM 기반, 정적 하이라이팅에 적합. Next.js와 호환성 우수 |
| CRDT (P2) | 없음 | **Yjs** + `y-websocket` | 트리 구조 CRDT에 가장 성숙한 라이브러리. BlockNode를 Y.Map/Y.Array로 매핑 |
| AI (P2) | 없음 | **Vercel AI SDK** (`ai` 패키지) | Next.js + streaming 최적화, Edge Runtime 호환 |

### 3.3 스키마 확장안

현재 `BlockNode`를 그대로 유지하면서 점진적으로 확장:

```typescript
// Phase 1: 기존 호환 유지 + 메타데이터 확장
interface BlockNode {
  id: string;
  type: string;
  props: Record<string, unknown>;
  tokens: DesignTokens;
  children: BlockNode[];
  // ── 신규 (optional이므로 기존 호환) ──
  locked?: boolean;           // 편집 잠금
  hidden?: boolean;           // 캔버스 숨김
  responsive?: {              // 뷰포트별 토큰 오버라이드
    tablet?: Partial<DesignTokens>;
    mobile?: Partial<DesignTokens>;
  };
}

// Phase 2: 협업용 메타데이터
interface BlockMeta {
  comments?: Comment[];
  lastEditedBy?: string;
  lastEditedAt?: string;
}
```

### 3.4 Zustand 스토어 분리안

현재 단일 스토어에 모든 상태가 집중되어 있다. 규모 확장 시 다음과 같이 모듈별 분리 권장:

| 스토어 | 책임 |
|---|---|
| `useEditorStore` (유지) | 스키마, 블록 CRUD, undo/redo (Immer Patches 기반) |
| `useUIStore` (신규) | selectedBlockId, previewMode, sidebarOpen, viewport, theme |
| `useExportStore` (신규) | exportModalOpen, generatedCode, selectedTransformer |
| `useThemeStore` (신규) | 글로벌 디자인 토큰, 테마 프리셋 관리 |
| `useAIStore` (P2) | AI 제안 상태, streaming 텍스트, 요청 이력 |

### 3.5 EditorAction 인터페이스 (Command Pattern)

블록 편집 시 '실시간성'과 '성능'을 모두 잡기 위해, 모든 편집 동작을 명시적 Action 객체로 추상화한다:

```typescript
interface EditorAction {
  type: 'UPDATE_PROP' | 'UPDATE_TOKEN' | 'MOVE_BLOCK' | 'ADD_BLOCK' | 'REMOVE_BLOCK';
  blockId: string;
  payload: unknown;
  undoable: boolean;  // 미세한 마우스 이동, 실시간 슬라이더 조작 등은 false → Undo 스택 제외
  batchKey?: string;  // 같은 batchKey를 가진 연속 액션은 하나의 Undo 단위로 병합
}
```

**설계 의도:**
- `undoable: false`로 마크된 액션은 Immer Patch를 생성하되 undoStack에 push하지 않음 → 컬러 피커 드래그 중 매 프레임의 변경이 스택을 오염시키지 않음
- `batchKey`로 연속 입력(텍스트 타이핑, 슬라이더 드래그)을 debounce 없이 하나의 Undo 단위로 묶음
- 향후 CRDT 동기화 시 Action → Patch → Y.js operation 파이프라인의 진입점

### 3.6 시각적 Flexbox 레이아웃 제어 설계

#### 문제
현재 `Section`/`Container` 블록에 `display: flex`, `flexDirection`, `gap` 등의 토큰이 있지만, 사용자는 이 값들을 CSS 문자열로 직접 타이핑해야 한다. Figma나 Webflow처럼 시각적으로 정렬/간격을 조절하는 UI가 필요하다.

#### UI 설계

```
┌─────────────────────────────────┐
│  Layout                         │
│  ┌─────┐ ┌─────┐ ┌─────┐       │
│  │ Row │ │ Col │ │ Wrap│  ← Direction 토글(icon)
│  └─────┘ └─────┘ └─────┘       │
│                                 │
│  Align   ⬆ ⬇ ⬅ ➡ ⬛  ← 5-position grid (start/center/end/stretch/between)
│                                 │
│  Justify ⬆ ⬇ ⬅ ➡ ⬛  ← 동일 5-position grid
│                                 │
│  Gap     [====●====]  12px      │  ← 슬라이더 + 수치 input
│                                 │
│  Padding [====●====]  16px      │  ← 4방향 개별/잠금 토글
│  ┌──┬──┬──┬──┐                  │
│  │ T│ R│ B│ L│  🔒              │
│  └──┴──┴──┴──┘                  │
└─────────────────────────────────┘
```

#### 데이터 구조 매핑

```typescript
// DesignTokens 확장 — 기존 필드 그대로 활용, 추가 필드 없음
// UI 컴포넌트가 tokens 읽기/쓰기를 "시각적 위젯"으로 중개할 뿐

// RightSidebar의 Layout 섹션 컴포넌트
interface FlexboxControlProps {
  tokens: DesignTokens;
  onChange: (patch: Partial<DesignTokens>) => void;
}

// Direction 토글 → tokens.flexDirection = 'row' | 'column' | 'row-reverse' | 'column-reverse'
// Align 그리드 → tokens.alignItems = 'flex-start' | 'center' | 'flex-end' | 'stretch'
// Justify 그리드 → tokens.justifyContent = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around'
// Gap 슬라이더 → tokens.gap = 'var(--space-N)' (프리셋 스냅) 또는 'Npx' (자유 입력)
// Padding → tokens.padding 파싱/조합 (단일값 ↔ 4방향 분리)
```

**핵심 결정:**
- 새로운 스키마 필드를 추가하지 않고, 기존 `tokens` 내의 `flexDirection`, `alignItems`, `justifyContent`, `gap`, `padding` 값을 시각적 위젯이 읽고 쓰는 방식. Non-Destructive 원칙 준수.
- 컨테이너 블록(`acceptsChildren: true`)이 선택되었을 때만 Layout 섹션이 표시됨
- Gap/Padding 슬라이더는 디자인 토큰 프리셋(`var(--space-2)` ~ `var(--space-8)`) 스냅 포인트를 기본 제공하되, 자유 입력도 허용

### 3.7 렌더링 성능 최적화 전략

블록 수가 50+ 이상으로 늘어날 때 캔버스 렌더링이 버벅거리지 않도록 다층 최적화를 적용한다.

#### 전략 1: React.memo + 안정적 참조 (즉시 적용 가능)

```typescript
// 현재 문제: useEditorStore에서 schema.rootBlock 전체를 구독 → 어떤 블록이든 변경 시 전체 트리 리렌더

// 해결: 블록별 격리 구독
// BlockWrapper에서 자신의 node만 selector로 구독
const node = useEditorStore(
  useCallback((state) => findNodeById(state.schema.rootBlock, nodeId), [nodeId])
);

// BlockRenderer를 React.memo로 래핑
export const BlockRenderer = React.memo(function BlockRenderer({ nodeId }: { nodeId: string }) {
  // Props로 node 객체 대신 nodeId만 받고, 내부에서 구독
  // → 다른 블록 변경 시 이 블록은 리렌더 되지 않음
});
```

**영향 범위:** `BlockRenderer`, `BlockWrapper`, 각 `*Preview` 컴포넌트

#### 전략 2: Immer Patches 기반 Partial Update

Immer Patches를 도입하면 "어떤 블록이 변경되었는지" 경로 정보(`path`)를 정확히 알 수 있다:

```typescript
const [nextState, patches] = produceWithPatches(state.schema, (draft) => {
  const node = findNodeById(draft.rootBlock, blockId);
  if (node) node.tokens = { ...node.tokens, ...newTokens };
});
// patches = [{ op: 'replace', path: ['rootBlock', 'children', 2, 'tokens', 'backgroundColor'], value: '...' }]
// → path[2]에서 변경된 블록의 인덱스를 추출 → 해당 블록만 리렌더 트리거
```

#### 전략 3: 대규모 트리 가상화 (Phase 2+)

블록이 100+개를 넘어가면 DOM 노드 자체를 줄여야 한다:

- 캔버스 스크롤 영역에 **가상 스크롤** 적용 → 뷰포트에 보이는 블록만 렌더
- 단, 중첩 트리 구조에서의 가상화는 일반 리스트보다 복잡하므로, 1차로는 depth-1 레벨(root 직계 자식)에만 가상화 적용
- 라이브러리: `@tanstack/react-virtual` (이미 TanStack 생태계 사용 중이므로 일관성 유지)

#### 전략 4: Selection/Highlight 분리

```typescript
// 고비용 연산 (style 계산)과 저비용 연산 (선택 상태)을 구독 레벨에서 분리
// → useUIStore에 selectedBlockId를 분리하면, 블록 선택 시 schema 구독 컴포넌트는 리렌더 되지 않음
```

**우선순위:** 전략 1 (Phase 1 즉시) → 전략 2 (Immer Patches 도입 시 함께) → 전략 4 (스토어 분리 시) → 전략 3 (Phase 2 필요 시)

### 3.8 글로벌 디자인 토큰(Theme) 관리 및 주입 방식

#### 문제

현재 각 블록의 `tokens`에 `var(--color-primary)`, `var(--space-4)` 등 CSS Variable 참조가 하드코딩되어 있다. "primary 색상을 바꾸고 싶다"면 CSS 파일(`globals.css`)을 직접 수정해야 하며, 사용자가 런타임에 테마를 커스터마이징할 방법이 없다.

#### 설계: 2-Tier Token Architecture

```
┌──────────────────────────────────────────────┐
│  Tier 1: Global Theme (EditorSchema 레벨)     │
│  ┌────────────────────────────────────────┐  │
│  │ theme: {                               │  │
│  │   colors: {                            │  │
│  │     primary: '#6366f1',                │  │
│  │     secondary: '#06b6d4',              │  │
│  │     neutral-50: '#fafafa',             │  │
│  │     ...                                │  │
│  │   },                                   │  │
│  │   spacing: { 1: '0.25rem', ... },      │  │
│  │   typography: {                        │  │
│  │     fontFamily: 'Inter, sans-serif',   │  │
│  │     scale: { xs: '0.75rem', ... }      │  │
│  │   },                                   │  │
│  │   radii: { sm: '0.25rem', ... }        │  │
│  │ }                                      │  │
│  └────────────────────────────────────────┘  │
│          ↓ CSS Variable 주입                   │
│  :root { --color-primary: #6366f1; ... }      │
│                                              │
├──────────────────────────────────────────────┤
│  Tier 2: Block Token (BlockNode 레벨)         │
│  tokens: {                                   │
│    backgroundColor: 'var(--color-primary)',   │  ← 글로벌 토큰 참조
│    padding: 'var(--space-4)',                 │
│  }                                           │
└──────────────────────────────────────────────┘
```

#### 데이터 구조 확장

```typescript
// EditorSchema에 theme 필드 추가
interface EditorSchema {
  version: string;
  projectName: string;
  rootBlock: BlockNode;
  metadata: { createdAt: string; updatedAt: string; };
  // ── 신규 ──
  theme: ThemeTokens;
}

interface ThemeTokens {
  colors: Record<string, string>;     // { primary: '#6366f1', secondary: '#06b6d4', ... }
  spacing: Record<string, string>;    // { '1': '0.25rem', '2': '0.5rem', ... }
  typography: {
    fontFamily: string;
    scale: Record<string, string>;    // { xs: '0.75rem', sm: '0.875rem', ... }
  };
  radii: Record<string, string>;      // { sm: '0.25rem', md: '0.375rem', ... }
}
```

#### 주입 메커니즘

```typescript
// ThemeProvider 컴포넌트 (CanvasContainer 상위에 배치)
function ThemeInjector() {
  const theme = useEditorStore(state => state.schema.theme);

  useEffect(() => {
    const root = document.documentElement;
    // 글로벌 토큰을 CSS Variable로 주입
    Object.entries(theme.colors).forEach(([key, value]) => {
      root.style.setProperty(`--color-${key}`, value);
    });
    Object.entries(theme.spacing).forEach(([key, value]) => {
      root.style.setProperty(`--space-${key}`, value);
    });
    // ... typography, radii 동일
  }, [theme]);

  return null;
}
```

#### 테마 편집 UI

- TopBar 또는 RightSidebar에 "Theme" 탭 추가
- Primary/Secondary 컬러, 폰트 패밀리, 기본 radius 등을 시각적으로 편집
- **테마 프리셋** 지원: "Modern", "Classic", "Brutalist" 등 미리 정의된 `ThemeTokens` 객체를 원클릭 적용
- 테마 변경 시 기존 블록의 `tokens`는 수정 불필요 (이미 `var(--color-primary)` 등 참조 형태이므로)

#### 코드 생성과의 연동

```typescript
// HtmlTransformer가 theme 데이터를 :root CSS로 변환
transform(schema: EditorSchema): TransformResult {
  const themeCss = Object.entries(schema.theme.colors)
    .map(([k, v]) => `--color-${k}: ${v};`)
    .join('\n    ');

  return {
    code: `<style>:root { ${themeCss} }</style>` + generateHtml(...)
  };
}
```

**핵심 이점:**
- 블록별 토큰은 글로벌 변수를 참조만 하므로, 테마 변경 = CSS Variable 값만 교체 → 모든 블록에 즉시 반영
- Export 시 테마 값이 `:root` CSS로 함께 출력 → 독립 실행 가능한 HTML
- Non-Destructive: 테마를 바꿔도 개별 블록의 `tokens` 객체는 변경되지 않음

---

## 4. 단계별 로드맵

### Phase 1: MVP 완성 (2~3주)

> 목표: "데모 가능한 수준"의 완결된 제품

- [ ] **Immer Patches 기반 Undo/Redo 리팩토링** (기존 JSON deep clone 대체)
- [ ] P0-5 다크모드 토글 (TopBar에 버튼 + `document.documentElement.classList.toggle('dark')`)
- [ ] P0-6 프리뷰 모드 (previewMode 시 EditorShell 대신 캔버스만 full-screen 렌더)
- [ ] P0-7 블록 액션 Floating Toolbar (선택 블록 상단에 복제/삭제 아이콘 — Framer Motion 적용)
- [ ] P0-1 인라인 텍스트 편집 (Lexical `ContentEditable` + onBlur 동기화)
- [ ] P0-3 시각적 속성 편집 UI (컬러 피커, Flexbox 레이아웃 컨트롤, spacing 슬라이더)
- [ ] P0-4 localStorage 저장/불러오기 (zustand persist middleware)
- [ ] P0-2 블록 타입 확장 (Image, Divider, Spacer → Registry 등록 + Preview 컴포넌트)
- [ ] P0-8 반응형 뷰포트 전환 (TopBar에 Desktop/Tablet/Mobile 토글)
- [ ] React.memo + nodeId 기반 구독 최적화 (렌더링 성능 기본 수준 확보)
- [ ] Lucide React 아이콘 도입 (좌측 팔레트, 툴바)
- [ ] Export 모달 Syntax Highlighting (Shiki)

### Phase 2: 차별화 기능 (3~4주)

> 목표: 경쟁 제품 대비 "이거 있어서 쓰는" 기능

- [ ] P1-1 슬래시(/) 커맨드 팔레트
- [ ] P1-2 키보드 단축키 시스템
- [ ] P1-3 Tailwind HTML / React JSX Transformer 추가
- [ ] P1-4 블록 트리 뷰 (Layers Panel)
- [ ] P1-5 Framer Motion `layoutId` 기반 고급 UI 애니메이션 (블록 리오더, 사이드바 전환)
- [ ] P1-6 Typography 프리셋 시스템
- [ ] P1-7 이미지 업로드
- [ ] P1-8 Named Version Snapshot (Save as Version)
- [ ] P1-9 마크다운 숏컷 렌더링
- [ ] Zustand 스토어 모듈 분리 (useUIStore, useExportStore, useThemeStore)
- [ ] 글로벌 Theme 편집 UI + 테마 프리셋 시스템
- [ ] 대규모 트리 가상화 검토 (`@tanstack/react-virtual`)

### Phase 3: 협업 & AI (4~6주)

> 목표: SaaS 서비스 수준의 완성도

- [ ] P2-1 Yjs CRDT + WebSocket 실시간 동시 편집
- [ ] P2-2 블록 코멘트 시스템
- [ ] P2-3 AI 문장 완성 (Tab 제안)
- [ ] P2-4 AI 요약 / 톤 변경
- [ ] P2-5 AI 레이아웃 생성 (프롬프트 → JSON Schema)
- [ ] P2-6 커스텀 코드 블록 (sandboxed iframe)
- [ ] P2-7 템플릿 시스템
- [ ] P2-8 플러그인 아키텍처 (외부 블록/트랜스포머 등록)
- [ ] 서버 API 영속화 (DB 연동)
- [ ] 사용자 인증 (Auth)

---

## 5. 리스크 & Trade-off 요약

| 리스크 | 영향 | 완화 전략 |
|---|---|---|
| Immer Patches 전환 비용 | 기존 undo/redo 로직 전면 재작성 | `produceWithPatches` 래퍼 함수 하나로 기존 `set()` 호출 패턴 유지. 마이그레이션 범위 최소화 |
| Lexical 학습 곡선 | 커스텀 노드/플러그인 이해 필요 | 초기엔 기본 `RichTextPlugin`만 사용, 블록별 Lexical 인스턴스 격리로 복잡도 차단 |
| Framer Motion 번들 | ~30KB gzipped 추가 | `LazyMotion` + `domAnimation` 피처 번들로 최소화. 필수 컴포넌트만 `m.*` 사용 |
| 글로벌 Theme + 블록 Token 충돌 | 사용자가 블록에 하드코딩 값(`#ff0000`)을 넣으면 테마 변경 시 반영 안됨 | UI에서 "토큰 참조" vs "커스텀 값" 구분 표시 + 경고 |
| CRDT 도입 복잡도 | 기존 Zustand 상태 모델과 이중 관리 | Yjs를 single source of truth로 설정, Zustand는 파생 상태만 관리 |
| 블록 타입 폭발 | Preview 컴포넌트 1:1 대응 필요 | Registry + dynamic import + 제네릭 FallbackPreview |
| AI 기능 비용 | API 호출 과금 | 토큰 제한 + rate limiting + 캐싱 |
| 대규모 블록 렌더링 | 100+ 블록 시 프레임 드롭 | Phase 1: memo + 격리 구독, Phase 2: 가상 스크롤 |

---

> **⚠️ 이 문서는 코드 수정 없이 분석 및 기획만을 담고 있습니다. 모든 구현은 최종 승인 후 진행합니다.**
