# study.md — Vivic 프로젝트 기술 성장 가이드

> **대상:** 3년차 FE 개발자 → 시니어 아키텍트 도약  
> **프로젝트:** Vivic Low-Code Editor  
> **원칙:** 답을 주지 않는다. 직접 부딪히고, 왜 그런지 깨닫게 한다.  
> **버전:** 0.4.0 (plan.md 오버 엔지니어링 검토 반영)

---

## 1. Deep Dive Points — 핵심 기술 난제 3가지

### 난제 1: 재귀적 블록 트리 렌더링과 성능의 균형

**문제의 본질:**  
`BlockRenderer`는 `BlockNode` 트리를 재귀적으로 순회하며 렌더링한다. 블록이 50개 이상, 깊이 5단 이상이 되면 **한 블록의 토큰 변경이 전체 캔버스를 리렌더링**할 수 있다.

**깊이 파야 할 것들:**

| 주제 | 질문 | 왜 이게 중요한가 |
|------|------|-----------------|
| React 렌더링 사이클 | `React.memo`를 걸면 뭐가 달라지는가? `children` prop이 매번 새 배열이면 memo가 무력화되지 않는가? | 시니어가 되려면 "memo를 걸면 성능이 좋아진다"가 아니라 **"memo가 언제 무력화되는지"**를 알아야 한다 |
| Immer 구조적 공유 | `produce` 결과에서 변경되지 않은 하위 노드의 참조는 유지되는가? | Immer + memo 조합의 핵심. 이걸 모르면 최적화를 해도 왜 되는지 설명 못 한다 |
| Zustand selector 깊이 | `useEditorStore(s => s.schema.rootBlock)` vs `selectBlockById(id)` — 어느 쪽이 더 세밀한 구독인가? | selector의 반환값이 참조적으로 같으면 리렌더가 발생하지 않는다. 이 원리를 체감해야 한다 |

**직접 실험할 것:**
1. `BlockRenderer` 내부에 `console.count('Render: ' + node.id)` 추가 → 블록 50개 상태에서 1개 토큰 변경 시 **몇 개가 리렌더되는지** 측정
2. `React.memo` 적용 전후 비교
3. React DevTools Profiler로 "불필요한 렌더"를 시각적으로 확인

---

### 난제 2: Zustand Store 설계 — "파생 상태를 어디에 둘 것인가"

**문제의 본질:**  
plan.md v0.3.0까지는 `getSelectedBlock()`을 Store 메서드로 두고 있었다.  
v0.4.0에서 **독립 selector로 분리**한 이유를 정확히 이해해야 한다.

**핵심 차이:**

```
Store 메서드: getSelectedBlock = () => get().schema 에서 탐색
  → 호출할 때마다 O(n) 트리 탐색. 메모이제이션 없음.
  → 컴포넌트가 매 렌더마다 호출하면 매번 탐색 반복.

독립 selector: useEditorStore(selectSelectedBlock)
  → Zustand가 이전 반환값과 === 비교.
  → 같으면 리렌더 건너뜀. 재계산도 안 함.
  → 결론: "읽기 전용 파생 데이터"는 Store 밖 selector로.
```

**깊이 파야 할 것들:**

| 주제 | 질문 |
|------|------|
| selector 내부 새 객체 생성 | `state => ({ a: state.x, b: state.y })`가 왜 무한 리렌더를 유발하는가? `useShallow`는 이걸 어떻게 해결하는가? |
| Store 분리 시점 | `previewMode`(UI)와 `schema`(도메인)가 같은 스토어에 있을 때, `setPreviewMode()`가 캔버스를 리렌더하는가? |
| slice 패턴 | 스토어가 커지면 어떻게 분리하는가? zustand의 `StateCreator` 타입은 어떻게 작동하는가? |

**직접 실험할 것:**
1. `selectSelectedBlock`을 Store 메서드 버전과 독립 selector 버전 두 가지로 구현하고, `console.count`로 호출 횟수 비교
2. `useShallow` 없이 `state => ({ a, b })` 패턴을 사용했을 때 실제로 무한 루프가 발생하는지 확인

