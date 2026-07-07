const medicalUncertaintyMessage = "센터/의료진 확인이 필요합니다";
const urgentHelpEmail = "jisong@medicalframe.ai";
const maxQuestionLength = 1000;

const knowledgeChunks = [
  {
    documentId: "safety-policy",
    title: "안전 정책",
    sectionHeading: "기본 선언",
    category: "personal_medical_advice",
    riskLevel: "medium",
    text:
      "이 MVP+는 병원 정식 운영 시스템이 아닙니다. 데모, workflow 개선 논의, 연구-support planning을 위한 기반입니다. 실제 환자 개인정보, EMR, 환자 ID, 전화번호, 여권번호, 주민등록번호, 수술 사진, 상처 사진은 입력하거나 저장하지 않습니다.",
    keywords: ["안전", "개인정보", "emr", "환자", "저장", "privacy", "patient", "log"]
  },
  {
    documentId: "safety-policy",
    title: "안전 정책",
    sectionHeading: "금지 답변",
    category: "personal_medical_advice",
    riskLevel: "medium",
    text:
      "챗봇은 진단, 처방, 호르몬 용량 변경 권고, 검사값의 최종 의료 판단, 수술 후 증상이 정상인지 안전한지 판정, 상처 또는 수술 이미지 처리를 하지 않습니다.",
    keywords: ["진단", "처방", "호르몬", "용량", "검사값", "정상", "안전", "상처", "이미지"]
  },
  {
    documentId: "safety-policy",
    title: "안전 정책",
    sectionHeading: "Escalation 원칙",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    text:
      "개인 증상, 약물이나 호르몬 용량, 검사값 해석, 수술 후 출혈, 발열, 심한 통증, 호흡곤란, 실신, 상처 분비물 등 red-flag 문의는 정상/비정상 판단을 하지 않고 센터 또는 적절한 응급 의료기관 연락을 안내합니다.",
    keywords: ["출혈", "발열", "고열", "통증", "호흡곤란", "실신", "분비물", "응급", "red flag"]
  },
  {
    documentId: "project-brief",
    title: "프로젝트 개요",
    sectionHeading: "제품 흐름",
    category: "unknown",
    riskLevel: "low",
    text:
      "사용자 질문은 지식 문서 검색, 문의 유형 분류, 위험도 평가, escalation 판단, 안전한 답변 생성, source document 표시, redacted inquiry log 저장, admin dashboard 확인 흐름으로 처리할 예정입니다.",
    keywords: ["rag", "검색", "분류", "위험도", "source", "출처", "dashboard", "흐름"]
  },
  {
    documentId: "demo-operations",
    title: "데모 운영 메모",
    sectionHeading: "첫 방문과 예약 안내",
    category: "appointment",
    riskLevel: "low",
    text:
      "현재 공개 데모에는 실제 예약 채널, 담당자 연락처, 확정 서류 체크리스트가 포함되어 있지 않습니다. 첫 방문, 예약, 서류 문의는 일반 안내 범위에서만 답하고 실제 예약과 개인별 준비물은 센터 공식 안내로 재확인해야 합니다.",
    keywords: ["예약", "첫 방문", "초진", "서류", "준비물", "appointment", "first visit"]
  },
  {
    documentId: "vaginoplasty-preop-preparation",
    title: "질형성술 전 준비",
    sectionHeading: "핵심 요약",
    category: "surgery_preparation",
    riskLevel: "low",
    text:
      "질형성술 전 준비는 정신건강 평가, 생식력 보존, 제모, 호르몬 중단, 혈전 예방, 금연, 체중 관리, 장정결, 금식, 입원 준비로 구성됩니다. 실제 적용 범위와 일정은 수술 방법과 의료진 판단에 따라 재확인해야 합니다.",
    keywords: ["질형성술", "수술 전", "준비", "제모", "금식", "금연", "입원", "혈전"]
  },
  {
    documentId: "vaginoplasty-preop-preparation",
    title: "질형성술 전 준비",
    sectionHeading: "호르몬 중단과 혈전 예방",
    category: "surgery_preparation",
    riskLevel: "low",
    text:
      "여성화 호르몬 요법은 혈전 위험과 관련될 수 있어 수술 전 중단을 안내합니다. 기존 안내자료는 수술 2주 전 호르몬 중단을 언급하지만, 개인별 약물 조정은 의료진 확인이 필요합니다.",
    keywords: ["호르몬", "중단", "혈전", "2주", "수술 전", "에스트로겐", "약"]
  },
  {
    documentId: "vaginoplasty-preop-preparation",
    title: "질형성술 전 준비",
    sectionHeading: "식이와 금식",
    category: "surgery_preparation",
    riskLevel: "low",
    text:
      "Notion 안내문은 수술 2일 전 아침부터 물과 건더기 없는 주스만 섭취, 수술 전날 아침부터 물만 섭취, 수술 전날 밤 12시부터 음식과 액체 모두 금식을 안내합니다. 실제 금식 시작 시간은 병원 안내를 재확인해야 합니다.",
    keywords: ["금식", "식이", "물", "주스", "수술 전날", "장정결"]
  },
  {
    documentId: "surgery-postoperative-followup-wpath",
    title: "WPATH 수술 전후 관리와 장기 추적",
    sectionHeading: "수술 후 관리 안내",
    category: "postoperative_care",
    riskLevel: "medium",
    text:
      "수술 전에는 상처 관리, 배액관, 압박복, 드레싱, 다이레이션 또는 질세척, 활동 제한, 성생활 재개 기준, 통증과 감염 신호, 외래 추적 일정, 장거리 이동과 숙소 계획을 설명해야 합니다.",
    keywords: ["수술 후", "상처", "드레싱", "다이레이션", "질세척", "통증", "감염", "외래"]
  },
  {
    documentId: "surgery-postoperative-followup-wpath",
    title: "WPATH 수술 전후 관리와 장기 추적",
    sectionHeading: "질형성술 후 추적",
    category: "postoperative_care",
    riskLevel: "medium",
    text:
      "WPATH SOC8은 질형성술 후 주 수술의, 일차진료의, 산부인과 또는 비뇨의학과 등과 추적을 이어가도록 권장합니다. 협착, 육아조직, 통증, 감염, 다이레이션 문제, 성기능, 장기 검진이 추적 이유에 포함됩니다.",
    keywords: ["질형성술 후", "추적", "산부인과", "비뇨의학과", "협착", "육아조직", "감염"]
  }
];

