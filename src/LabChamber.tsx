import type { RatSubject } from './data';

interface MouseProps {
  label: string;
  bodyId: 'A' | 'B' | 'C';
  habitId: 'A' | 'B' | 'C';
  deactivated?: boolean;
  isFuture?: boolean;
}

const HABIT_GIFS: Record<MouseProps['habitId'], string> = {
  A: 'mouse-mouth.webp', // 앞발을 입에 댄다
  B: 'mouse-sniff.webp', // 특이한 습관 없음
  C: 'mouse-white-ear.webp', // 귀를 만진다
};

// 움직이는 이미지는 CSS로 멈출 수 없어서 비활성 개체는 첫 프레임 이미지를 보여준다
const STILL_IMAGE = 'mouse-still.webp';

function LabMouse({ label, bodyId, habitId, deactivated = false, isFuture = false }: MouseProps) {
  const file = deactivated ? STILL_IMAGE : HABIT_GIFS[habitId];

  return (
    <div className={`mouse-unit ${isFuture ? 'future-mouse' : 'present-mouse'} ${deactivated ? 'is-deactivated' : ''}`}>
      <div className="mouse-tag">
        <span className={`dot ${isFuture ? 'dot-future' : deactivated ? 'dot-gray' : 'dot-present'}`} />
        {label}
        {deactivated && <span className="mouse-status">(비활성화)</span>}
      </div>

      <img
        className="mouse-img"
        src={`${import.meta.env.BASE_URL}${file}`}
        alt={`${label} (${bodyId})`}
      />
    </div>
  );
}

interface LabChamberProps {
  rats: RatSubject[];
  phase: 'idle' | 'sending' | 'arrived' | 'returning';
  swapped: boolean;
  itemName: string | null;
}

export function LabChamber({ rats, phase, swapped, itemName }: LabChamberProps) {
  const showFuture = phase === 'arrived';
  const presentDeactivated = phase === 'arrived';

  return (
    <div className={`chamber ${phase === 'sending' || phase === 'returning' ? 'chamber-flash' : ''}`}>
      <div className="chamber-hud">
        <span>OBSERVATION CHAMBER</span>
        <span className="chamber-state">
          {phase === 'idle' && (rats.length > 0 ? '대기 중' : '실험체 없음')}
          {phase === 'sending' && '시간 전송 중...'}
          {phase === 'arrived' && '미래 개체 도착 (중복)'}
          {phase === 'returning' && '자동 복귀 중...'}
        </span>
      </div>

      {rats.length === 0 ? (
        <div className="chamber-empty">
          실험체 카드번호를 입력하면
          <br />
          관찰실에 실험쥐가 배치됩니다.
        </div>
      ) : (
        <div className="chamber-grid">
          {/* 현재 시간선 개체 */}
          <div className="chamber-row">
            {rats.map((rat) => (
              <LabMouse
                key={`present-${rat.id}`}
                label={rat.name}
                bodyId={rat.id}
                habitId={rat.id}
                deactivated={presentDeactivated}
              />
            ))}
          </div>

          {/* 미래에서 도착한 개체 */}
          {showFuture && (
            <div className="chamber-row future-row">
              {rats.map((rat, idx) => {
                const other = rats.length === 2 ? rats[1 - idx] : rat;
                const habitId = swapped ? other.id : rat.id;
                return (
                  <LabMouse
                    key={`future-${rat.id}`}
                    label={`미래 ${rat.name}`}
                    bodyId={rat.id}
                    habitId={habitId}
                    isFuture
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {itemName && (
        <div className="chamber-item-badge">지참: {itemName}</div>
      )}
    </div>
  );
}
