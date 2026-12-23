export interface RatSubject {
  code: string;
  id: 'A' | 'B' | 'C';
  name: string;
  habit: string;
  habitAction: string;
}

export interface ItemCard {
  code: string;
  name: string;
  isMetal: boolean;
}

export const RATS: Record<string, RatSubject> = {
  '0224': {
    code: '0224',
    id: 'A',
    name: '실험체 A',
    habit: '오른손을 입에 자주 댄다.',
    habitAction: '오른손을 입에 대는 동작을 반복한다.',
  },
  '0830': {
    code: '0830',
    id: 'B',
    name: '실험체 B',
    habit: '특이한 습관이 없다.',
    habitAction: '특이한 습관 없이 케이지 안을 평범하게 돌아다닌다.',
  },
  '1031': {
    code: '1031',
    id: 'C',
    name: '실험체 C',
    habit: '귀를 만지는 모습이 보인다.',
    habitAction: '앞발로 귀를 만지는 동작을 반복한다.',
  },
};

export const ITEMS: Record<string, ItemCard> = {
  '1420': { code: '1420', name: '소형 머신 보고서', isMetal: false },
  '3915': { code: '3915', name: '전기충격기 (새 것)', isMetal: true },
  '5842': { code: '5842', name: '전기충격기 (그을림)', isMetal: true },
  '2761': { code: '2761', name: '대형 머신의 설계 문서', isMetal: false },
  '6193': { code: '6193', name: '실험쥐 사육장 열쇠', isMetal: true },
  '4508': { code: '4508', name: '시간 좌표가 적힌 쪽지', isMetal: false },
  '7249': { code: '7249', name: '캐비닛 열쇠', isMetal: true },
  '8034': { code: '8034', name: '박사의 연구원증', isMetal: false },
  '9317': { code: '9317', name: '시간 고정 장치 검증 문서', isMetal: false },
};