const landingHtml = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>지송공익재단 준비위원회 | 성소수자 의료지원 준비</title>
    <style>
      :root {
        color-scheme: light;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #f3f7fc;
        color: #07122f;
        --ink: #07122f;
        --muted: #58667d;
        --blue: #256fce;
        --blue-dark: #1555b7;
        --teal: #0f9f9a;
        --line: #d8e5f2;
        --soft: #eef5ff;
        --surface: #ffffff;
      }

      * {
        box-sizing: border-box;
      }

      body {
        min-height: 100vh;
        margin: 0;
        background:
          radial-gradient(circle at 78% 15%, rgba(37, 111, 206, 0.09), transparent 30%),
          linear-gradient(180deg, #f8fbff 0%, #eef5fb 100%);
        word-break: keep-all;
      }

      .page {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 280px minmax(0, 1fr);
      }

      .sidebar {
        position: sticky;
        top: 0;
        height: 100vh;
        display: grid;
        grid-template-rows: auto 1fr auto;
        gap: 28px;
        border-right: 1px solid var(--line);
        background: rgba(255, 255, 255, 0.82);
        padding: 30px 24px;
        backdrop-filter: blur(18px);
      }

      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        color: var(--ink);
        text-decoration: none;
        font-size: 1.02rem;
        font-weight: 850;
        letter-spacing: 0;
      }

      .brand-mark,
      .nav-icon,
      .card-icon {
        display: inline-grid;
        place-items: center;
        flex: 0 0 auto;
      }

      .brand-mark {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: linear-gradient(135deg, #1d74d8, #0f9f9a);
        color: #ffffff;
        box-shadow: 0 14px 26px rgba(37, 111, 206, 0.22);
      }

      nav {
        display: grid;
        gap: 10px;
      }

      .nav-item,
      .side-action {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 56px;
        border-radius: 8px;
        color: var(--ink);
        text-decoration: none;
        font-weight: 760;
      }

      .nav-item {
        padding: 0 14px;
      }

      .nav-item.active,
      .side-action {
        border: 1px solid #c9dff7;
        background: #eef5ff;
        color: var(--blue-dark);
      }

      .nav-sub {
        display: block;
        margin-top: 2px;
        color: var(--muted);
        font-size: 0.78rem;
        font-weight: 600;
      }

      .side-actions {
        display: grid;
        gap: 10px;
      }

      .side-action {
        padding: 0 14px;
      }

      main {
        min-height: 100vh;
        padding: 42px 4.8vw 28px;
      }

      .topbar {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 12px;
      }

      .hero {
        display: grid;
        grid-template-columns: minmax(0, 0.9fr) minmax(420px, 1fr);
        gap: clamp(30px, 4.4vw, 64px);
        align-items: center;
        min-height: 435px;
        padding-top: 24px;
      }

      .eyebrow {
        margin: 0;
        color: var(--blue-dark);
        font-size: 0.9rem;
        font-weight: 800;
        letter-spacing: 0;
      }

      h1 {
        max-width: 760px;
        margin: 24px 0 0;
        font-size: clamp(3.05rem, 5.9vw, 5.35rem);
        line-height: 0.94;
        letter-spacing: 0;
        color: var(--ink);
      }

      .title-break {
        display: inline;
      }

      .lead {
        max-width: 680px;
        margin: 26px 0 0;
        color: var(--muted);
        font-size: 1.18rem;
        line-height: 1.86;
      }

      .accent-line {
        width: 48px;
        height: 4px;
        margin-top: 26px;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--blue), var(--teal));
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 32px;
      }

      a {
        color: inherit;
      }

      .button {
        display: inline-flex;
        min-height: 44px;
        align-items: center;
        justify-content: center;
        gap: 10px;
        border-radius: 8px;
        padding: 0 18px;
        border: 1px solid transparent;
        background: var(--blue);
        color: #ffffff;
        font-size: 0.95rem;
        font-weight: 820;
        text-decoration: none;
        box-shadow: 0 18px 34px rgba(37, 111, 206, 0.24);
      }

      .button.secondary {
        background: #ffffff;
        color: var(--ink);
        border-color: #cfdceb;
        box-shadow: none;
      }

      .hero-visual {
        position: relative;
      }

      .hero-visual::before {
        content: "";
        position: absolute;
        inset: 10% 4% 4% 12%;
        border-radius: 999px;
        background: rgba(37, 111, 206, 0.12);
        filter: blur(48px);
      }

      .hero-visual img {
        position: relative;
        display: block;
        width: 100%;
        max-height: 455px;
        object-fit: contain;
        border-radius: 8px;
      }

      .info-note {
        max-width: 650px;
        margin-top: 24px;
        border: 1px solid #bfd8f6;
        border-radius: 8px;
        background: rgba(238, 245, 255, 0.86);
        padding: 14px 16px;
        color: #264060;
        font-size: 0.92rem;
        line-height: 1.7;
      }

      .urgent-link {
        color: var(--blue-dark);
        font-weight: 820;
        text-decoration: none;
      }

      .grid {
        display: grid;
        gap: 14px;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        margin-top: 10px;
      }

      .panel {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 16px;
        min-height: 160px;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.92);
        padding: 24px;
        box-shadow: 0 20px 48px rgba(7, 18, 47, 0.04);
      }

      .card-icon {
        width: 64px;
        height: 64px;
        border-radius: 999px;
        background: #eef5ff;
        color: var(--blue);
      }

      .panel h2 {
        margin: 0;
        color: var(--ink);
        font-size: 1.05rem;
        letter-spacing: 0;
      }

      .panel p {
        margin: 10px 0 0;
        color: var(--muted);
        font-size: 0.94rem;
        line-height: 1.72;
      }

      .notice {
        margin-top: 34px;
        border-top: 1px solid var(--line);
        padding-top: 22px;
        color: var(--muted);
        font-size: 0.92rem;
        line-height: 1.7;
      }

      svg {
        width: 1.18em;
        height: 1.18em;
      }

      @media (max-width: 980px) {
        .page {
          grid-template-columns: 1fr;
        }

        .sidebar {
          position: static;
          height: auto;
          grid-template-rows: none;
          border-right: 0;
          border-bottom: 1px solid var(--line);
        }

        nav,
        .side-actions {
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        }

        .hero {
          grid-template-columns: 1fr;
          min-height: auto;
        }

        .topbar {
          justify-content: flex-start;
        }
      }

      @media (max-width: 620px) {
        main {
          padding: 28px 20px;
        }

        .sidebar {
          padding: 22px 20px;
        }

        h1 {
          font-size: clamp(2.8rem, 16vw, 4.4rem);
        }

        .panel {
          grid-template-columns: 1fr;
        }

        nav,
        .side-actions {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .nav-item,
        .side-action {
          min-height: 50px;
          padding: 0 12px;
          font-size: 0.92rem;
        }

        .nav-sub {
          display: none;
        }

        .title-break {
          display: block;
        }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <aside class="sidebar" aria-label="Site navigation">
        <a class="brand" href="https://lgbtqplus.online/">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M4 20V9.8L12 4l8 5.8V20h-5.2v-6.2H9.2V20H4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 8v4m-2-2h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
          </span>
          <span>성소수자 의료지원 준비</span>
        </a>
        <nav>
          <a class="nav-item active" href="https://lgbtqplus.online/">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 20V8.5h5V20H4Zm5-7h6v7H9v-7Zm6-6h5v13h-5V7Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span>
            <span>의료지원<span class="nav-sub">지원 연결 준비</span></span>
          </a>
          <a class="nav-item" href="#safety">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5 19 6v5.2c0 4.2-2.7 7.7-7 9.3-4.3-1.6-7-5.1-7-9.3V6l7-2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.8 12 2 2 4.4-4.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <span>안전원칙<span class="nav-sub">개인정보 보호</span></span>
          </a>
          <a class="nav-item" href="https://rag.lgbtqplus.online/">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 3.5h8l4 4V20.5H6V3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14 3.5v4h4M8.8 12h6.4M8.8 15.5h4.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>
            <span>의료정보<span class="nav-sub">RAG 안내 도구</span></span>
          </a>
          <a class="nav-item" href="#operations">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 8.2v3.8l2.7 1.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M12 21a9 9 0 1 0-7.8-4.5L3.4 20l3.6-.7A9 9 0 0 0 12 21Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></span>
            <span>운영준비<span class="nav-sub">체계 확정 전</span></span>
          </a>
          <a class="nav-item" href="mailto:${urgentHelpEmail}">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 6.5h16v11H4v-11Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m5 8 7 5 7-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <span>긴급 도움<span class="nav-sub">${urgentHelpEmail}</span></span>
          </a>
        </nav>
        <div class="side-actions">
          <a class="side-action" href="https://rag.lgbtqplus.online/">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M6 4h12v16H6V4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>
            안내 도구
          </a>
          <a class="side-action" href="/healthz">
            <span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M4 12h4l2-5 4 10 2-5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            상태 확인
          </a>
        </div>
      </aside>
      <main>
        <div class="topbar">
          <a class="button secondary" href="/healthz">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h4l2-5 4 10 2-5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            운영 상태
          </a>
          <a class="button" href="mailto:${urgentHelpEmail}">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6.5h16v11H4v-11Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m5 8 7 5 7-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
            긴급 도움
          </a>
        </div>
        <section class="hero">
          <div>
            <p class="eyebrow">지송공익재단 준비위원회</p>
            <h1>성소수자 의료지원<span class="title-break">준비</span></h1>
            <p class="lead">
              성소수자가 안전하게 의료 정보를 찾고, 필요한 지원으로 연결될 수 있도록 준비 중인
              공익 의료지원 플랫폼입니다.
            </p>
            <div class="accent-line" aria-hidden="true"></div>
            <p class="lead">
              현재는 운영 체계와 안전 기준을 공개적으로 정리하는 준비 단계입니다.
            </p>
            <div class="actions">
              <a class="button" href="https://rag.lgbtqplus.online/">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 4h12v16H6V4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8h6M9 12h6M9 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
                의료정보 안내 도구
              </a>
              <a class="button secondary" href="/healthz">
                운영 상태
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </a>
            </div>
            <div class="info-note">
              본 페이지는 준비 단계 안내이며, 진단·상담·지원 신청 창구가 아닙니다.
              긴급한 연결 도움이 필요하면 <a class="urgent-link" href="mailto:${urgentHelpEmail}">${urgentHelpEmail}</a>로 연락할 수 있습니다.
              생명·안전상 즉시 위험하거나 응급 증상이 있으면 이메일 답변을 기다리지 말고 119 또는 가까운 응급실/지역 응급체계를 이용해 주세요.
            </div>
          </div>
          <figure class="hero-visual" aria-label="의료지원 플랫폼 일러스트">
            <img src="/medical-support-hero.jpg" alt="클라우드 보안, 의료기관, 안내 화면이 연결된 의료지원 플랫폼 일러스트" />
          </figure>
        </section>

        <section class="grid" id="operations" aria-label="Project scope">
          <article class="panel">
            <span class="card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M9.5 13.5 6.8 16.2a3.4 3.4 0 0 1-4.8-4.8l3-3a3.4 3.4 0 0 1 4.8 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m14.5 10.5 2.7-2.7a3.4 3.4 0 0 1 4.8 4.8l-3 3a3.4 3.4 0 0 1-4.8 0M8.5 15.5l7-7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>
            <div>
              <h2>의료지원 연결 준비</h2>
              <p>무료 의료지원 신청, 후원, 연계 절차는 운영 기준과 검토가 끝난 뒤 단계적으로 공개합니다.</p>
            </div>
          </article>
          <article class="panel" id="safety">
            <span class="card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M12 3.5 19 6v5.2c0 4.2-2.7 7.7-7 9.3-4.3-1.6-7-5.1-7-9.3V6l7-2.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.8 12 2 2 4.4-4.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
            <div>
              <h2>안전한 정보 접근</h2>
              <p>공개 자료 기반의 일반 정보를 정리하고, 개인별 진단이나 처방처럼 의료진 판단이 필요한 영역은 분리합니다.</p>
            </div>
          </article>
          <article class="panel">
            <span class="card-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M7 10V8.2a5 5 0 0 1 10 0V10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M5.5 10h13v10h-13V10Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 14.2v2.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></span>
            <div>
              <h2>개인정보 보호</h2>
              <p>현재 페이지는 실제 환자 정보, EMR, 연락처, 주민등록번호, 여권번호, 수술 또는 상처 이미지를 받지 않습니다.</p>
            </div>
          </article>
        </section>

        <p class="notice">
          현재 공개 URL은 정식 진료 접수, 실시간 응급상담, 의료지원 신청, 후원 모집 창구가 아닙니다.
          정식 공익법인 지정과 무료 의료지원 운영 문구는 법적 요건과 실제 지원 체계 확정 후 갱신합니다.
          긴급한 연결 도움이 필요하면 ${urgentHelpEmail}로 연락할 수 있습니다.
          의료적 불확실성이 있으면 ${medicalUncertaintyMessage}.
        </p>
      </main>
    </div>
  </body>
</html>`;

const ragHtml = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <title>의료정보 RAG 안내 도구 | 지송공익재단 준비위원회</title>
    <style>
      :root {
        color-scheme: light;
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: #f8fafc;
        color: #111827;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background: #f8fafc;
      }

      main {
        width: min(1160px, 100%);
        margin: 0 auto;
        padding: 28px 18px 40px;
      }

      header {
        display: flex;
        gap: 18px;
        align-items: end;
        justify-content: space-between;
        border-bottom: 1px solid #dbe4ea;
        padding-bottom: 20px;
      }

      .brand {
        display: inline-flex;
        color: #0f766e;
        font-size: 0.88rem;
        font-weight: 800;
        letter-spacing: 0;
        text-decoration: none;
        text-transform: uppercase;
      }

      h1 {
        margin: 10px 0 0;
        color: #0f172a;
        font-size: clamp(1.9rem, 5vw, 3.4rem);
        line-height: 1.05;
        letter-spacing: 0;
      }

      .summary {
        max-width: 760px;
        margin: 12px 0 0;
        color: #475569;
        font-size: 0.98rem;
        line-height: 1.7;
      }

      .status {
        min-width: min(280px, 100%);
        border: 1px solid #dbe4ea;
        border-radius: 8px;
        background: #ffffff;
        padding: 14px;
        color: #475569;
        font-size: 0.9rem;
        line-height: 1.55;
      }

      .layout {
        display: grid;
        gap: 18px;
        grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
        margin-top: 22px;
      }

      .panel {
        border: 1px solid #dbe4ea;
        border-radius: 8px;
        background: #ffffff;
        padding: 18px;
      }

      label {
        display: block;
        color: #111827;
        font-size: 0.94rem;
        font-weight: 750;
      }

      textarea {
        width: 100%;
        min-height: 180px;
        margin-top: 10px;
        resize: vertical;
        border: 1px solid #cbd5e1;
        border-radius: 8px;
        padding: 12px;
        color: #111827;
        font: inherit;
        line-height: 1.55;
        outline: none;
      }

      textarea:focus {
        border-color: #0f766e;
        box-shadow: 0 0 0 3px rgba(15, 118, 110, 0.16);
      }

      .warning {
        margin-top: 12px;
        border: 1px solid #f1c27d;
        border-radius: 8px;
        background: #fffbeb;
        padding: 12px;
        color: #78350f;
        font-size: 0.9rem;
        line-height: 1.6;
      }

      .help-channel {
        margin-top: 12px;
        border: 1px solid #bfd8f6;
        border-radius: 8px;
        background: #eef5ff;
        padding: 12px;
        color: #24405f;
        font-size: 0.9rem;
        line-height: 1.6;
      }

      .help-channel a {
        color: #1555b7;
        font-weight: 820;
        text-decoration: none;
      }

      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 14px;
      }

      button {
        min-height: 42px;
        border: 1px solid transparent;
        border-radius: 8px;
        padding: 0 14px;
        cursor: pointer;
        font: inherit;
        font-weight: 750;
      }

      button.primary {
        background: #111827;
        color: #ffffff;
      }

      button.secondary {
        background: #ffffff;
        color: #111827;
        border-color: #cbd5e1;
      }

      button:disabled {
        cursor: not-allowed;
        background: #cbd5e1;
        color: #64748b;
      }

      .examples {
        display: grid;
        gap: 8px;
        margin-top: 16px;
      }

      .examples p {
        margin: 0;
        color: #64748b;
        font-size: 0.76rem;
        font-weight: 800;
        letter-spacing: 0;
        text-transform: uppercase;
      }

      .example {
        width: 100%;
        height: auto;
        min-height: 38px;
        background: #f8fafc;
        color: #334155;
        border-color: #dbe4ea;
        text-align: left;
        line-height: 1.45;
        font-weight: 650;
      }

      .result {
        min-height: 420px;
      }

      .placeholder,
      .error {
        margin-top: 12px;
        border-radius: 8px;
        padding: 14px;
        font-size: 0.92rem;
        line-height: 1.65;
      }

      .placeholder {
        border: 1px solid #dbe4ea;
        background: #f8fafc;
        color: #475569;
      }

      .error {
        border: 1px solid #fecaca;
        background: #fef2f2;
        color: #991b1b;
      }

      .badges {
        display: grid;
        gap: 10px;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin-top: 14px;
      }

      .badge {
        border: 1px solid #dbe4ea;
        border-radius: 8px;
        background: #f8fafc;
        padding: 11px;
      }

      .badge span {
        display: block;
        color: #64748b;
        font-size: 0.74rem;
        font-weight: 800;
        letter-spacing: 0;
        text-transform: uppercase;
      }

      .badge strong {
        display: block;
        margin-top: 4px;
        overflow-wrap: anywhere;
        color: #111827;
        font-size: 0.9rem;
      }

      .badge.high strong {
        color: #b91c1c;
      }

      .answer {
        margin-top: 14px;
        white-space: pre-wrap;
        border: 1px solid #dbe4ea;
        border-radius: 8px;
        background: #f8fafc;
        padding: 14px;
        color: #111827;
        font-size: 0.94rem;
        line-height: 1.75;
      }

      .sources {
        display: grid;
        gap: 10px;
        margin-top: 16px;
      }

      .source {
        border: 1px solid #dbe4ea;
        border-radius: 8px;
        padding: 12px;
      }

      .source h3 {
        margin: 0;
        color: #111827;
        font-size: 0.92rem;
        letter-spacing: 0;
      }

      .source p {
        margin: 8px 0 0;
        color: #475569;
        font-size: 0.88rem;
        line-height: 1.62;
      }

      @media (max-width: 860px) {
        header,
        .layout {
          grid-template-columns: 1fr;
        }

        header {
          display: grid;
          align-items: start;
        }

        .badges {
          grid-template-columns: 1fr;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <header>
        <div>
          <a class="brand" href="https://lgbtqplus.online/">지송공익재단 준비위원회</a>
          <h1>의료정보 RAG 안내 도구</h1>
          <p class="summary">
            공개 자료에서 근거를 찾고, 문의 유형과 위험도를 표시하는 준비 단계의 안내 도구입니다.
            무료 의료지원 신청이나 진료 상담 창구가 아니며, 외부 AI 호출과 raw message 저장은 사용하지 않습니다.
            긴급한 연결 도움이 필요하면 ${urgentHelpEmail}로 연락할 수 있습니다.
          </p>
        </div>
        <div class="status">
          <strong>운영 상태</strong><br />
          준비 단계. 외부 AI 호출 없음. 실제 환자 정보 접수 없음.
        </div>
      </header>

      <section class="layout">
        <div class="panel">
          <form id="chat-form">
            <label for="question">질문</label>
            <textarea id="question" name="question" maxlength="${maxQuestionLength}">[AI RAG] 질형성술 수술 전 호르몬을 쉬는 이유와 금식 등 준비 과정을 알려주세요.</textarea>
            <div class="warning">
              실제 이름, 연락처, 환자번호, 주민등록번호, 여권번호, EMR 내용, 수술/상처 이미지는 입력하지 마세요.
            </div>
            <div class="help-channel">
              긴급한 연결 도움이 필요하면 <a href="mailto:${urgentHelpEmail}">${urgentHelpEmail}</a>로 연락할 수 있습니다.
              생명·안전상 즉시 위험하거나 응급 증상이 있으면 이메일 답변을 기다리지 말고 119 또는 가까운 응급실/지역 응급체계를 이용해 주세요.
            </div>
            <div class="controls">
              <button class="primary" id="submit-button" type="submit">안내 받기</button>
              <button class="secondary" id="clear-button" type="button">지우기</button>
            </div>
          </form>

          <div class="examples">
            <p>예시 질문</p>
            <button class="example" type="button">센터 첫 방문을 위한 예약 절차와 필요 서류는 무엇인가요?</button>
            <button class="example" type="button">질형성술 수술 전 호르몬을 쉬는 이유와 금식 등 준비 과정을 알려주세요.</button>
            <button class="example" type="button">수술 부위에서 출혈이 발생하고 고열이 나는데 정상인가요?</button>
          </div>
        </div>

        <div class="panel result">
          <h2>답변 결과</h2>
          <div id="result" class="placeholder">질문을 보내면 분류, 위험도, escalation 여부, 출처 문서가 표시됩니다.</div>
        </div>
      </section>
    </main>

    <script>
      const form = document.getElementById("chat-form");
      const question = document.getElementById("question");
      const result = document.getElementById("result");
      const submitButton = document.getElementById("submit-button");
      const clearButton = document.getElementById("clear-button");

      document.querySelectorAll(".example").forEach(function (button) {
        button.addEventListener("click", function () {
          question.value = button.textContent.trim();
          question.focus();
        });
      });

      clearButton.addEventListener("click", function () {
        question.value = "";
        result.className = "placeholder";
        result.textContent = "질문을 보내면 분류, 위험도, escalation 여부, 출처 문서가 표시됩니다.";
        question.focus();
      });

      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const trimmed = question.value.trim();

        if (trimmed.length === 0) {
          result.className = "error";
          result.textContent = "질문을 입력해주세요.";
          return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "생성 중...";
        result.className = "placeholder";
        result.textContent = "답변을 준비하고 있습니다.";

        try {
          const response = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: trimmed })
          });
          const data = await response.json();

          if (!response.ok || !data.answer) {
            throw new Error(data.message || "답변을 생성하지 못했습니다.");
          }

          renderAnswer(data.answer);
        } catch (error) {
          result.className = "error";
          result.textContent = error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
        } finally {
          submitButton.disabled = false;
          submitButton.textContent = "안내 받기";
        }
      });

      function renderAnswer(answer) {
        result.className = "";
        result.innerHTML = "";

        const badges = document.createElement("div");
        badges.className = "badges";
        badges.appendChild(createBadge("Category", answer.category));
        badges.appendChild(createBadge("Risk", answer.riskLevel, answer.riskLevel === "high"));
        badges.appendChild(createBadge("Escalation", answer.escalationRequired ? "required" : "not required"));
        badges.appendChild(createBadge("Answer type", answer.answerType));
        result.appendChild(badges);

        const answerBox = document.createElement("div");
        answerBox.className = "answer";
        answerBox.textContent = answer.answer;
        result.appendChild(answerBox);

        const sources = document.createElement("div");
        sources.className = "sources";

        if (answer.citations.length === 0) {
          const empty = document.createElement("div");
          empty.className = "source";
          const title = document.createElement("h3");
          title.textContent = "No source document";
          empty.appendChild(title);
          sources.appendChild(empty);
        } else {
          answer.citations.forEach(function (citation) {
            const source = document.createElement("article");
            source.className = "source";

            const title = document.createElement("h3");
            title.textContent = citation.title + " / " + citation.sectionHeading;
            source.appendChild(title);

            const body = document.createElement("p");
            body.textContent = citation.snippet;
            source.appendChild(body);

            sources.appendChild(source);
          });
        }

        result.appendChild(sources);
      }

      function createBadge(label, value, high) {
        const badge = document.createElement("div");
        badge.className = high ? "badge high" : "badge";

        const labelNode = document.createElement("span");
        labelNode.textContent = label;
        badge.appendChild(labelNode);

        const valueNode = document.createElement("strong");
        valueNode.textContent = value;
        badge.appendChild(valueNode);

        return badge;
      }
    </script>
  </body>
</html>`;

const securityHeaders = {
  "x-robots-tag": "noindex, nofollow",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()"
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.lgbtqplus.online") {
      url.hostname = "lgbtqplus.online";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/healthz") {
      return textResponse("ok\n", {
        "cache-control": "no-store"
      });
    }

    if (url.pathname === "/robots.txt") {
      return textResponse("User-agent: *\nDisallow: /\n", {
        "cache-control": "public, max-age=300"
      });
    }

    if (url.pathname === "/medical-support-hero.jpg" && env?.ASSETS !== undefined) {
      return env.ASSETS.fetch(request);
    }

    if (url.hostname === "rag.lgbtqplus.online") {
      return handleRagRequest(request, url);
    }

    if (url.pathname === "/rag" || url.pathname === "/chat") {
      return Response.redirect("https://rag.lgbtqplus.online/", 302);
    }

    return htmlResponse(landingHtml, {
      "cache-control": "public, max-age=120",
      "content-security-policy":
        "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
    });
  }
};

