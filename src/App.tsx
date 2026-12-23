import { useEffect, useRef, useState } from 'react';
import { ITEMS, RATS, type RatSubject } from './data';
import { LabChamber } from './LabChamber';

const RETURN_AT_MS = 7800; // 자동 복귀를 시작하는 시점
const RETURN_MS = 800; // 자동 복귀에 걸리는 시간
const MANUAL_RETURN_MS = 600;
const COOLDOWN_MS = 60_000;
const COOLDOWN_KEY = 'cooldownUntil';

export default function App() {
  const [rat1Code, setRat1Code] = useState('');
  const [rat2Code, setRat2Code] = useState('');
  const [showExtraSlot, setShowExtraSlot] = useState(false);
  const [itemCode, setItemCode] = useState('');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'arrived' | 'returning'>('idle');
  const [swapped, setSwapped] = useState(false);
  // 새로고침해도 쿨타임이 유지되도록 끝나는 시각을 저장해 둔다
  const [cooldownUntil, setCooldownUntil] = useState(
    () => Number(localStorage.getItem(COOLDOWN_KEY)) || 0,
  );
  const [now, setNow] = useState(() => Date.now());

  const timerRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
      if (Date.now() >= cooldownUntil) window.clearInterval(id);
    }, 250);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  // 복귀가 끝나는 시점부터 쿨타임을 센다
  const startCooldown = (returnsInMs: number) => {
    const until = Date.now() + returnsInMs + COOLDOWN_MS;
    localStorage.setItem(COOLDOWN_KEY, String(until));
    setCooldownUntil(until);
    setNow(Date.now());
  };

  // 입력된 유효한 실험체 목록 (실시간으로 관찰실에 배치됨)
  const activeRats: RatSubject[] = [];
  const r1 = RATS[rat1Code.trim()];
  const r2 = RATS[rat2Code.trim()];
  if (r1) activeRats.push(r1);
  if (r2 && (!r1 || r2.code !== r1.code)) activeRats.push(r2);

  const activeItem = ITEMS[itemCode.trim()] ?? null;

  const handleSendFromFuture = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (Date.now() < cooldownUntil) return;

    const c1 = rat1Code.trim();
    const c2 = rat2Code.trim();
    const ci = itemCode.trim();

    if (!c1 || !RATS[c1]) {
      setError('유효한 실험체 1의 카드번호를 입력해 주세요.');
      return;
    }
    if (c2) {
      if (c2 === c1) {
        setError('같은 실험체를 중복 투입할 수 없습니다.');
        return;
      }
      if (!RATS[c2]) {
        setError(`실험체 2 번호(${c2})가 등록되어 있지 않습니다.`);
        return;
      }
    }
    if (ci && !ITEMS[ci]) {
      setError(`추가 입력 번호(${ci})가 등록되어 있지 않습니다.`);
      return;
    }

    clearTimers();
    const willSwap = Boolean(c2 && RATS[c2] && activeItem?.isMetal);
    setSwapped(willSwap);
    setPhase('sending');
    startCooldown(RETURN_AT_MS + RETURN_MS);

    const t1 = window.setTimeout(() => {
      setPhase('arrived');
    }, 800);

    const t2 = window.setTimeout(() => {
      setPhase('returning');
    }, RETURN_AT_MS);

    const t3 = window.setTimeout(() => {
      setPhase('idle');
      setSwapped(false);
    }, RETURN_AT_MS + RETURN_MS);

    timerRef.current = [t1, t2, t3];
  };

  const handleManualReturn = () => {
    clearTimers();
    setPhase('returning');
    startCooldown(MANUAL_RETURN_MS);
    const t = window.setTimeout(() => {
      setPhase('idle');
      setSwapped(false);
    }, MANUAL_RETURN_MS);
    timerRef.current = [t];
  };

  const isBusy = phase !== 'idle';
  const cooldownSeconds = Math.max(0, Math.ceil((cooldownUntil - now) / 1000));
  const isCoolingDown = !isBusy && cooldownSeconds > 0;

  return (
    <div className="container">
      <header className="header">
        <span className="badge">SMALL TIME MACHINE CONSOLE</span>
        <h1>소형 타임머신 실험 장치</h1>
        <div className="status-bar">
          <span className="status-pill">
            시간선 고정장치: <strong>정상</strong>
          </span>
          <span className="status-pill">
            최대 이동 개체: <strong>2</strong>
          </span>
        </div>
      </header>

      <section className="card chamber-card">
        <LabChamber
          rats={activeRats}
          phase={phase}
          swapped={swapped}
          itemName={activeItem?.name ?? null}
        />
      </section>

      <section className="card">
        <h2>실험 입력</h2>
        <form onSubmit={handleSendFromFuture}>
          <div className="field-group">
            <div className="field">
              <label htmlFor="rat1">실험체 1</label>
              <input
                id="rat1"
                inputMode="numeric"
                maxLength={4}
                placeholder="4자리 번호"
                value={rat1Code}
                disabled={isBusy}
                onChange={(e) => setRat1Code(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="rat2">실험체 2 (선택)</label>
              <input
                id="rat2"
                inputMode="numeric"
                maxLength={4}
                placeholder="4자리 번호"
                value={rat2Code}
                disabled={isBusy}
                onChange={(e) => setRat2Code(e.target.value)}
              />
            </div>
          </div>

          <div className="extra-slot-row">
            {!showExtraSlot ? (
              <button
                type="button"
                className="plus-btn"
                disabled={isBusy}
                onClick={() => setShowExtraSlot(true)}
                aria-label="추가 슬롯 열기"
                title="추가 입력"
              >
                +
              </button>
            ) : (
              <div className="field extra-field">
                <div className="extra-label-row">
                  <label htmlFor="item">추가 입력</label>
                  <button
                    type="button"
                    className="close-extra-btn"
                    disabled={isBusy}
                    onClick={() => {
                      setShowExtraSlot(false);
                      setItemCode('');
                    }}
                  >
                    닫기
                  </button>
                </div>
                <input
                  id="item"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="4자리 번호"
                  value={itemCode}
                  disabled={isBusy}
                  onChange={(e) => setItemCode(e.target.value)}
                />
              </div>
            )}
          </div>

          {error && <p className="error">{error}</p>}

          {phase === 'arrived' ? (
            <button className="btn btn-secondary" type="button" onClick={handleManualReturn}>
              지금 복귀시키기
            </button>
          ) : (
            <button
              className="btn"
              type="submit"
              disabled={isBusy || isCoolingDown || activeRats.length === 0}
            >
              {phase === 'sending'
                ? '전송 중...'
                : phase === 'returning'
                  ? '복귀 중...'
                  : isCoolingDown
                    ? `재가동 대기 ${cooldownSeconds}초`
                    : '미래에서 보내기'}
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
