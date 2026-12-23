import { useEffect, useRef, useState } from 'react';
import { ITEMS, RATS, type RatSubject } from './data';
import { LabChamber } from './LabChamber';

export default function App() {
  const [rat1Code, setRat1Code] = useState('');
  const [rat2Code, setRat2Code] = useState('');
  const [showExtraSlot, setShowExtraSlot] = useState(false);
  const [itemCode, setItemCode] = useState('');
  const [error, setError] = useState('');
  const [phase, setPhase] = useState<'idle' | 'sending' | 'arrived' | 'returning'>('idle');
  const [swapped, setSwapped] = useState(false);

  const timerRef = useRef<number[]>([]);

  const clearTimers = () => {
    timerRef.current.forEach((id) => window.clearTimeout(id));
    timerRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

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

    const t1 = window.setTimeout(() => {
      setPhase('arrived');
    }, 800);

    const t2 = window.setTimeout(() => {
      setPhase('returning');
    }, 7800);

    const t3 = window.setTimeout(() => {
      setPhase('idle');
      setSwapped(false);
    }, 8600);

    timerRef.current = [t1, t2, t3];
  };

  const handleManualReturn = () => {
    clearTimers();
    setPhase('returning');
    const t = window.setTimeout(() => {
      setPhase('idle');
      setSwapped(false);
    }, 600);
    timerRef.current = [t];
  };

  const isBusy = phase !== 'idle';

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
            <button className="btn" type="submit" disabled={isBusy || activeRats.length === 0}>
              {phase === 'sending'
                ? '전송 중...'
                : phase === 'returning'
                  ? '복귀 중...'
                  : '미래에서 보내기'}
            </button>
          )}
        </form>
      </section>
    </div>
  );
}