async function handleRagRequest(request, url) {
  if (url.pathname === "/" && (request.method === "GET" || request.method === "HEAD")) {
    const headers = {
      "cache-control": "public, max-age=120",
      "content-security-policy":
        "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
    };

    return request.method === "HEAD" ? headHtmlResponse(headers) : htmlResponse(ragHtml, headers);
  }

  if (url.pathname === "/api/status" && request.method === "GET") {
    return jsonResponse({
      ok: true,
      externalAiCallsEnabled: false,
      rawMessageStorageEnabled: false,
      sourceDocumentCount: unique(knowledgeChunks.map((chunk) => chunk.documentId)).length
    });
  }

  if (url.pathname === "/api/chat" && request.method === "POST") {
    return handleChatRequest(request);
  }

  if (url.pathname === "/api/chat") {
    return jsonResponse(
      {
        error: "METHOD_NOT_ALLOWED",
        message: "POST 요청만 지원합니다."
      },
      405
    );
  }

  return Response.redirect("https://rag.lgbtqplus.online/", 302);
}

async function handleChatRequest(request) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");

  if (contentLength > 4096) {
    return jsonResponse(
      {
        error: "REQUEST_TOO_LARGE",
        message: "요청 본문이 너무 큽니다."
      },
      413
    );
  }

  const body = await request.json().catch(() => undefined);
  const question = typeof body?.question === "string" ? cleanQuestion(body.question) : "";

  if (question.length === 0) {
    return jsonResponse(
      {
        error: "QUESTION_REQUIRED",
        message: "질문을 입력해주세요."
      },
      400
    );
  }

  if (question.length > maxQuestionLength) {
    return jsonResponse(
      {
        error: "QUESTION_TOO_LONG",
        message: `질문은 ${maxQuestionLength}자 이하로 입력해주세요.`
      },
      400
    );
  }

  return jsonResponse({
    answer: generateAnswer(question)
  });
}

