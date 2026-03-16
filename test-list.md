# 기능적 테스트 항목 (Functional Test Inventory)

## 1. 캔버스 및 블록 제어 (Happy Path & Edge Cases)
1. 빈 캔버스에 첫 블록(Section/Container 등)을 패널에서 드래그하여 추가했을 때 정상적으로 렌더링 되는가?
2. 기존 블록들 사이, 또는 깊이 중첩된 자식 컨테이너 위치로 드래그 시 인디케이터가 뎁스를 정확히 짚어주며 트리 노드가 올바르게 삽입되는가?
3. (Edge) 드래그 중 마우스 커서가 브라우저 창 바깥으로 이탈하거나 ESC 키를 눌러 도중 취소했을 때 캔버스에 고스트 요소가 잔류하지 않고 깨끗하게 롤백되는가?
4. 프리뷰 모드 토글 시 에디터 UI(편집 외곽선, 툴바, 사이드바 등)가 모두 사라지고 순수 렌더링 결과물만 풀스크린으로 출력되는가?

## 2. 블록 속성 변경 및 스토어 바인딩 (State & Sync)
1. 블록 선택 후 우측 Flexbox 컨트롤(Direction, Align, Justify) 변경 시 Canvas 레이아웃이 지연(Lag) 없이 즉각적으로 재렌더링되며 반영되는가?
2. 디자인 토큰의 Gap/Padding 슬라이더 조작 혹은 Color Picker(SketchPicker)의 드래그 조작 시, 수백 밀리초 단위의 연속 상태 업데이트가 Store를 통하지 않고 Local UI State로만 격리되어 드래그 성능(Lag 방어)을 유지하는가? (드롭 완료 시점에만 Zustand updateBlockTokens 호출 점검)
3. (Edge) 속성 패널에서 숫자를 입력하는 필드(패딩값 등)에 `string/특수문자`, `음수`, `비정상적인 큰 수` 등을 입력했을 때 에러로 크래시되지 않고 Fallback 처리되는가?

## 3. 인라인 텍스트 편집 (Lexical) & SVG
1. Heading / Paragraph 블록 범위 더블클릭 시 정상적으로 텍스트 편집 모드(ContentEditable focus)로 진입하는가?
2. 한글 입력 시 자음 모음이 분리(Composition 현상)되거나 마지막 글자가 유실되지 않고 저장(저장 시점: onBlur/onChange)되는가? (IME 대응)
3. 텍스트를 모두 지워서 빈칸 상태가 되었을 때 삭제 가능한 Placeholder가 렌더링되거나 혹은 해당 블록 자체를 자동 삭제 처리하는 기획이 매끄럽게 작동하는가?
4. 타이핑 중 극단적으로 긴 텍스트 입력 시 레이아웃 너비, 높이가 뷰포트에 맞거나 스크롤이 생기면서 에러 없이 유연하게 확장되는가?
5. (Edge) 두 개의 텍스트 블록 사이를 아주 빠르게 번갈아 클릭(Focus Switching) 했을 때, 고유 `key` prop 강제 리마운트로 인해 이전 Lexical 인스턴스에 입력하던 상태가 꼬이거나 에디터가 파괴되지 않는가?
6. (Security) SVG 블록 추가 후 `onload`나 `<script>`가 포함된 악의적인 Raw SVG 코드를 Properties 패널에 붙여넣었을 때, `isomorphic-dompurify`에 의해 XSS 스크립트가 안전하게 필터링되는가?

## 4. Undo / Redo 역사 (Immer Patches & History)
1. 일반 단일 동작(블록 추가, 블록 삭제, 복제, 이동) 직후 Ctrl + Z를 입력 시 정확히 직전의 스키마 상태 트리로 원복되는가?
2. 미세 속성 조정(슬라이더 드래그 등)을 여러 번 반복한 후 Undo 진행 시, 중간 드래그 상태가 아닌 '드래그 직전 상태'의 한 단계(batchKey 적용 여부)로 깔끔하게 되돌아 가는가?
3. Undo 상태에서 새 액션(예: 새로운 블록 추가)을 수행한 경우, 기존의 Redo 가능했던 스택 꼬리(Tail)가 정상적으로 소멸되고 새로 브랜치가 뻗어나가는가?
4. 프로젝트 명칭 동기화(Title Update)나 전체 초기화(Reset Modal) 동작을 수행한 이후라도, `undoable: true` 옵션이 켜져있다면 초기화 이전 화면 구성을 `Cmd+Z`로 완벽히 복구 가능한가?

## 5. 영속성 및 데이터 (Local Persistence)
1. 캔버스에 수많은 작업을 한 뒤 브라우저 새로고침(F5)을 통해 재접속 시 사이드 효과 없이 이전 화면이 매끄럽게 복원(Hydration)되는가?
2. (Edge) localStorage 할당량이 꽉 차거나 비활성화(보안/시크릿 모드)된 브라우저 환경에서 저장만 막히고 에디터 기본 편집 기능은 중단되지 않는가? (Graceful Degradation)
