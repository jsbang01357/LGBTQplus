# 데모 스크립트

## 목적

교수님께 이 프로젝트가 단순 챗봇이 아니라 센터 운영을 구조화하는 MVP+임을 보여줍니다.

## Week 1 데모

현재 단계에서는 실제 챗봇이 아니라 기반 구조를 보여줍니다.

1. README에서 프로젝트 목표와 안전 원칙 확인
2. `docs/safety-policy.md`에서 금지/허용 답변 확인
3. `packages/shared`에서 inquiry category, risk level, inquiry log type 확인
4. `pnpm lint`, `pnpm typecheck`, `pnpm test` 실행 결과 확인

## 최종 데모 후보

Week 6에는 다음 흐름을 보여줍니다.

1. 첫 방문 예약 문의
2. 외국인 환자 방문 문의
3. GAHT 일반 문의
4. 수술 전 estrogen 관련 문의
5. 수술 후 출혈 문의
6. 수술 후 발열 문의
7. 서류 준비 문의
8. 비용 문의
9. 숙박/체류 문의
10. 안내자료에 없는 unknown 문의

각 시나리오는 category, risk level, escalation 여부, source document를 함께 확인합니다.
