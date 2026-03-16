웹 앱 형태로 디자인되었으며, 주요 기능인 블록 배치, 스타일 수정, 그리고 코드 생성 결과를 직관적으로 확인하고 제어할 수 있도록 레이아웃을 구성했습니다.

---

## **[Editor Screen UI Design Overview]**

전체 에디터 화면은 사용자 경험(UX) 흐름에 맞춰 크게 4가지 영역으로 나뉩니다.

---

### **1. Top Navigation Bar (상단 네비게이션 바)**

에디터의 전반적인 상태 관리와 최종 결과물 출력을 담당하는 영역입니다.

* **Project Name:** 현재 편집 중인 프로젝트 제목 (예: "My Awesome Web Page")
* **Undo/Redo:** 편집 취소 및 재실행 버튼
* **Preview Button:** 현재 캔버스의 모습을 전체 화면으로 미리보기
* **Export/Generate Code Button:** 최종 코드를 생성하고 다운로드하는 버튼. 클릭 시 변환 모드(Mode A, B, C)를 선택할 수 있는 팝업 창이 뜹니다.

---

### **2. Left Sidebar - Block Palette (좌측 사이드바 - 블록 팔레트)**

사용자가 캔버스에 추가할 수 있는 미리 정의된 UI 블록들이 나열되는 영역입니다. 이 블록들은 'Block Schema'에 기반하여 정의됩니다.

* **블록 카테고리:** (예: Layout, Elements, Forms, Navigation)
* **블록 리스트:** 각 카테고리 내의 구체적인 블록들 (예: Section, Container, Button, Heading, Image)
* **Interaction:** 사용자는 원하는 블록을 드래그하여 중앙 캔버스 영역으로 가져다 놓습니다 (Drag-and-Drop).

---

### **3. Central Canvas Area (중앙 캔버스 영역)**

사용자가 블록을 배치하고 시각적으로 웹페이지를 구성하는 핵심 영역입니다. 실제 렌더링 결과물이 실시간으로 반영됩니다.

* **Visual Editor:** 좌측에서 드래그한 블록들이 배치되는 공간입니다. 블록 간의 계층 구조와 배치를 시각적으로 확인할 수 있습니다.
* **Block Selection:** 캔버스 내의 블록을 클릭하면 해당 블록이 선택되고, 파란색 테두리와 함께 간단한 조작 핸들(이동, 복사, 삭제)이 표시됩니다.
* **Framework Agnostic Logic:** 이 영역은 특정 프레임워크(React, HTML 등)에 의존하지 않고, JSON 스키마를 기반으로 렌더링되는 가상의 뷰입니다.

---

### **4. Right Sidebar - Properties & Style Panel (우측 사이드바 - 속성 및 스타일 패널)**

캔버스에서 선택된 블록의 상세 속성과 스타일을 수정하는 영역입니다. 이 패널은 선택된 블록의 'Block Schema' 정의에 따라 동적으로 구성됩니다.

* **Properties Tab:**
* **블록 ID:** 시스템 내에서 사용되는 고유 ID
* **블록 유형:** (예: Button, Heading)
* **콘텐츠 속성:** (예: 버튼 텍스트, 이미지 URL, 링크 주소)


* **Styles Tab (디자인 토큰 지향):**
* 이 기획서의 핵심 원칙에 따라, 직접적인 CSS 속성보다는 디자인 토큰(Design Tokens)을 선택하는 인터페이스를 제공합니다.
* **Colors:** (예: Text Color, Background Color) -> 시스템에서 정의된 컬러 팔레트 토큰(e.g., `primary`, `secondary`, `neutral-100`)을 선택.
* **Typography:** (예: Font Size, Font Weight) -> 미리 정의된 타이포그래피 토큰(e.g., `text-xl`, `font-bold`)을 선택.
* **Spacing:** (예: Padding, Margin) -> 간격 토큰(e.g., `p-4`, `m-2`)을 선택.
* **Layout:** (예: Display, Alignment) -> 레이아웃 토큰(e.g., `flex`, `justify-center`)을 선택.
* 이러한 토큰 지향 방식은 추후에 Tailwind utility classes로 변환하거나 표준 CSS로 변환할 때 일관성을 유지하는 데 매우 중요합니다.



---

## **[Interaction Sequence Diagram]**

사용자가 블록을 추가하고 스타일을 수정한 뒤, 최종 코드를 생성하는 전체적인 흐름을 시퀀스 다이어그램으로 시각화했습니다. 이 과정에서 각 컴포넌트(UI, Schema Manager, Canvas, Code Generator)가 어떻게 상호작용하는지 확인할 수 있습니다.

### **[Interaction Steps Descriptions]**