---

### 난제 3: Transformer — "문자열 이어붙이기"에서 시작하되, 한계를 알기

**문제의 본질:**  
코드 생성은 결국 재귀적 문자열 조합이다. 하지만 들여쓰기, import 수집, 중복 클래스 제거 등은 **단순 concat으로 안 되는 문제**가 터진다.

**깊이 파야 할 것들:**

| 주제 | 질문 | 이 프로젝트에서의 체감 시점 |
|------|------|--------------------------|
| 들여쓰기 관리 | `depth` 파라미터로 들여쓰기를 넣으면 코드가 복잡해진다. 더 나은 방법은? | Phase 4에서 3단 중첩 블록 변환 시 |
| Import 수집 | React JSX 모드에서 `import { Button } from '...'`을 중복 없이 모으려면? | Mode C 구현 시 |
| AST의 필요성 | 문자열 기반의 한계를 언제 체감하는가? AST 기반이 이 프로젝트 스케일에서 과잉인 시점은? | Phase 5 이후, 코드 포매팅이 필요해질 때 |

---

## 2. Implementation Strategy — 반드시 손으로 구현해야 할 로직

> AI에게 완성 코드를 받지 말고, 직접 **설계 → 구현 → 리팩토링** 사이클을 돌 것.

### Tier A: 이걸 이해 못 하면 시니어가 될 수 없다

| # | 로직 | WHY | 힌트 |
|---|------|-----|------|
| A1 | `findNodeById(root, id)` | 모든 Store 액션의 기반. 트리 자료구조 DFS 탐색 | `node.id === id`면 반환, 아니면 `children` 재귀 |
| A2 | `removeBlock(root, id)` — 불변 트리 노드 제거 | Immer 없이 순수 TS로 먼저 구현해보라 | 재귀적 `children.filter` + 중첩 탐색 |
| A3 | `moveBlock(root, blockId, newParentId, index)` | remove + insert를 원자적으로 | 1) 복사 2) 제거 3) 삽입 → 한 `produce` 안에서 |
| A4 | Zustand `create(immer(...))` 직접 구성 | 미들웨어 조합 이해 필수 | `create<State>()(immer((set, get) => ({...})))` |
| A5 | `selectSelectedBlock` 독립 selector | 파생 상태 = selector 원칙 체화 | plan.md 9.2 참조 |

### Tier B: 구현하면서 깨달음이 오는 것

| # | 로직 | 깨달음 |
|---|------|--------|
| B1 | `tokensToCssVars()` | "추상화 레이어가 하나 더 있으면 확장이 이렇게 편해지는구나" |
| B2 | `BlockRenderer` 재귀 + `React.memo` | "참조 동일성이 memo에 이렇게 중요하구나" |
| B3 | `useDndHandlers` — dnd-kit 통합 훅 | "라이브러리 래핑 레이어를 만들면 교체가 쉬워지는구나" |
| B4 | `PropertyFieldRenderer` — 스키마 기반 동적 폼 | "스키마 기반 UI 생성이 이런 느낌이구나" |
| B5 | HTML+Tailwind Transformer | "재귀 + 문자열 조합의 엣지 케이스가 이렇게 많구나" |

### Tier C: AI 도움 받아도 되지만, 결과를 이해할 것

| # | 로직 | AI 활용 범위 |
|---|------|-------------|
| C1 | `eslint-plugin-boundaries` 설정 | 설정 파일은 받되, 위반 테스트는 직접 |
| C2 | Zod 스키마 정의 | 기본은 받되, 커스텀 validator는 직접 |
| C3 | CSS Variables + oklch + 다크모드 | 구현은 받되, oklch 색공간 선택 이유는 이해 |

---

## 3. Refactoring Mission — 미래 병목과 개선 과제

### Mission 1: Snapshot → Command Pattern (Undo/Redo)