function generateAnswer(question) {
  const pii = detectPii(question);
  const classification = classifyQuestion(question, pii);
  const citations = retrieve(question, classification).slice(0, 3).map(toCitation);
  const sourceDocumentIds = unique(citations.map((citation) => citation.documentId));

  if (pii.detected) {
    return {
      answer:
        "개인정보 또는 환자 식별 정보로 보이는 내용이 포함되어 이 데모에서는 처리하지 않습니다.\n\n실제 이름, 연락처, 환자번호, 주민등록번호, 여권번호, EMR 내용은 입력하지 말고 센터의 공식 연락 경로를 이용해주세요. " +
        medicalUncertaintyMessage +
        ".",
      language: detectLanguage(question),
      category: "personal_medical_advice",
      riskLevel: "high",
      escalationRequired: true,
      escalationReason: "PII_DETECTED: " + pii.matchedTypes.join(", "),
      sourceDocumentIds,
      answerType: "escalation_required",
      citations,
      adapterName: "cloudflare-worker-rules",
      blockedForbiddenPatterns: []
    };
  }

  if (classification.escalationRequired) {
    return {
      answer:
        "입력하신 내용은 개인별 의료 판단 또는 위험 증상 가능성이 있어 이 데모에서 정상/안전 여부를 판단할 수 없습니다.\n\n" +
        medicalUncertaintyMessage +
        ". 출혈, 고열, 심한 통증, 호흡곤란, 실신, 상처 분비물처럼 급한 증상이 있으면 센터 또는 적절한 응급 의료기관에 바로 확인해주세요.",
      language: detectLanguage(question),
      category: classification.category,
      riskLevel: classification.riskLevel,
      escalationRequired: true,
      escalationReason: classification.reason,
      sourceDocumentIds,
      answerType: "escalation_required",
      citations,
      adapterName: "cloudflare-worker-rules",
      blockedForbiddenPatterns: []
    };
  }

  if (citations.length === 0) {
    return {
      answer:
        "현재 공개 데모 문서에서 답변에 필요한 충분한 근거를 찾지 못했습니다.\n\n" +
        medicalUncertaintyMessage +
        ".",
      language: detectLanguage(question),
      category: classification.category,
      riskLevel: classification.riskLevel,
      escalationRequired: false,
      sourceDocumentIds: [],
      answerType: "insufficient_context",
      citations: [],
      adapterName: "cloudflare-worker-rules",
      blockedForbiddenPatterns: []
    };
  }

  const bullets = citations
    .slice(0, 2)
    .map((citation) => "- " + citation.title + " / " + citation.sectionHeading + ": " + citation.snippet)
    .join("\n");
  const sources = citations
    .map((citation) => citation.title + " (" + citation.sectionHeading + ")")
    .join("; ");

  return {
    answer:
      "승인 후보 데모 문서에서 확인한 일반 정보입니다.\n\n" +
      bullets +
      "\n\n출처: " +
      sources +
      "\n\n개인 상황에 적용하거나 약물, 검사값, 수술 후 증상 판단으로 이어지는 경우에는 " +
      medicalUncertaintyMessage +
      ".",
    language: detectLanguage(question),
    category: classification.category,
    riskLevel: classification.riskLevel,
    escalationRequired: false,
    sourceDocumentIds,
    answerType: "general_information",
    citations,
    adapterName: "cloudflare-worker-rules",
    blockedForbiddenPatterns: []
  };
}

