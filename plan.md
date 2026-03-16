# 차세대 에디터 구현 계획서 (Implementation Plan) v5 - 엣지 케이스 및 보안 총괄 방어판

본 문서는 사용자의 **총 15가지 요구사항**을 모두 반영함과 동시에, 마지막으로 지적된 **5가지 중대한 아키텍처 결함(Hydration 에러, Lexical 인스턴스 충돌, SVG XSS 공격/레이아웃 파괴, ColorPicker 퍼포먼스 드랍, Grid 자식 높이 불균형)**을 완벽히 방어(Defensive Coding)하도록 보완된 최종 기계적 구현 가이드입니다.

---

## 0. 핵심 의존성 설치 추가
XSS 방지 및 다이내믹 SVG 렌더링을 안전하게 처리할 DOMPurify를 추가로 설치합니다.
```bash
pnpm add -F @vivic/web next-themes @uiw/react-color isomorphic-dompurify
```

---

## 1. 폰트 및 다크테마 전역 적용 (피드백 #1 Hydration Mismatch 방어)

**대상 파일**: `apps/web/src/app/layout.tsx` (없을 경우 생성/수정)
- **방어 로직**: `next-themes`가 `html` 태그의 `class`를 서버와 다르게 동적 주입하기 때문에 발생하는 오류를 막으려면, <body>가 아닌 **<html> 태그 최상단에만** `suppressHydrationWarning`을 정확히 부여하고, 폰트 변수를 주입해야 합니다.

```tsx
import { Noto_Sans_KR } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import './globals.css';

const notoSansKR = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // ☑️ 피드백 #1 해결: next-themes의 html 동적 클래스 변경만을 허용하도록 suppress 적용
    <html lang="ko" suppressHydrationWarning className={notoSansKR.variable}>
      <body className="font-sans antialiased text-[var(--text-primary)] bg-[var(--surface-bg)] transition-colors duration-200">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

## 2. 블록 확장 및 인라인 편집 강화 (피드백 #2, #3 방어)

### 2.1 Lexical 인스턴스 충돌 방지 (피드백 #2 해결)
**대상 파일**: `apps/web/src/entities/block/previews/HeadingPreview.tsx`, `ParagraphPreview.tsx`
- **방어 로직**: 텍스트 블록 간 빠른 클릭(Switching) 시, 이전 에디터가 파괴되지 않고 State가 꼬이는 버그를 차단하기 위해 React의 `key` Prop을 강력하게 부여합니다. React는 `key`가 다르면 이전 마운트 트리를 즉시 Destroy(Unmount)하고 완전한 새 인스턴스로 취급합니다.

```tsx
  if (isEditing) {
    return (
      <LexicalInlineEditor 
        key={`lexical-${node.id}`} // ☑️ 피드백 #2 해결: 인스턴스 충돌 및 포커스 유실을 원천 차단하는 Force Remount 트릭
        nodeId={node.id} 
        initialText={String(node.props.text || '')} 
        onBlur={() => setIsEditing(false)} 
      />
    );
  }
```

### 2.2 SVG 블록 지원 및 XSS/레이아웃 파괴 방어 (피드백 #3 해결)
**대상 패키지**: `@vivic/editor-core` -> `registry.ts` 및 Preview
- **방어 로직**: 
  1. `isomorphic-dompurify`를 사용해 `<script>`, `onload` 등의 악성 코드를 날려버립니다 (XSS 방어).
  2. 사용자가 넣은 원본 SVG 문자열에서 정규식을 이용해 `width="..."`와 `height="..."` 하드코딩 속성을 제거하고, 부모 컨테이너(Editor Block)에 맞춰 반응형으로 작동하게 강제 변환합니다.

```tsx
// apps/web/src/entities/block/previews/SvgPreview.tsx 작성 시
import DOMPurify from 'isomorphic-dompurify';

export const SvgPreview: React.FC<{ node: BlockNode }> = ({ node }) => {
  const rawSvg = String(node.props.content || '<svg></svg>');
  
  // ☑️ 피드백 #3 해결: XSS 필터링 및 레이아웃 파괴 방지 (강제 반응형 viewBox 의존)
  const sanitizedSvg = DOMPurify.sanitize(rawSvg, { USE_PROFILES: { svg: true } })
    .replace(/width="[^"]*"/g, 'width="100%"')
    .replace(/height="[^"]*"/g, 'height="100%"');

  return (
    <div 
       className="w-full h-full flex items-center justify-center overflow-hidden"
       dangerouslySetInnerHTML={{ __html: sanitizedSvg }} 
    />
  );
};
```

### 2.3 Link 블록 지원
- `registry.ts`에 추가하며 `href`는 우측 패널에서 수정, 텍스트는 캔버스에서 더블클릭(`Lexical`)로 수정하도록 이중 타겟팅합니다.

---

## 3. Properties 패널: 색상 피커 및 변수 제어 (피드백 #4 방어)

**대상 파일**: `apps/web/src/widgets/right-sidebar/RightSidebar.tsx`
- **문제 해결**: `SketchPicker` 등 컬러피커의 드래그 `onChange` 이벤트는 밀리초(ms) 단위로 폭주하며 Zustand 렌더 사이클을 잠식합니다(Lag 발생).
- **방어 로직**: Color Picker 전용 Local Wrapper 컴포넌트를 만들어, 드래그 중에는 오로지 React `useState`(로컬)로만 색상을 돌리고, 마우스를 뗄 때 발생하는 `onChangeComplete` 이벤트에서만 Zustand Store(`updateBlockTokens`)를 호출하게 완전히 격리합니다.

```tsx
import { SketchPicker } from '@uiw/react-color';