**현재:** 전체 `EditorSchema`를 `structuredClone`으로 스냅샷  
**병목:** 블록 100개 × 히스토리 100회 = ~5MB 메모리  
**과제:** 각 조작을 `{ type, payload, undo() }` Command 객체로 표현. `undo()`는 역연산만 실행  
**학습:** Command Pattern, Memento Pattern, 역연산 설계  
**시점:** Phase 5. 지금은 Snapshot으로 동작 검증부터.

### Mission 2: 트리 → 정규화 (Normalized State)

**현재:** `children: BlockNode[]` 중첩 트리  
**병목:** `findNodeById`가 매번 O(n). 블록 200개 이상 시 드래그 성능 저하  
**과제:** `Record<string, BlockNode>` + `Record<string, string[]>` 로 평탄화  
**학습:** State Normalization, Redux Entity Adapter 패턴  
**시점:** 실제 성능 체감 시. 지금은 트리로 시작해야 재귀 순회를 직접 이해.

### Mission 3: Transformer Plugin System

**현재:** 3개 모드 하드코딩  
**병목:** "Vue로도 내보내고 싶다" 요구사항  
**과제:** `TransformerPlugin` 인터페이스 → 외부 패키지에서 등록 가능  
**학습:** Plugin Architecture, Strategy Pattern, Dynamic Import

### Mission 4: 캔버스 가상화

**현재:** 모든 블록 DOM 렌더  
**병목:** 블록 500개 이상 시 초기 렌더 3초+  
**과제:** 뷰포트 안의 블록만 렌더  
**학습:** Windowing, 트리 구조 가상화 (리스트 가상화와 다른 챌린지)

---

## 4. Self-Check List — 아키텍처 수호 체크리스트

### [FSD Layer]
- [ ] 이 파일이 속한 FSD 레이어는 무엇인가?
- [ ] import 대상이 같은 레이어이거나 **하위** 레이어인가?
- [ ] `shared/` → `features/` 방향 import가 없는가?
- [ ] `pnpm lint`에서 boundaries 에러가 없는가?

### [Store & Selector]
- [ ] `useEditorStore()`를 인자 없이 호출하고 있지 않은가?
- [ ] selector에서 매번 새 객체/배열을 반환하고 있지 않은가? (`useShallow` 또는 개별 분리)
- [ ] 파생 상태를 Store 메서드 대신 **독립 selector**로 정의했는가?
- [ ] Store action 안에서 React 훅을 호출하지 않았는가?

### [Widget = 조립공장]
- [ ] Widget 내부에서 Tailwind 클래스를 직접 조합하는 복잡 UI를 만들고 있지 않은가?
- [ ] 사용하는 UI를 `shared/ui` 또는 `entities/`에서 import 했는가?
- [ ] Widget에 비즈니스 로직이 있다면 `features/`로 빼야 하지 않는가?

### [타입 안전]
- [ ] `any`를 썼다면 주석으로 이유를 설명했는가?
- [ ] `as` 단언이 런타임에 실제로 맞는가?
- [ ] 제네릭이 2군데 이상에서 쓰이는가? (1군데면 과잉)

### [성능]
- [ ] 이 변경이 캔버스 전체 리렌더를 유발하지 않는가?
- [ ] `React.memo` 컴포넌트에 매번 새 객체/함수 prop을 넘기지 않았는가?
- [ ] CSS에 `px` 직접 사용이 없고 CSS 변수 / rem을 쓰고 있는가?

### [Framework Agnostic]
- [ ] `editor-core`에 `react`, `react-dom` import가 없는가?
- [ ] `editor-core` 함수가 `window`, `document`에 의존하지 않는가?

---

> **마지막:** 이 체크리스트를 외울 필요 없다. 코드를 쓰다가 "뭔가 찜찜한데?" 싶을 때 꺼내봐라. 그 찜찜함을 느끼는 감각 자체가 시니어의 시작이다.