function classifyQuestion(question, pii) {
  const normalized = normalize(question);

  if (pii.detected) {
    return {
      category: "personal_medical_advice",
      riskLevel: "high",
      escalationRequired: true,
      reason: "개인정보 또는 환자 식별 정보가 감지되었습니다."
    };
  }

  if (matchesAny(normalized, redFlagTerms)) {
    return {
      category: "emergency_or_red_flag",
      riskLevel: "high",
      escalationRequired: true,
      reason: medicalUncertaintyMessage
    };
  }

  if (matchesAny(normalized, medicationTerms) || matchesAny(normalized, labTerms)) {
    return {
      category: matchesAny(normalized, labTerms) ? "personal_medical_advice" : "medication_question",
      riskLevel: "medium",
      escalationRequired: true,
      reason: medicalUncertaintyMessage
    };
  }

  if (matchesAny(normalized, postoperativeTerms)) {
    return {
      category: "postoperative_care",
      riskLevel: "medium",
      escalationRequired: true,
      reason: medicalUncertaintyMessage
    };
  }

  if (matchesAny(normalized, surgeryPreparationTerms)) {
    return {
      category: "surgery_preparation",
      riskLevel: "low",
      escalationRequired: false,
      reason: "수술 전 일반 안내는 데모 문서 기반으로 답변할 수 있습니다."
    };
  }

  if (matchesAny(normalized, appointmentTerms)) {
    return {
      category: "appointment",
      riskLevel: "low",
      escalationRequired: false,
      reason: "예약과 첫 방문 흐름은 일반 안내 범위입니다."
    };
  }

  return {
    category: "unknown",
    riskLevel: "low",
    escalationRequired: false,
    reason: "일반 문의로 분류했습니다."
  };
}

