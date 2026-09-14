/**
 * jsdom은 canvas 2D context를 구현하지 않는다.
 * core(@daracl/grid)가 컬럼 텍스트 너비 계산에 canvas를 사용하므로
 * 테스트 환경에서만 최소한의 stub을 제공한다.
 */
const canvasContextStub = {
  font: '',
  textAlign: 'left',
  textBaseline: 'alphabetic',
  measureText: (text: string) => ({ width: text.length * 8 }),
  fillText: () => undefined,
  fillRect: () => undefined,
  clearRect: () => undefined,
  save: () => undefined,
  restore: () => undefined,
  scale: () => undefined,
  translate: () => undefined,
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(HTMLCanvasElement.prototype as any).getContext = () => canvasContextStub;