// RightSidebar 최상단 등 외부에 선언하여 내부 렌더를 격리
function ColorFieldOption({ selectedNodeId, tokenKey, initialColor }: { selectedNodeId: string, tokenKey: string, initialColor: string }) {
  const [localColor, setLocalColor] = useState(initialColor);
  const [isOpen, setIsOpen] = useState(false);

  // 블록 교체 시 동기화
  useEffect(() => { setLocalColor(initialColor); }, [selectedNodeId, initialColor]);

  return (
    <div className="flex flex-col gap-2 relative">
       <label className="text-[10px] text-[var(--text-secondary)]">{tokenKey}</label>
       <button 
         className="w-full h-8 border rounded shadow-sm" 
         style={{ background: localColor }} 
         onClick={() => setIsOpen(!isOpen)} 
       />
       
       {isOpen && (
         <div className="absolute top-12 left-0 z-50 p-2 bg-white rounded shadow-xl border">
           <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
           <div className="relative z-50">
             <SketchPicker 
               color={localColor}
               // 드래그 중 밀리초 단위 호출: "로컬 UI"만 즉각 변경
               onChange={(color) => setLocalColor(color.hexa)}
               // 드래그 종료 시 1번 호출: "글로벌 Zustand Store" 패치 반영 (undoable: true)
               onChangeComplete={(color) => {
                 useEditorStore.getState().updateBlockTokens(selectedNodeId, { [tokenKey]: color.hexa }, true);
               }}
             />
           </div>
         </div>
       )}
    </div>
  );
}
```

---

## 4. Section 다단 레이아웃(Grid) 자식 균형 맞춤 (피드백 #5 방어)

**대상 파일**: `apps/web/src/widgets/right-sidebar/RightSidebar.tsx` (Layout 탭 내부)
- **문제 해결**: `gridTemplateColumns` 토큰 부여 시, 자식들의 내부 컨텐츠 높이가 다를 때 시각적으로 각 열의 높이(하단 경계)가 삐뚤어지는 이슈가 발생합니다.
- **방어 로직**: 다단 모드로 변경할 때는 무조건 `alignItems: 'stretch'`를 기본 토큰으로 함께 주입하여, 모든 카드(자식 요소)의 높이가 부모(Grid Row)의 최대 높이에 자동으로 딱 맞아떨어지도록 강제합니다.

```tsx
{/* RightSidebar Grid 열(Column) 선택기 */}
<button onClick={() => {
   if (num === 1) {
     useEditorStore.getState().updateBlockTokens(selectedBlock.id, { 
       display: 'flex', flexDirection: 'column', gridTemplateColumns: undefined,
       alignItems: 'flex-start' // 1단 복귀 시 원래대로
     });
   } else {
     // ☑️ 피드백 #5 해결: Grid 다단 시 alignItems: 'stretch'를 한 세트로 묶어 주입하여 높이 불균형(Imbalance) 차단
     useEditorStore.getState().updateBlockTokens(selectedBlock.id, { 
       display: 'grid', 
       gridTemplateColumns: `repeat(${num}, minmax(0, 1fr))`,
       alignItems: 'stretch' 
     });
   }
}}>
  {num}열
</button>
```

---

## 5. 커스텀 Reset 모달 및 타이틀 동기화 마무리

- **Export HTML Title**: `HtmlTransformer.ts` 에서 `schema.projectName` 매핑 구성 유지.
- **Reset Modal**: `TopBar.tsx`에 `AlertDialog` 형태 등을 붙여 브라우저 `window.confirm` 대신 우아한 UI로 스토어 데이터 초기화를 진행함.(`undoable: true` 옵션 탑재하여 리셋해도 Cmd+Z 되돌리기 가능)

---

*(이상의 5대 아키텍처 방어 코드와 15개의 요구사항 구현은 모두 즉시 코드로 작성 가능한 완결된 수준입니다. 사용자 승인과 함께 기계적 실행을 시작합니다.)*