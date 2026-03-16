# 📝 Document Archiving & Governance Rule

## 1. Pre-update Archiving (기존 문서 보관)
- 주요 계획서(root의 `*.md`) 수정 전, 기존 내용을 `docs/plans/YYYYMMDDHHmm_Version_Description.md` 형식으로 복사 보관한다.

## 2. Single Source of Truth (최신본 유지)
- 루트의 `.md` 파일은 항상 최신/즉시 실행 가능한 지침만 담는다.
- AI는 루트의 최신 계획서를 최우선 참조한다.

## 3. Change Log Maintenance
- 계획서 상단에 `## Change Log` 섹션을 두어 변경 사항을 1~2줄로 요약 기록한다.

## 4. Intent Isolation
- 아카이브된 문서는 사용자의 명시적 요청이 없는 한 'Context Window' 오염 방지를 위해 코드 생성 근거로 사용하지 않는다.

## 5. Verified Implementation (검증 기반 구현)
- **Test-First**: 복잡한 로직은 `.spec.ts` 또는 `.test.ts`를 먼저 작성한다.
- **Step-by-Step Build**: 레이어별 수정 후 빌드 명령어로 타입 충돌을 즉시 확인한다.
- **Self-Correction**: 에러 발생 시 로그 분석 후 보고하고 방향을 컨펌받는다.