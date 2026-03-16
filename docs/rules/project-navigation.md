# 🛰️ Project Navigation & Context Rules

## 1. Directory Tree & Logic Map (Sparse Mode)
> [!IMPORTANT]
> 효율적인 토큰 관리를 위해 **현재 작업 중인 모듈** 위주로 상세 구조를 유지합니다. 
> 파일 구조 변경이나 모듈 전환 시 AI는 이 섹션을 반드시 최신화해야 합니다.

```text
vivic/
├── apps/
│   └── web/ (Next.js + FSD)
│       └── src/
│            ├── features/
│           │   ├── block-dnd/          # DnD Logic
│           │   └── code-export/        <-- [Focus: Export Feature]
│           │       └── CodeExportModal.tsx
│           ├── shared/
│           │   └── store/              # [Focus: State Management]
│           │       ├── useEditorStore.ts
│           │       └── selectors.ts
│           ├── widgets/                # UI Components
│           │   ├── canvas/
│           │   ├── left-sidebar/
│           │   └── ... (omitted)
│           └── ... (omitted)
├── packages/
│   ├── editor-core/                    <-- [Core Logic]
│   │   └── src/
│   │       ├── schema/                 # types, registry, operations
│   │       ├── transformer/            # [Focus: Code Generation]
│   │       │   └── HtmlTransformer.ts
│   │       └── ... (omitted)
│   └── shared/ (ui, utils)
├── docs/
│   ├── plans/ (plan.md history)
│   └── rules/ (this file, workflow-goverance.md)
└── [Configuration Files]
```

## 2. Sparse Tree Protocol
- Focus Context: 이 지도는 현재 집중하고 있는 영역만 상세히 기술한다. 그 외 영역은 이름만 참고하고, 상세 구조가 필요할 경우 임의로 추측하지 말고 사용자에게 질문한다.
- Selective Expansion: 새로운 기능 구현 시, 해당 폴더의 하위 트리를 확장하고 완료된 이전 작업 영역은 다시 ... (omitted)로 축소하여 업데이트한다.

## 3. Block Structure (Abstract)
- Block = { type, props, styles, children }
- 스타일은 추상화된 디자인 토큰 지향.

## 4. Output Modes
- **Mode A**: Standard HTML + External CSS
- **Mode B**: Standard HTML + Tailwind Utility Classes
- **Mode C**: React Functional Components + Tailwind

## 5. Operation Protocol
1. **Map First**: 작업 전 반드시 이 파일의 트리 구조를 확인하여 현재의 "Focus Context"를 파악한다.
2. **Path Discovery**: 지도를 통해 경로를 유추하고 타겟 파일만 연다. (전체 스캔 지양)
3. **Update Duty**: 구조 변경이나 작업 영역 전환 시 즉시 이 문서의 'Directory Tree'를 Sparse Mode에 맞춰 업데이트한다.