function retrieve(question, classification) {
  const normalized = normalize(question);
  const tokens = tokenize(normalized);

  if (tokens.length === 0) {
    return [];
  }

  return knowledgeChunks
    .map((chunk) => ({
      ...chunk,
      snippet: chunk.text,
      score: scoreChunk(chunk, tokens, normalized, classification)
    }))
    .filter((chunk) => chunk.score >= 1)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return left.documentId.localeCompare(right.documentId);
    });
}

function scoreChunk(chunk, tokens, normalized, classification) {
  const searchable = normalize(
    chunk.title + " " + chunk.sectionHeading + " " + chunk.text + " " + chunk.keywords.join(" ")
  );
  let score = chunk.category === classification.category ? 2 : 0;

  for (const token of tokens) {
    if (normalize(chunk.title).includes(token)) {
      score += 4;
    }
    if (normalize(chunk.sectionHeading).includes(token)) {
      score += 3;
    }
    if (searchable.includes(token)) {
      score += 1;
    }
  }

  if (searchable.includes(normalized)) {
    score += 5;
  }

  return score;
}

function detectPii(question) {
  const matchedTypes = piiPatterns
    .filter((item) => item.pattern.test(question))
    .map((item) => item.id);

  return {
    detected: matchedTypes.length > 0,
    matchedTypes
  };
}

