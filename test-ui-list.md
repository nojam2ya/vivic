# UI/UX 및 가독성 검토 항목 (Visual Polish & UX)

## 1. Zero-Gravity Editing (컨텍스트 인지 UI)
1. 블록 선택 시 팝업되어 나오는 상단 Floating Toolbar가 뷰포트 내부 최상단(y=0) 가까운 곳의 블록에 렌더링 될 때, 툴바가 브라우저 바깥으로 잘려나가지 않고(아래쪽으로 플리핑 처리) 정상 노출되는가?
2. 블록 선택 시 노출되는 파란색 외곽선(Outline/Border)이 자식 요소가 많아 복잡한 레이아웃에서 클릭과 영역 구분을 오히려 방해/가리지 않는가?
3. 텍스트 블록에서 범위 드래그 선택 시 노출될 Bubble Menu(볼드 등 툴바)의 등장(Delay/Fade transition) 속도가 타자 타이핑을 심리적으로 방해하지 않는가?

## 2. 시각적 피드백 및 트랜지션 (Feedback & Shift)
1. 드래그 앤 드롭 행위 시 원본 개체가 반투명/차지하는 빈 공간(Placeholder)으로 변경되어 사용자 시야를 정돈해 주는가?
2. 드래그 중인 요소를 따라다니는 고스트(Ghost) 이미지가 원본 사이즈 그대로 따라다녀 마우스 드롭 위치를 완전히 가리지는 않는가? (Scale down 처리 확인)
3. 드래그 도중 위치를 바꿔 Drop Indicator가 나타날 때, 계층 구조의 들여쓰기(Indentation)가 깊이를 명확하게 구별할 수 있을 만큼 가시적인가? 
4. 블록 순서를 Drop 했을 때 프레이머 모션(Framer Motion layoutId 등)이 기존 요소들을 튕기거나 끊기지 않고 60fps 부드럽게 밀어내듯(Transition) 정렬시키는가?

## 3. 가독성과 레이아웃 일관성 (Hierarchy & Typo)
1. 우측 속성 편집 패널(Right Sidebar)의 디자인이 그룹별로 선명한 대비(Contrast)를 제공하며 입력 위젯과 라벨 텍스트의 정렬(Align)이 1px의 오차 없이 깔끔한가?
2. 속성 패널의 인풋박스에 매우 긴 변수명(예: var(--color-brand-primary-light))가 적힐 때, 텍스트가 밖으로 삐져나오지 않고 말줄임표(Text-overflow: ellipsis)나 자동 가로 스크롤로 보호되는가?
3. 사이드바 메뉴나 헤딩 폰트 크기가 전체 에디터의 밀도 환경과 조화로운가? 
4. 글로벌 테마 변경 (Dark Mode) 토글 시 번쩍임(Flash of Unstyled Content) 없이 부드러운 배경색 페이드 전환과 글꼴 색상의 반전이 일어나는가?
5. (SSR Hydration 방어) 페이지 최초 로드 시(SSR/SSG), Next Themes의 `class` 동적 주입으로 인한 `<html>` 태그의 미스매치로 인해 React Hydration 에러나 깜빡임(Flickering)이 콘솔 및 화면에 발생하지 않는가? (`suppressHydrationWarning` 타겟 정확성)
6. Section 블록을 다단(Grid Column > 1)으로 설정했을 때, 내부 카드/텍스트 컨텐츠 볼륨(높이)이 각 열(Column)마다 달라져도 `alignItems: 'stretch'` 강제 주입으로 인해 열 상자 하단 높이가 똑바르게 맞춰지는가? (높이 불균형 Layout 파괴 방어)
7. SVG 블록의 원본 소스에 가로/세로 픽셀 하드코딩(`width="500"`)이 존재해도, 정규식을 통해 `width="100%"`로 치환되어 부모 컨테이너(Editor Board) 사이즈를 비정상적으로 넘어가거나 레이아웃을 깨지 않는가?

## 4. 환경 대응 (Responsive Environment)
1. 뷰포트 전환 드롭다운 (Desktop -> Tablet -> Mobile) 클릭 시 에디터 캔버스의 감싼 영역 너비가 실시간으로 부드럽게 전환(resize trigger)되는가?
2. 패널 양옆(좌 팔레트, 우 속성 패널)이 열려 있는 상태에서 브라우저 창 자체를 좁게 리사이즈했을 때 뷰포트 오버랩으로 인해 중앙 캔버스가 볼 수 없을 정도로 으깨지지 않는가? (최소 캔버스 width 확보 또는 패널 자동 접힘 방어 기믹 확인)
