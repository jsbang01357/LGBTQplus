# 공개 RAG 빌드 산출물

이 폴더는 `pnpm rag:export`가 생성하는 공개 RAG 패키지의 기본 출력 위치입니다.

생성 파일:

- `manifest.json`
- `documents.jsonl`
- `chunks.jsonl`
- `trans-medical-rag-package.zip`

원본 지식 문서는 이 저장소에 복사하지 않고, 기본적으로 이 작업공간의 `../LGBTQdata/medical_info/topics`를 source of truth로 사용합니다.