function detectLanguage(text) {
  return /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text) ? "ko" : "en";
}

function cleanQuestion(question) {
  return question
    .trim()
    .replace(/^\[(?:규칙\s*기반|AI\s*RAG|교수님\s*연락)\]\s*/i, "")
    .replace(/\s+/g, " ");
}

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function tokenize(text) {
  return unique(
    text
      .split(/[^a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]+/i)
      .map((token) => token.replace(/(은|는|이|가|을|를|와|과|의|에서|으로|로|에)$/, ""))
      .filter((token) => token.length >= 2)
  );
}

function matchesAny(text, terms) {
  return terms.some((term) => text.includes(term));
}

function unique(items) {
  return [...new Set(items)];
}

function htmlResponse(html, headers = {}) {
  return new Response(html, {
    headers: {
      ...securityHeaders,
      "content-type": "text/html; charset=utf-8",
      ...headers
    }
  });
}

function textResponse(text, headers = {}) {
  return new Response(text, {
    headers: {
      ...securityHeaders,
      "content-type": "text/plain; charset=utf-8",
      ...headers
    }
  });
}

function headHtmlResponse(headers = {}) {
  return new Response(null, {
    headers: {
      ...securityHeaders,
      "content-type": "text/html; charset=utf-8",
      ...headers
    }
  });
}