1. **Select & Drag Block:** 사용자가 좌측 팔레트에서 'Button' 블록을 선택하여 중앙 캔버스로 드래그합니다.
2. **Add Block to Schema:** UI는 'Block Schema Manager'에게 새 블록 추가를 요청합니다. 매니저는 고유 ID를 부여하고 초기 Schema 데이터를 생성하여 저장합니다.
3. **Update Canvas:** 매니저는 업데이트된 Schema 정보를 'Canvas'로 전달합니다. 캔버스는 이를 바탕으로 시각적 뷰를 다시 렌더링하여 사용자에게 보여줍니다.
4. **Select Block & Display Properties:** 사용자가 캔버스에서 버튼 블록을 클릭하면, 'Property Panel'에 해당 블록의 Schema 데이터(현재 속성 및 스타일)가 표시됩니다.
5. **Modify Style via Design Tokens:** 사용자가 우측 패널의 Styles 탭에서 디자인 토큰(e.g., Background Color를 'primary'로 변경)을 선택합니다.
6. **Update Schema with Styles:** 'Property Panel'은 'Block Schema Manager'에게 선택된 토큰 정보를 기반으로 Schema 데이터를 업데이트하도록 요청합니다.
7. **Generate Final Code:** 사용자가 상단 바의 'Generate Code' 버튼을 클릭합니다. UI는 'Code Generator'에게 코드 생성을 요청합니다.
8. **Get Current Schema:** 'Code Generator'는 'Block Schema Manager'로부터 현재의 최신 JSON 스키마 데이터를 가져옵니다.
9. **Apply Transformer Pattern:** 'Code Generator'는 선택된 타겟 모드(Mode A, B, or C)에 맞는 변환기(Transformer)를 사용합니다. 이 변환기는 JSON 스키마 내의 추상화된 디자인 토큰들을 각 모드에 맞는 실제 코드(Standard CSS, Tailwind classes, or React Props)로 변환합니다.
* **Mode B (Standard HTML + Tailwind utility classes) 예시:**
* Schema: `styles: { backgroundColor: 'primary', padding: 'p-4' }`
* Output: `<button class="bg-primary-500 p-4">Button</button>` (가정)




10. **Output Formatted Code:** 변환된 최종 코드가 사용자에게 표시되거나 다운로드 가능한 파일로 제공됩니다.

---

이 디자인은 기획서에서 강조한 **Schema-Driven**, **Framework Agnostic**, **Transformer Pattern** 원칙을 충실히 반영하면서도 사용자가 직관적으로 조작할 수 있는 환경을 제공하도록 구성되었습니다. 특히 디자인 토큰을 활용한 스타일링 방식은 에디터와 생성되는 코드 간의 엄격한 분리를 유지하면서 다양한 모드로 코드를 생성할 수 있는 유연성을 제공합니다.

---

# **[Screen Description]**

## Overview
The image presents a Content Management System's (CMS) web interface, with examples of various pages. The different colors used in these examples are meant to represent different components of a webpage, such as videos, images, products, and buttons. The various components together form the complete CMS interface, from simple buttons to complex design layouts.

## Posts List
The upper left image displays the CMS post list page. On the left, there is a side navigation with options for different settings. This page lets the user manage and view existing posts in a table-like format.

## Edit Post
The image in the upper middle shows the edit post page, a common feature in CMS interfaces. This page allows the user to edit the content of a specific post using a WYSIWYG editor. The user can also modify post attributes, such as categories or tags, to organize content on the website.

## Edit Popup
The image in the upper right is the edit popup. This feature allows for quick in-page editing of text without needing to navigate to a full edit page. This streamlined process improves the user experience by allowing for quick and efficient content updates.

## Dashboard
The lower left image shows the CMS dashboard. The dashboard provides a high-level overview of key website metrics and activities. It typically includes summary information, such as recent posts, user comments, and website analytics, offering a centralized hub for monitoring and management.

## Settings
The image in the lower middle shows the settings page. The settings page is where users can configure various aspects of the website, such as site title, tagline, and other global settings. The design of this page includes check boxes and color options, providing a customizable and user-friendly experience for managing website appearance and functionality.

## Layout Design
The image on the lower right is the layout design page. This page allows users to customize the visual structure of their website by arranging different content blocks and elements. By providing a drag-and-drop interface, this feature empowers users to create unique and visually appealing page layouts without needing to write any code.

## Template
The image at the bottom left shows the template page. This page presents a pre-designed layout that can be used as a starting point for creating new pages or posts. The use of templates ensures a consistent look and feel across the website while also speeding up the content creation process.

## Form Design
The image in the bottom middle is the form design page. This page provides tools for creating and customizing forms, such as contact forms, registration forms, and surveys. The various input fields and options allow for the creation of functional and user-friendly forms to collect data from website visitors.

## Page Settings
The image at the bottom right shows the page settings page. This page allows users to configure specific settings for individual pages, such as the page title, meta description, and other SEO-related attributes. The color-coded design of this page highlights the various sections and settings, making it easy for users to manage and optimize their page content for search engines.