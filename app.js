// 일일 업무보고서 생성과 출력 제어를 담당하는 스크립트입니다.
document.addEventListener('DOMContentLoaded', () => {
  const MODEL_NAME = 'gpt-4o-mini';
  const TOKEN_BUDGET = 12000;
  const storageKey = 'securex_api_key';

  const reportDate = document.getElementById('reportDate');
  const apiKeyInput = document.getElementById('apiKeyInput');
  const apiStatus = document.getElementById('apiStatus');
  const tokenUsageValue = document.getElementById('tokenUsageValue');
  const tokenRemainingValue = document.getElementById('tokenRemainingValue');
  const messengerInput = document.getElementById('messengerInput');
  const jiraInput = document.getElementById('jiraInput');
  const summaryTableBody = document.getElementById('summaryTableBody');
  const reportTitle = document.getElementById('reportTitle');
  const reportBody = document.getElementById('reportBody');
  const reportGeneratedAt = document.getElementById('reportGeneratedAt');
  const reportModeLabel = document.getElementById('reportModeLabel');
  const reportModeNote = document.getElementById('reportModeNote');
  const loadSampleBtn = document.getElementById('loadSampleBtn');
  const localSampleBtn = document.getElementById('localSampleBtn');
  const aiReportBtn = document.getElementById('aiReportBtn');
  const copyBtn = document.getElementById('copyBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const resetBtn = document.getElementById('resetBtn');
  const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
  const deleteApiKeyBtn = document.getElementById('deleteApiKeyBtn');
  const statusMessage = document.getElementById('statusMessage');

  const sampleMessenger = `# SecureX 기술지원팀 메신저 대화 샘플
# 주의: 실제 고객 정보는 제외한 실습용 데이터입니다.

============================================================
[SecureX 기술지원팀 메신저 대화 샘플]
일자: 2026-05-27
채널: #securex-support-daily
============================================================

09:05 박민준(기술지원) - 고객사 A NAC 인증 실패 확인. 사용자 그룹 매핑 조건과 CWP 정책 적용 범위를 재검토할 예정입니다.
09:12 이서연(보안분석) - EDR 탐지 sample_tool.exe는 ML 기반 오탐 가능성이 높습니다. 파일 해시와 반복 탐지 여부를 추가 확인하겠습니다.
09:20 김도윤(인프라) - 지점 B Agent Offline은 방화벽 정책 변경 이후 발생했습니다. 현재 18대 중 12대는 정상, 6대는 추가 점검이 필요합니다.
09:35 정하린(고객응대) - 고객사 A 담당자에게 추가 확인 메일을 발송했습니다. 사용자 ID, 발생 시각, 캐시 정보, 증상 재현 여부를 요청했습니다.
10:10 박민준(기술지원) - NAC 인증 실패는 인증 서버 자체보다는 정책 조건 영향 가능성이 높아 보입니다.
10:25 이서연(보안분석) - EDR 탐지는 단일 단말에서만 발생했습니다. 오탐 DB 등록 여부를 함께 검토하겠습니다.
11:00 김도윤(인프라) - 지점 B 방화벽과 Policy Server 간 통신 차단이 일부 오프라인 원인으로 보입니다. 오후 2시에 1차 점검을 진행하겠습니다.
11:30 정하린(고객응대) - SSL 인증서 경고는 관리 콘솔 Chrome과 Edge 모두에서 재현됩니다. 만료일과 체인 구성을 확인해 달라고 요청했습니다.
13:15 박민준(기술지원) - 정책 미적용 단말 추가 확인 중입니다. Agent Offline과 정책 미적용 단말을 구분해서 보겠습니다.
14:05 이서연(보안분석) - sample_tool.exe는 개발 빌드에서 생성된 실행 파일로 보입니다. 배포 경로와 사용 범위를 확인해야 합니다.
14:40 김도윤(인프라) - 지점 B KeepAlive 통신 차단 구간을 확인했습니다. 정책 수정 후 상태를 재점검하겠습니다.
15:10 정하린(고객응대) - 고객사 A의 인증 실패 건은 비밀번호 문제가 아닙니다. 사용자 ID와 발생 시각만 공유된 상태입니다.
15:45 박민준(기술지원) - NAC 그룹 매핑 오류 가능성이 높습니다. 금일 정책 조건 수정 후 내일 오전 고객과 재확인하겠습니다.
16:20 이서연(보안분석) - 추가 탐지는 없습니다. 내일 오전까지 반복 여부를 모니터링하겠습니다.
16:45 김도윤(인프라) - Agent 12대는 정상, 6대는 Offline입니다. 서비스 상태와 로컬 방화벽 설정을 추가 확인해야 합니다.
17:20 정하린(고객응대) - 오늘 이슈를 정리했습니다. NAC, Agent, EDR, SSL 순으로 고객 회신용 초안을 만들겠습니다.`;

  const sampleJira = `ticket_id,task_type,title,owner,status,priority,due_date,customer,related_system,progress,issue_summary,next_action
SX-101,Incident,NAC 인증 실패 원인 분석,박민준,진행 중,High,2026-05-28,고객사 A,SecureX NAC,70%,사용자 그룹 매핑 오류 가능성 확인,정책 그룹 조건 재검토 후 고객과 적용 여부 확인
SX-102,Incident,지점 B Agent Offline 확인,김도윤,진행 중,High,2026-05-28,고객사 B,SecureX NAC Agent,80%,방화벽 정책 수정 후 일부 단말만 정상화,잔여 6대 Agent 서비스 및 로컬 방화벽 확인
SX-103,Security Review,EDR ML 탐지 이벤트 분석,이서연,모니터링,Medium,2026-05-29,고객사 C,SecureX EDR,60%,"단일 단말 ML 탐지, 오탐 가능성 존재",파일 해시와 반복 탐지 여부 모니터링
SX-104,Support,SSL 인증서 경고 문의 대응,정하린,대기,Medium,2026-05-28,고객사 D,SecureX Console,30%,인증서 교체 여부 확인 필요,고객 회신 수신 후 인증서 만료일 및 체인 확인
SX-105,Change,정책 미적용 단말 점검,박민준,진행 중,Medium,2026-05-29,고객사 A,SecureX Policy,50%,정책 저장 후 일부 단말에 반영 안 됨,변경정책적용 여부와 Agent 상태 비교
SX-106,Documentation,고객 회신용 1차 답변 정리,정하린,완료,Low,2026-05-27,공통,Customer Support,100%,고객별 진행 상황 정리 완료,내일 오전 업데이트 사항 반영
SX-107,Monitoring,EDR 탐지 반복 여부 모니터링,이서연,진행 중,Low,2026-05-28,고객사 C,SecureX EDR,40%,"추가 탐지 없음, 추적 필요",내일 오전 이벤트 재확인
SX-108,Infrastructure,방화벽 정책 변경 영향 확인,김도윤,완료,High,2026-05-27,고객사 B,Network,100%,Agent KeepAlive 관련 통신 일부 차단 확인,수정 후 잔여 단말 상태 모니터링
SX-109,Internal,일일 업무보고서 작성,정하린,진행 중,Low,2026-05-27,내부,Reporting,60%,각 담당자 진행상황 취합 중,메신저 대화와 티켓 상태 기반 보고서 초안 작성
SX-110,Follow-up,NAC 인증 실패 고객 미팅 준비,박민준,예정,Medium,2026-05-28,고객사 A,SecureX NAC,10%,내일 오전 고객과 정책 적용 결과 확인 예정,확인 항목 및 예상 질문 정리`;

  const state = {
    summaryRows: [],
    bodyText: '',
    title: '일일 업무보고서',
    generatedAt: ''
  };
  const loadingState = {
    timerId: null,
    dotCount: 0,
    elapsedSeconds: 0
  };

  initialize();

  loadSampleBtn.addEventListener('click', () => {
    reportDate.value = '2026-05-27';
    messengerInput.value = sampleMessenger;
    jiraInput.value = sampleJira;
    clearOutputs();
    setStatus('샘플 데이터가 입력되었습니다. 로컬 또는 AI 보고서를 생성해 보세요.', 'success');
  });

  localSampleBtn.addEventListener('click', () => {
    if (!messengerInput.value.trim() || !jiraInput.value.trim()) {
      reportDate.value = '2026-05-27';
      messengerInput.value = sampleMessenger;
      jiraInput.value = sampleJira;
    }
    generateLocalReport();
  });

  aiReportBtn.addEventListener('click', generateAiReport);

  saveApiKeyBtn.addEventListener('click', () => {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) {
      setStatus('저장할 API Key를 입력해 주세요.', 'error');
      return;
    }

    localStorage.setItem(storageKey, apiKey);
    apiKeyInput.value = '';
    refreshApiKeyStatus();
    setStatus('API Key가 저장되었습니다.', 'success');
  });

  deleteApiKeyBtn.addEventListener('click', () => {
    localStorage.removeItem(storageKey);
    apiKeyInput.value = '';
    refreshApiKeyStatus();
    setStatus('API Key가 삭제되었습니다.', 'success');
  });

  copyBtn.addEventListener('click', async () => {
    const text = buildCombinedText();

    if (!text.trim()) {
      setStatus('복사할 보고서가 없습니다. 먼저 보고서를 생성해 주세요.', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus('보고서가 클립보드에 복사되었습니다.', 'success');
    } catch {
      const tempArea = document.createElement('textarea');
      tempArea.value = text;
      document.body.appendChild(tempArea);
      tempArea.select();
      document.execCommand('copy');
      tempArea.remove();
      setStatus('보고서가 클립보드에 복사되었습니다.', 'success');
    }
  });

  downloadBtn.addEventListener('click', () => {
    const text = buildCombinedText();
    if (!text.trim()) {
      setStatus('다운로드할 보고서가 없습니다. 먼저 보고서를 생성해 주세요.', 'error');
      return;
    }

    const fileName = `securex_daily_report_${getFileDate()}.txt`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus('TXT 파일 다운로드를 준비했습니다.', 'success');
  });

  resetBtn.addEventListener('click', () => {
    reportDate.value = getTodayValue();
    apiKeyInput.value = '';
    messengerInput.value = '';
    jiraInput.value = '';
    clearOutputs();
    refreshApiKeyStatus();
    resetTokenUsage();
    setStatus('입력값과 보고서 출력 내용을 초기화했습니다.', 'info');
  });

  function initialize() {
    reportDate.value = getTodayValue();
    refreshApiKeyStatus();
    resetTokenUsage();
    clearOutputs();
    setStatus('샘플 데이터를 불러오거나 직접 입력할 수 있습니다.', 'info');
  }

  function clearOutputs() {
    stopLoadingStatus();
    state.summaryRows = [];
    state.bodyText = '';
    state.title = '일일 업무보고서';
    state.generatedAt = '';
    reportTitle.textContent = state.title;
    reportGeneratedAt.textContent = '보고서 생성 시각: 아직 생성 전';
    reportModeLabel.textContent = '보고서 생성 방식: 로컬 샘플 생성';
    reportModeNote.textContent = 'API Key 없이 실행 가능한 로컬 모드와, API Key가 필요한 AI 모드를 모두 지원합니다.';
    reportBody.value = '';
    renderSummaryTable([]);
  }

  function refreshApiKeyStatus() {
    const storedKey = localStorage.getItem(storageKey);
    apiStatus.textContent = storedKey ? 'API Key 설정됨' : 'API Key 미설정';
  }

  function resetTokenUsage() {
    tokenUsageValue.textContent = '미확인';
    tokenRemainingValue.textContent = '미확인';
  }

  function setStatus(message, stateName = 'info') {
    statusMessage.textContent = message;
    statusMessage.dataset.state = stateName;
  }

  function startLoadingStatus() {
    stopLoadingStatus();
    loadingState.dotCount = 1;
    loadingState.elapsedSeconds = 1;
    setStatus(`AI 보고서를 생성 중입니다${'.'.repeat(loadingState.dotCount)} (${loadingState.elapsedSeconds}초)`, 'info');
    loadingState.timerId = window.setInterval(() => {
      loadingState.dotCount = loadingState.dotCount >= 3 ? 1 : loadingState.dotCount + 1;
      loadingState.elapsedSeconds += 1;
      setStatus(`AI 보고서를 생성 중입니다${'.'.repeat(loadingState.dotCount)} (${loadingState.elapsedSeconds}초)`, 'info');
    }, 1000);
  }

  function stopLoadingStatus() {
    if (loadingState.timerId !== null) {
      window.clearInterval(loadingState.timerId);
      loadingState.timerId = null;
    }
    loadingState.dotCount = 0;
    loadingState.elapsedSeconds = 0;
  }

  function generateLocalReport() {
    const inputs = collectInputs();
    if (!inputs.messengerText || !inputs.jiraText) {
      setStatus('메신저 대화 내용과 JIRA 업무 데이터를 모두 입력해 주세요.', 'error');
      return;
    }

    const report = buildStructuredReport(inputs);
    applyReport(report, '로컬 샘플 생성', 'API Key 없이 실행 가능한 로컬 모드로 보고서를 생성했습니다.');
    resetTokenUsage();
    setStatus('로컬 샘플 보고서를 생성했습니다. API Key 없이 실행 가능합니다.', 'success');
  }

  async function generateAiReport() {
    const apiKey = localStorage.getItem(storageKey);
    if (!apiKey) {
      setStatus('API Key가 설정되지 않았습니다. 먼저 API Key를 입력해 주세요.', 'error');
      return;
    }

    const inputs = collectInputs();
    if (!inputs.messengerText || !inputs.jiraText) {
      setStatus('메신저 대화 내용과 JIRA 업무 데이터를 모두 입력해 주세요.', 'error');
      return;
    }

    startLoadingStatus();
    reportModeLabel.textContent = '보고서 생성 방식: AI 보고서 생성';
    reportModeNote.textContent = 'OpenAI API를 사용해 보고서를 생성 중입니다.';

    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: MODEL_NAME,
          instructions:
            '너는 기술지원팀의 일일 업무보고서를 작성하는 한국어 비서다. 아래 입력을 바탕으로 팀장에게 공유할 수 있는 실무적인 보고서를 작성해라. 입력에 없는 사실은 추측하지 말고 "추가 확인 필요"라고 적어라. 고객명, 계정, IP, 내부 URL, API Key 같은 민감정보는 그대로 노출하지 말고 "마스킹 필요"라고 표시해라. 반드시 JSON만 출력해라.',
          input: buildAiPrompt(inputs)
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`OpenAI API 요청 실패: ${response.status} ${errorText}`);
      }

      const data = await response.json();
      const aiText = extractResponseText(data).trim();
      const payload = parseAiPayload(aiText);

      if (!payload) {
        throw new Error('AI 응답을 구조화된 데이터로 해석하지 못했습니다.');
      }

      const report = normalizeReportPayload(payload, inputs);
      applyReport(report, 'AI 보고서 생성', 'OpenAI API를 사용해 보고서를 생성했습니다.');
      updateTokenUsage(data.usage);
      stopLoadingStatus();
      setStatus('AI 보고서가 생성되었습니다.', 'success');
    } catch {
      stopLoadingStatus();
      resetTokenUsage();
      setStatus('AI 보고서 생성에 실패했습니다. API Key와 네트워크 상태를 확인해 주세요.', 'error');
    }
  }

  function collectInputs() {
    return {
      dateValue: reportDate.value.trim(),
      dateText: formatDate(reportDate.value.trim()),
      messengerText: messengerInput.value.trim(),
      jiraText: jiraInput.value.trim()
    };
  }

  function buildAiPrompt(inputs) {
    return [
      `작성일: ${inputs.dateText}`,
      '',
      '아래 메신저 대화와 JIRA 데이터를 읽고, 다음 JSON 구조만 출력해 주세요.',
      '{',
      '  "title": "보고서 제목",',
      '  "summary_rows": [',
      '    {',
      '      "category": "완료 업무|진행 중 업무|지연/이슈 업무|내일 예정 업무|지원 필요 업무",',
      '      "content": "주요 내용",',
      '      "owner": "담당자",',
      '      "status": "완료|진행 중|대기|모니터링|예정|추가 확인 필요",',
      '      "priority": "High|Medium|Low|추가 확인 필요",',
      '      "next_action": "다음 조치"',
      '    }',
      '  ],',
      '  "body_sections": {',
      '    "일일 업무 요약": ["문장 1", "문장 2"],',
      '    "주요 완료 업무": ["문장"],',
      '    "진행 중 업무": ["문장"],',
      '    "지연/이슈 사항": ["문장"],',
      '    "내일 예정 업무": ["문장"],',
      '    "지원 필요 사항": ["문장"],',
      '    "내부 공유 메모": ["문장"]',
      '  }',
      '}',
      '',
      '작성 기준:',
      '- 팀장에게 공유할 수 있는 업무보고서 톤으로 작성하세요.',
      '- 입력 데이터에 없는 내용은 추측하지 말고 "추가 확인 필요"라고 표기하세요.',
      '- 고객명, 계정, IP, 내부 URL, API Key 같은 민감정보는 "마스킹 필요"라고 표기하세요.',
      '- 요약표에는 완료 업무, 진행 중 업무, 지연/이슈 업무, 내일 예정 업무, 지원 필요 업무를 모두 포함하세요.',
      '- 본문은 아래 형식을 유지하세요.',
      '[일일 업무 요약]',
      '[주요 완료 업무]',
      '[진행 중 업무]',
      '[지연/이슈 사항]',
      '[내일 예정 업무]',
      '[지원 필요 사항]',
      '[내부 공유 메모]',
      '',
      '메신저 대화 내용:',
      inputs.messengerText,
      '',
      'JIRA 업무 데이터:',
      inputs.jiraText
    ].join('\n');
  }

  function parseAiPayload(text) {
    const block = extractJsonBlock(text);
    if (!block) {
      return null;
    }

    try {
      return JSON.parse(block);
    } catch {
      return null;
    }
  }

  function extractJsonBlock(text) {
    const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
    if (fencedMatch) {
      return fencedMatch[1].trim();
    }

    const trimmed = text.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return trimmed;
    }

    return null;
  }

  function normalizeReportPayload(payload, inputs) {
    const summaryRows = Array.isArray(payload.summary_rows) && payload.summary_rows.length > 0
      ? payload.summary_rows.map(normalizeSummaryRow)
      : buildStructuredReport(inputs).summaryRows;

    const bodyText = buildBodyFromSections(payload.body_sections || {}, inputs);
    const title = sanitizeText(payload.title || buildTitle(inputs));

    return {
      title,
      summaryRows,
      bodyText
    };
  }

  function normalizeSummaryRow(row) {
    const safeRow = row || {};
    return {
      category: normalizeText(safeRow.category, '추가 확인 필요'),
      content: normalizeText(safeRow.content, '추가 확인 필요'),
      owner: normalizeText(safeRow.owner, '추가 확인 필요'),
      status: normalizeStatus(safeRow.status),
      priority: normalizePriority(safeRow.priority),
      next_action: normalizeText(safeRow.next_action, '추가 확인 필요')
    };
  }

  function buildStructuredReport(inputs) {
    const chatLines = parseChatLines(inputs.messengerText);
    const jiraRows = parseCsv(inputs.jiraText);
    const summaryRows = buildSummaryRows(chatLines, jiraRows);
    const sections = buildBodySections(chatLines, jiraRows, inputs);

    return {
      title: buildTitle(inputs),
      summaryRows,
      bodyText: renderBodyText(sections),
      sections
    };
  }

  function buildTitle(inputs) {
    return inputs.dateValue ? `일일 업무보고서 (${inputs.dateValue})` : '일일 업무보고서';
  }

  function buildSummaryRows(chatLines, jiraRows) {
    const rows = [
      pickCompletedRow(jiraRows),
      pickActiveRow(jiraRows),
      pickIssueRow(jiraRows),
      pickTomorrowRow(jiraRows),
      pickSupportRow(jiraRows, chatLines)
    ];

    return rows.filter(Boolean);
  }

  function pickCompletedRow(jiraRows) {
    const row = jiraRows.find((item) => normalizeStatus(item.status) === '완료') || jiraRows[0];
    return row ? buildSummaryRow('완료 업무', row, '완료') : null;
  }

  function pickActiveRow(jiraRows) {
    const row = jiraRows.find((item) => normalizeStatus(item.status) === '진행 중' || normalizeStatus(item.status) === '모니터링') || jiraRows[0];
    return row ? buildSummaryRow('진행 중 업무', row, '진행 중') : null;
  }

  function pickIssueRow(jiraRows) {
    const row = jiraRows.find((item) => {
      const status = normalizeStatus(item.status);
      const title = `${item.title} ${item.issue_summary}`.toLowerCase();
      return status === '대기' || /오류|지연|경고|offline|실패|오탐/i.test(title);
    }) || jiraRows[0];
    return row ? buildSummaryRow('지연/이슈 업무', row, '대기') : null;
  }

  function pickTomorrowRow(jiraRows) {
    const row = jiraRows.find((item) => normalizeStatus(item.status) === '예정' || /내일|재확인|확인/i.test(`${item.next_action} ${item.issue_summary}`)) || jiraRows[0];
    return row ? buildSummaryRow('내일 예정 업무', row, '예정') : null;
  }

  function pickSupportRow(jiraRows, chatLines) {
    const row = jiraRows.find((item) => normalizePriority(item.priority) === 'High') || jiraRows[0];
    if (!row) {
      return {
        category: '지원 필요 업무',
        content: '추가 확인 필요',
        owner: '추가 확인 필요',
        status: '추가 확인 필요',
        priority: '추가 확인 필요',
        next_action: '추가 확인 필요'
      };
    }

    const supportText = chatLines.length > 0
      ? `${chatLines[0].message} 관련 회신과 조치 확인 필요`
      : '고객 회신과 추가 확인 필요';

    return {
      category: '지원 필요 업무',
      content: supportText,
      owner: sanitizeText(row.owner, '추가 확인 필요'),
      status: normalizeStatus(row.status, '추가 확인 필요'),
      priority: normalizePriority(row.priority),
      next_action: sanitizeText(row.next_action, '추가 확인 필요')
    };
  }

  function buildSummaryRow(category, row, fallbackStatus) {
    return {
      category,
      content: buildRowContent(row),
      owner: sanitizeText(row.owner, '추가 확인 필요'),
      status: normalizeStatus(row.status, fallbackStatus),
      priority: normalizePriority(row.priority),
      next_action: sanitizeText(row.next_action, '추가 확인 필요')
    };
  }

  function buildRowContent(row) {
    const title = sanitizeText(row.title, '추가 확인 필요');
    const summary = sanitizeText(row.issue_summary, '추가 확인 필요');
    return `${title} - ${summary}`;
  }

  function buildBodySections(chatLines, jiraRows, inputs) {
    const completed = jiraRows.filter((row) => normalizeStatus(row.status) === '완료');
    const active = jiraRows.filter((row) => normalizeStatus(row.status) === '진행 중' || normalizeStatus(row.status) === '모니터링');
    const issue = jiraRows.filter((row) => {
      const status = normalizeStatus(row.status);
      const title = `${row.title} ${row.issue_summary}`.toLowerCase();
      return status === '대기' || /오류|지연|경고|offline|실패|오탐/i.test(title);
    });
    const tomorrow = jiraRows.filter((row) => normalizeStatus(row.status) === '예정' || /내일|재확인|확인/i.test(`${row.next_action} ${row.issue_summary}`));
    const highPriority = jiraRows.filter((row) => normalizePriority(row.priority) === 'High');

    return {
      summary: [
        `- ${inputs.dateText || '작성일 미입력'} 기준으로 메신저와 JIRA 현황을 종합했습니다.`,
        `- 완료 업무 ${completed.length}건, 진행 중 업무 ${active.length}건, 이슈성 업무 ${issue.length}건, 내일 예정 업무 ${tomorrow.length}건이 확인됩니다.`,
        highPriority.length > 0
          ? `- 우선순위가 High인 업무 ${highPriority.length}건은 마스킹 필요 항목을 포함해 추가 확인이 필요합니다.`
          : '- 우선순위가 High인 업무는 추가 확인 필요합니다.'
      ],
      completed: completed.slice(0, 4).map((row) => `- ${sanitizeText(row.ticket_id)} / ${sanitizeText(row.title)} / ${sanitizeText(row.owner)} / ${sanitizeText(row.progress)}`),
      active: active.slice(0, 5).map((row) => `- ${sanitizeText(row.ticket_id)} / ${sanitizeText(row.title)} / ${sanitizeText(row.owner)} / ${normalizeStatus(row.status)} / ${sanitizeText(row.progress)}`),
      issue: issue.slice(0, 5).map((row) => `- ${sanitizeText(row.ticket_id)} / ${sanitizeText(row.title)} / ${normalizeStatus(row.status)} / ${sanitizeText(row.issue_summary)}`),
      tomorrow: tomorrow.slice(0, 5).map((row) => `- ${sanitizeText(row.ticket_id)} / ${sanitizeText(row.title)} / ${sanitizeText(row.next_action)}`),
      support: buildSupportLines(jiraRows, chatLines),
      memo: buildMemoLines(jiraRows, chatLines)
    };
  }

  function buildSupportLines(jiraRows, chatLines) {
    const highPriority = jiraRows.filter((row) => normalizePriority(row.priority) === 'High').slice(0, 3);
    const keywords = collectKeywords(chatLines, jiraRows);
    const lines = [
      `- 고객 회신이 필요한 항목: ${keywords.join(', ')} 관련 확인 결과 공유`,
      '- 정책 조건, Agent 상태, 인증서 만료일 확인에 대한 추가 검토가 필요합니다.'
    ];

    highPriority.forEach((row) => {
      lines.push(`- ${sanitizeText(row.ticket_id)} / ${sanitizeText(row.title)} 우선 확인 필요`);
    });

    return lines.slice(0, 5);
  }

  function buildMemoLines(jiraRows, chatLines) {
    const owners = Array.from(new Set(jiraRows.map((row) => sanitizeText(row.owner)).filter(Boolean))).slice(0, 4);
    const timeRange = chatLines.length > 0 ? `${chatLines[0].time} ~ ${chatLines[chatLines.length - 1].time}` : '기록 없음';

    return [
      `- 메신저 기록 시간 범위: ${timeRange}`,
      `- JIRA 담당자: ${owners.join(', ') || '추가 확인 필요'}`,
      '- 최종 제출 전에는 고객명, 계정, IP, 내부 URL, API Key 등 민감정보가 마스킹되었는지 재확인해야 합니다.',
      '- 입력 데이터에 없는 내용은 추가 확인 필요로 표기했습니다.'
    ];
  }

  function renderBodyText(sections) {
    return [
      '[일일 업무 요약]',
      ...(sections.summary || []),
      '',
      '[주요 완료 업무]',
      ...(sections.completed || ['- 완료 업무 없음']),
      '',
      '[진행 중 업무]',
      ...(sections.active || ['- 진행 중 업무 없음']),
      '',
      '[지연/이슈 사항]',
      ...(sections.issue || ['- 지연/이슈 사항 없음']),
      '',
      '[내일 예정 업무]',
      ...(sections.tomorrow || ['- 내일 예정 업무 없음']),
      '',
      '[지원 필요 사항]',
      ...(sections.support || ['- 지원 필요 사항 없음']),
      '',
      '[내부 공유 메모]',
      ...(sections.memo || ['- 내부 공유 메모 없음'])
    ].join('\n');
  }

  function applyReport(report, modeLabel, modeNote) {
    state.summaryRows = report.summaryRows;
    state.bodyText = report.bodyText;
    state.title = report.title;
    state.generatedAt = getGeneratedAtLabel();

    reportTitle.textContent = report.title;
    reportGeneratedAt.textContent = `보고서 생성 시각: ${state.generatedAt}`;
    reportModeLabel.textContent = `보고서 생성 방식: ${modeLabel}`;
    reportModeNote.textContent = modeNote;
    renderSummaryTable(report.summaryRows);
    reportBody.value = report.bodyText;
  }

  function renderSummaryTable(rows) {
    if (!rows || rows.length === 0) {
      summaryTableBody.innerHTML = '<tr><td colspan="6" class="empty-state">보고서를 생성하면 업무 현황 요약표가 여기에 표시됩니다.</td></tr>';
      return;
    }

    summaryTableBody.innerHTML = rows.map((row) => {
      const isHigh = row.priority === 'High';
      return `
        <tr class="${isHigh ? 'priority-high' : ''}">
          <td>${escapeHtml(row.category)}</td>
          <td>${escapeHtml(row.content)}</td>
          <td>${escapeHtml(row.owner)}</td>
          <td>${escapeHtml(row.status)}</td>
          <td>${escapeHtml(row.priority)}</td>
          <td>${escapeHtml(row.next_action)}</td>
        </tr>
      `;
    }).join('');
  }

  function buildCombinedText() {
    if (state.summaryRows.length === 0 && !reportBody.value.trim()) {
      return '';
    }

    return [
      reportTitle.textContent.trim(),
      reportGeneratedAt.textContent.trim(),
      '',
      '업무 현황 요약표',
      buildTableText(state.summaryRows),
      '',
      '일일 업무보고서 본문',
      reportBody.value.trim()
    ].join('\n');
  }

  function buildTableText(rows) {
    const headers = ['구분', '주요 내용', '담당자', '상태', '우선순위', '다음 조치'];
    const allRows = [headers, ...rows.map((row) => [
      row.category,
      row.content,
      row.owner,
      row.status,
      row.priority,
      row.next_action
    ])];

    const widths = headers.map((_, index) => {
      return Math.max(...allRows.map((row) => stripSpaces(row[index]).length));
    });

    const headerLine = `| ${headers.map((text, index) => padText(text, widths[index])).join(' | ')} |`;
    const divider = `| ${widths.map((width) => '-'.repeat(width)).join(' | ')} |`;
    const rowLines = rows.map((row) => {
      const values = [row.category, row.content, row.owner, row.status, row.priority, row.next_action];
      return `| ${values.map((value, index) => padText(value, widths[index])).join(' | ')} |`;
    });

    return [headerLine, divider, ...rowLines].join('\n');
  }

  function updateTokenUsage(usage) {
    if (!usage) {
      resetTokenUsage();
      return;
    }

    const inputTokens = toFiniteNumber(usage.input_tokens ?? usage.prompt_tokens);
    const outputTokens = toFiniteNumber(usage.output_tokens ?? usage.completion_tokens);
    const totalTokens = toFiniteNumber(usage.total_tokens ?? (
      inputTokens !== null && outputTokens !== null ? inputTokens + outputTokens : null
    ));

    if (totalTokens === null) {
      resetTokenUsage();
      return;
    }

    const remaining = Math.max(TOKEN_BUDGET - totalTokens, 0);
    const usedRate = TOKEN_BUDGET > 0 ? (totalTokens / TOKEN_BUDGET) * 100 : 0;
    const remainingRate = TOKEN_BUDGET > 0 ? (remaining / TOKEN_BUDGET) * 100 : 0;
    const parts = [];

    if (inputTokens !== null) {
      parts.push(`입력 ${formatNumber(inputTokens)}`);
    }
    if (outputTokens !== null) {
      parts.push(`출력 ${formatNumber(outputTokens)}`);
    }
    parts.push(`총 ${formatNumber(totalTokens)} 토큰 (${formatPercent(usedRate)})`);

    tokenUsageValue.textContent = parts.join(' / ');
    tokenRemainingValue.textContent = `${formatNumber(remaining)} 토큰 (${formatPercent(remainingRate)})`;
  }

  function extractResponseText(data) {
    if (typeof data.output_text === 'string') {
      return data.output_text;
    }

    const outputItems = Array.isArray(data.output) ? data.output : [];
    const parts = [];

    outputItems.forEach((item) => {
      if (item && item.type === 'message' && Array.isArray(item.content)) {
        item.content.forEach((contentItem) => {
          if (contentItem && contentItem.type === 'output_text' && typeof contentItem.text === 'string') {
            parts.push(contentItem.text);
          }
        });
      }
    });

    return parts.join('\n');
  }

  function parseAiPayload(text) {
    const block = extractJsonBlock(text);
    if (!block) {
      return null;
    }

    try {
      return JSON.parse(block);
    } catch {
      return null;
    }
  }

  function extractJsonBlock(text) {
    const fencedMatch = text.match(/```json\s*([\s\S]*?)```/i);
    if (fencedMatch) {
      return fencedMatch[1].trim();
    }

    const trimmed = text.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      return trimmed;
    }

    return null;
  }

  function parseChatLines(text) {
    return text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^\d{2}:\d{2}/.test(line))
      .map((line) => ({
        time: line.slice(0, 5),
        message: line.replace(/^\d{2}:\d{2}\s*/, '').replace(/^[^-\u2013\u2014]*[-–—]\s*/, '').trim()
      }));
  }

  function parseCsv(text) {
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
    if (lines.length === 0) {
      return [];
    }

    const headers = parseCsvLine(lines[0]);
    const rows = [];

    for (let index = 1; index < lines.length; index += 1) {
      const values = parseCsvLine(lines[index]);
      if (values.length === 0) {
        continue;
      }

      const row = {};
      headers.forEach((header, headerIndex) => {
        row[header] = values[headerIndex] ?? '';
      });
      rows.push(row);
    }

    return rows;
  }

  function parseCsvLine(line) {
    const values = [];
    let current = '';
    let inQuotes = false;

    for (let index = 0; index < line.length; index += 1) {
      const char = line[index];

      if (char === '"') {
        const next = line[index + 1];
        if (inQuotes && next === '"') {
          current += '"';
          index += 1;
        } else {
          inQuotes = !inQuotes;
        }
        continue;
      }

      if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
        continue;
      }

      current += char;
    }

    values.push(current.trim());
    return values;
  }

  function normalizeText(value, fallback = '추가 확인 필요') {
    const text = sanitizeText(value, fallback);
    return text || fallback;
  }

  function sanitizeText(value, fallback = '추가 확인 필요') {
    if (value === null || value === undefined) {
      return fallback;
    }

    const text = String(value).trim();
    if (!text) {
      return fallback;
    }

    return maskSensitiveInfo(text);
  }

  function maskSensitiveInfo(text) {
    return String(text)
      .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, '마스킹 필요')
      .replace(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g, '마스킹 필요')
      .replace(/https?:\/\/[^\s]+/gi, '마스킹 필요')
      .replace(/api[_-]?key[:=]?\s*[^\s,]+/gi, '마스킹 필요');
  }

  function normalizeStatus(value, fallback = '추가 확인 필요') {
    const text = String(value ?? '').trim().toLowerCase();
    if (!text) {
      return fallback;
    }

    if (text.includes('완료')) return '완료';
    if (text.includes('진행')) return '진행 중';
    if (text.includes('모니터')) return '모니터링';
    if (text.includes('예정')) return '예정';
    if (text.includes('대기')) return '대기';
    return fallback;
  }

  function normalizePriority(value) {
    const text = String(value ?? '').trim().toLowerCase();
    if (!text) {
      return '추가 확인 필요';
    }

    if (text === 'high') return 'High';
    if (text === 'medium') return 'Medium';
    if (text === 'low') return 'Low';
    return '추가 확인 필요';
  }

  function collectKeywords(chatLines, jiraRows) {
    const text = [
      ...chatLines.map((line) => line.message),
      ...jiraRows.flatMap((row) => [row.title, row.issue_summary, row.next_action])
    ].join(' ');

    const candidates = ['NAC', 'Agent', 'EDR', 'SSL', '정책', '방화벽', '인증', '고객사 A', '고객사 B'];
    const keywords = candidates.filter((candidate) => text.includes(candidate)).slice(0, 4);
    return keywords.length > 0 ? keywords : ['고객 대응'];
  }

  function buildCombinedText() {
    if (state.summaryRows.length === 0 && !reportBody.value.trim()) {
      return '';
    }

    return [
      reportTitle.textContent.trim(),
      reportGeneratedAt.textContent.trim(),
      '',
      '업무 현황 요약표',
      buildTableText(state.summaryRows),
      '',
      '일일 업무보고서 본문',
      reportBody.value.trim()
    ].join('\n');
  }

  function getGeneratedAtLabel() {
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(new Date());
  }

  function getTodayValue() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function getFileDate() {
    return reportDate.value.trim() || getTodayValue();
  }

  function formatDate(dateValue) {
    if (!dateValue) {
      return '작성일 미입력';
    }

    const [year, month, day] = dateValue.split('-');
    if (!year || !month || !day) {
      return dateValue;
    }

    return `${year}년 ${Number(month)}월 ${Number(day)}일`;
  }

  function formatNumber(value) {
    return new Intl.NumberFormat('ko-KR').format(value);
  }

  function formatPercent(value) {
    return `${Math.max(0, Math.min(value, 100)).toFixed(1)}%`;
  }

  function toFiniteNumber(value) {
    if (value === null || value === undefined) {
      return null;
    }

    const num = Number(value);
    return Number.isFinite(num) ? num : null;
  }

  function padText(value, width) {
    const text = stripSpaces(value);
    const padding = Math.max(width - text.length, 0);
    return `${text}${' '.repeat(padding)}`;
  }

  function stripSpaces(value) {
    return String(value ?? '').replace(/\s+/g, ' ').trim();
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildBodyFromSections(sections, inputs) {
    const normalized = {
      summary: Array.isArray(sections['일일 업무 요약']) ? sections['일일 업무 요약'] : [],
      completed: Array.isArray(sections['주요 완료 업무']) ? sections['주요 완료 업무'] : [],
      active: Array.isArray(sections['진행 중 업무']) ? sections['진행 중 업무'] : [],
      issue: Array.isArray(sections['지연/이슈 사항']) ? sections['지연/이슈 사항'] : [],
      tomorrow: Array.isArray(sections['내일 예정 업무']) ? sections['내일 예정 업무'] : [],
      support: Array.isArray(sections['지원 필요 사항']) ? sections['지원 필요 사항'] : [],
      memo: Array.isArray(sections['내부 공유 메모']) ? sections['내부 공유 메모'] : []
    };

    if (normalized.summary.length === 0) {
      return buildStructuredReport(inputs).bodyText;
    }

    return renderBodyText(normalized);
  }
});