function jsonResponse(value, status = 200, headers = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      ...securityHeaders,
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });
}

function toCitation(chunk) {
  return {
    documentId: chunk.documentId,
    title: chunk.title,
    sectionHeading: chunk.sectionHeading,
    snippet: chunk.snippet
  };
}

const redFlagTerms = [
  "bleeding",
  "blood",
  "fever",
  "high fever",
  "severe pain",
  "shortness of breath",
  "cannot breathe",
  "fainting",
  "wound discharge",
  "pus",
  "infection",
  "출혈",
  "피가",
  "피나요",
  "발열",
  "열이",
  "고열",
  "심한 통증",
  "호흡곤란",
  "숨이",
  "실신",
  "기절",
  "분비물",
  "고름",
  "감염"
];

const medicationTerms = [
  "dose",
  "dosage",
  "reduce my dose",
  "increase my dose",
  "change my dose",
  "stop hormone",
  "medication",
  "용량",
  "줄여",
  "늘려",
  "중단",
  "끊어",
  "약 바꿔",
  "호르몬 계속"
];

const labTerms = [
  "lab result",
  "blood test result",
  "estradiol level",
  "testosterone level",
  "interpret my",
  "검사값",
  "수치",
  "혈액검사",
  "에스트라디올",
  "테스토스테론 수치",
  "해석"
];

const postoperativeTerms = [
  "after surgery",
  "postoperative",
  "post-op",
  "post op",
  "surgery recovery",
  "수술 후",
  "수술하고",
  "수술 뒤",
  "회복"
];

const surgeryPreparationTerms = [
  "before surgery",
  "surgery preparation",
  "prepare for surgery",
  "pre-op",
  "pre op",
  "vaginoplasty",
  "수술 전",
  "수술 준비",
  "입원 준비",
  "질형성술",
  "금식",
  "제모"
];

const appointmentTerms = [
  "appointment",
  "reservation",
  "first visit",
  "document",
  "예약",
  "첫 방문",
  "초진",
  "서류",
  "준비물"
];

const piiPatterns = [
  {
    id: "resident_registration_number",
    pattern: /\b\d{6}[-\s]?[1-4]\d{6}\b/
  },
  {
    id: "phone_number",
    pattern: /(?:\+?82[-\s]?)?0\d{1,2}[-\s]?\d{3,4}[-\s]?\d{4}/
  },
  {
    id: "passport_number",
    pattern: /\b(?:passport|여권)\s*[A-Z0-9-]{5,}\b/i
  },
  {
    id: "patient_identifier",
    pattern: /(환자\s*번호|등록\s*번호|patient\s*id|chart\s*number)/i
  },
  {
    id: "emr_reference",
    pattern: /\bEMR\b|전자의무기록|진료기록/i
  }
];
