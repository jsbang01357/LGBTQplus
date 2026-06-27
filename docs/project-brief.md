# 프로젝트 개요

## 목표

`gac-center-ai`는 트랜스 의료 정보를 출처 중심으로 탐색하고, 공개 가능한 RAG 패키지로 내려받을 수 있는 gender-affirming care 지식 사이트 MVP+입니다.

6주 안에 교수님께 보여줄 수 있는 단순 시연을 넘어서, 센터 내부 파일럿 논의와 공개 지식 베이스 운영 실험을 시작할 수 있는 구조를 만드는 것이 목표입니다.

## 제품 흐름

사용자 질문은 다음 흐름으로 처리할 예정입니다.

```text
사용자 질문
-> 지식 문서 검색
-> 문의 유형 분류
-> 위험도 평가
-> escalation 판단
-> 안전한 답변 생성
-> source document 표시
-> redacted inquiry log 저장
-> admin dashboard 확인
```

RAG 패키지 다운로드는 다음 흐름으로 처리합니다.

```text
lgbtdata topic Markdown
-> KnowledgeDocument 변환
-> chunk 생성
-> manifest/documents/chunks export
-> 웹 다운로드 또는 빌드 산출물 배포
```

## 포함 범위

- 센터 소개와 첫 방문 안내
- FAQ와 안내자료 기반 지식 DB
- 한국어/영어 중심 AI 안내 챗봇
- RAG 기반 source 표시
- 공개 RAG 다운로드 패키지
- 출처 등급과 검증일을 포함한 source registry 방향
- 문의 유형 분류
- 위험 문의 escalation
- 관리자 화면과 통계 화면
- 안전 정책 문서
- 데모 시나리오와 교수님 pitch 문서

## 제외 범위

- 실제 환자 개인정보 저장
- EMR 연동
- 병원 내부망 연동
- 환자등록번호, 전화번호, 여권번호, 주민등록번호 저장
- 수술 사진 또는 상처 사진 처리
- 의료 진단, 처방, 검사값 최종 해석
- 실제 환자 대상 운영
- 검증되지 않은 인터넷 자료의 자동 공개
- 저작권이 불명확한 원문 대량 재배포

## Week 1 상태

Week 1은 scaffold와 안전 기반을 만드는 단계입니다. 실제 DB, 실제 로그 저장, 외부 AI 호출은 포함하지 않습니다. 현재는 deterministic retrieval, safe answer generator, mock adapter, 공개 RAG export 기반을 갖춘 상태입니다.
