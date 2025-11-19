import { useMemo, useState } from 'react'

type Status = 'pass' | 'warn'

type TestResult = {
  id: string
  tester: string
  scenario: string
  target: string
  status: Status
  timestamp: string
  note: string
}

const MAX_HISTORY = 6

const DEFAULT_HISTORY: TestResult[] = [
  {
    id: 'result-001',
    tester: '배포 봇',
    scenario: '랜딩 페이지 스모크',
    target: 'Preview · main',
    status: 'pass',
    timestamp: '09:10',
    note: 'Hero 섹션 렌더링 확인',
  },
  {
    id: 'result-002',
    tester: '배포 봇',
    scenario: 'API 핑',
    target: 'Preview · api/probe',
    status: 'pass',
    timestamp: '09:06',
    note: '200 OK, 180ms',
  },
  {
    id: 'result-003',
    tester: '배포 봇',
    scenario: 'UI 회귀',
    target: 'Preview · dashboard',
    status: 'warn',
    timestamp: '09:01',
    note: '그래프 영역 살짝 밀림',
  },
]

const SCENARIO_PRESETS = [
  { label: 'Smoke Test', value: '간단 Smoke Test' },
  { label: 'API Health', value: 'API 상태 점검' },
  { label: 'UI Regression', value: '주요 UI 회귀 테스트' },
]

const CHECKPOINTS = [
  { label: 'Vite 빌드', note: 'npm run build', state: 'done' },
  { label: 'API 응답', note: 'GET /health', state: 'done' },
  { label: '스토리지 연결', note: 'Supabase 연결 확인', state: 'pending' },
  { label: '배포 상태', note: 'Vercel Preview', state: 'pending' },
]

const STATUS_COPY: Record<Status, { badge: string; description: string }> = {
  pass: { badge: 'PASS', description: '안정적으로 동작 중' },
  warn: { badge: 'WARN', description: '추가 확인 필요' },
}

const formatNow = () =>
  new Intl.DateTimeFormat('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(new Date())

const randomId = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

export default function App() {
  const [history, setHistory] = useState<TestResult[]>(DEFAULT_HISTORY)
  const [tester, setTester] = useState('주니어 QA')
  const [scenario, setScenario] = useState('간단 Smoke Test')
  const [isRunning, setIsRunning] = useState(false)

  const latest = history[0]

  const stats = useMemo(() => {
    const passCount = history.filter((item) => item.status === 'pass').length
    const warnCount = history.length - passCount
    const passRate = history.length === 0 ? 0 : Math.round((passCount / history.length) * 100)

    return { passCount, warnCount, passRate }
  }, [history])

  const canRun = tester.trim().length > 0 && !isRunning

  const handleRunTest = () => {
    if (!canRun) return

    setIsRunning(true)

    window.setTimeout(() => {
      const success = Math.random() > 0.25
      const newResult: TestResult = {
        id: randomId(),
        tester: tester.trim(),
        scenario: scenario.trim(),
        target: success ? 'Preview · main' : 'Preview · feature/payment',
        status: success ? 'pass' : 'warn',
        timestamp: formatNow(),
        note: success ? '핵심 경로 정상 동작' : 'API 응답이 약간 느립니다',
      }

      setHistory((prev) => [newResult, ...prev].slice(0, MAX_HISTORY))
      setIsRunning(false)
    }, 700)
  }

  return (
    <div className="page">
      <header className="hero">
        <span className="pill">테스트 샌드박스</span>
        <h1>배포 전 빠른 테스트!!</h1>
        <p>간단한 시나리오 입력 후 버튼만 누르면 즉석에서 결과를 확인할 수 있는 미니 대시보드입니다.</p>
      </header>

      <section className="grid">
        <div className="panel run-panel">
          <div className="section-head">
            <h2>테스트 실행</h2>
            <span>테스터와 시나리오를 입력하세요</span>
          </div>

          <label className="field">
            <span>테스터 이름</span>
            <input
              value={tester}
              onChange={(event) => setTester(event.target.value)}
              placeholder="이름을 입력하세요"
            />
          </label>

          <label className="field">
            <span>테스트 메모</span>
            <textarea
              value={scenario}
              onChange={(event) => setScenario(event.target.value)}
              rows={3}
              placeholder="무엇을 검증할지 간단히 작성"
            />
          </label>

          <div className="preset-chips">
            {SCENARIO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={preset.value === scenario ? 'chip active' : 'chip'}
                onClick={() => setScenario(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button className="primary" disabled={!canRun} onClick={handleRunTest}>
            {isRunning ? '실행 중...' : '테스트 실행'}
          </button>
          <p className="hint">버튼을 누르면 가상의 로그가 추가됩니다.</p>
        </div>

        <div className="panel summary-panel">
          <div className="section-head">
            <h2>최근 결과</h2>
            <span>{stats.passRate}% 성공률</span>
          </div>

          {latest && (
            <div className={`status-card ${latest.status}`}>
              <div className="status-badge">{STATUS_COPY[latest.status].badge}</div>
              <time>{latest.timestamp}</time>
              <p className="status-target">{latest.target}</p>
              <strong>{latest.scenario}</strong>
              <p className="status-note">{latest.note}</p>
              <span className="status-footer">by {latest.tester}</span>
            </div>
          )}

          <div className="stats-row">
            <div className="stat">
              <span className="stat-value">{stats.passRate}%</span>
              <span className="stat-label">성공률</span>
            </div>
            <div className="stat">
              <span className="stat-value">{stats.passCount}</span>
              <span className="stat-label">성공</span>
            </div>
            <div className="stat">
              <span className="stat-value warn">{stats.warnCount}</span>
              <span className="stat-label">확인 필요</span>
            </div>
          </div>
        </div>
      </section>

      <section className="panel history-panel">
        <div className="section-head">
          <h2>최근 테스트 로그</h2>
          <span>상위 {history.length}건</span>
        </div>
        <ul className="history-list">
          {history.map((item) => (
            <li key={item.id}>
              <div className={`history-dot ${item.status}`} />
              <div>
                <p className="history-title">{item.scenario}</p>
                <p className="history-meta">
                  {item.timestamp} · {item.target} · {item.tester}
                </p>
                <p className="history-note">{item.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel checklist-panel">
        <div className="section-head">
          <h2>체크리스트</h2>
          <span>배포 전 빠른 확인</span>
        </div>
        <div className="checklist">
          {CHECKPOINTS.map((item) => (
            <div key={item.label} className="check-row">
              <span className={`check-dot ${item.state}`} />
              <div>
                <p className="check-label">{item.label}</p>
                <p className="check-note">{item.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

