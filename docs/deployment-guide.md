# 배포 가이드

## 현재 단계

현재 공개 도메인은 `지송공익재단 준비위원회`가 운영 방향을 검토 중인 성소수자 의료지원 준비 페이지로 사용합니다.
정식 의료지원 신청, 후원 모집, 공익법인 지정 완료 문구는 운영 체계와 법적 요건 확인 후 공개합니다.

```bash
pnpm install
pnpm dev
```

## 현재 임시 도메인 연결

`lgbtqplus.online`과 `www.lgbtqplus.online`은 Cloudflare Worker custom domain으로 연결하고, `rag.lgbtqplus.online/*`은 기존 proxied DNS 위에 Worker route로 연결합니다.

- Worker name: `gac-center-ai-lgbtqplus-online`
- Source: `infra/cloudflare/lgbtqplus-online-worker.mjs`
- Config: `infra/cloudflare/wrangler.jsonc`
- Assets:
  - `infra/cloudflare/assets/medical-support-hero.jpg`: 공개 랜딩 히어로 일러스트
  - `infra/cloudflare/design-assets/medical-support-hero-source.png`: 생성 원본 보관용
- 현재 역할:
  - `lgbtqplus.online`: 지송공익재단 준비위원회의 성소수자 의료지원 준비 페이지와 `/healthz` 확인
  - `www.lgbtqplus.online`: `https://lgbtqplus.online/` 리다이렉트
  - `rag.lgbtqplus.online`: 외부 AI 호출과 raw message 저장이 없는 규칙 기반 의료정보 RAG 안내 도구
- 긴급 도움 창구:
  - 긴급한 연결 도움이 필요한 경우 `jisong@medicalframe.ai`를 임시 창구로 표시한다.
  - 이 창구는 실시간 응급상담이나 진료 판단이 아니며, 생명·안전상 즉시 위험하거나 응급 증상이 있으면 이메일 답변을 기다리지 말고 119, 가까운 응급실, 지역 응급체계를 이용하도록 고지한다.
- `www.lgbtqplus.online`은 `https://lgbtqplus.online/`로 리다이렉트합니다.

재배포:

```bash
npx wrangler deploy --config infra/cloudflare/wrangler.jsonc
```

배포 후 확인:

```bash
curl -I https://lgbtqplus.online/
curl -I https://www.lgbtqplus.online/
curl -I https://rag.lgbtqplus.online/
curl https://rag.lgbtqplus.online/api/status
```

정식 Next.js 앱을 운영 배포할 때는 이 Worker를 교체하거나, custom domain을 새 배포 대상에 다시 연결합니다. 현재 RAG 안내 도구는 공개 호스팅 확인용 경량 Worker이며, 정식 진료 접수나 의료지원 신청 시스템이 아닙니다.

## 공개 페이지 디자인 기준

- `medicalframe.ai`의 좌측 사이드바, 연청 배경, 굵은 네이비 타이포, 의료 AI 히어로 이미지, 8px 카드 스타일과 맞춘다.
- `jisongfoundation.org`는 현재 DNS가 해석되지 않아 실제 화면 비교가 불가능하다. 도메인이 활성화되면 같은 기준으로 재확인한다.
- 공개 문구는 `지송공익재단 준비위원회`와 `성소수자 의료지원 준비`를 사용하되, 실제 신청/후원/공익법인 지정 완료 오인을 막는 준비 단계 고지를 유지한다.

## 후보 배포 방식

1. 로컬 개발 데모
2. 별도 hosted chatbot page
3. 의료기관 홈페이지 embed 후보
4. Mac mini 또는 Mac Studio local server 후보
5. 향후 Google Cloud 배포 후보
6. 승인된 기관 infrastructure

## 운영 전 필수 조건

실제 의료지원 신청, 환자 문의, 후원 모집을 받기 전에 별도 검토가 필요합니다.

- 지송공익재단 준비위원회의 운영 주체와 책임 범위 확정
- 공익법인 지정 또는 관련 법적 지위 문구 검토
- 무료 의료지원 대상, 범위, 예산, 심사 기준 확정
- 보안 검토
- 개인정보 처리 정책
- 로그 보관 정책
- 의료진 escalation workflow
- 장애 대응 책임
- EMR-independent 운영 범위 확정

개인 AI 계정이나 개인 노트북 환경에 실제 환자 정보를 넣어서는 안 됩니다.
