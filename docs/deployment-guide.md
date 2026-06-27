# 배포 가이드

## 현재 단계

Week 1 scaffold는 local development demo만 대상으로 합니다.

```bash
pnpm install
pnpm dev
```

## 후보 배포 방식

1. 로컬 개발 데모
2. 별도 hosted chatbot page
3. 병원 홈페이지 embed 후보
4. Mac mini 또는 Mac Studio local server 후보
5. 향후 Google Cloud 배포 후보
6. 병원 승인 infrastructure

## 운영 전 필수 조건

실제 환자 문의를 받기 전에 별도 검토가 필요합니다.

- 병원/센터 승인
- 보안 검토
- 개인정보 처리 정책
- 로그 보관 정책
- 의료진 escalation workflow
- 장애 대응 책임
- EMR-independent 운영 범위 확정

개인 AI 계정이나 개인 노트북 환경에 실제 환자 정보를 넣어서는 안 됩니다.
