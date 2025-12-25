
export type ExpressionType = '喜' | '怒' | '哀' | '楽' | '驚き' | '困惑' | '眠' | '無表情' | 'カスタム';

export interface DecalState {
  sourceImage: string | null;
  expression: ExpressionType;
  customExpression: string;
  scale: number;
  mouthOpen: number;
  resultImage: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface GenerationParams {
  sourceImageBase64: string;
  expression: string;
  scale: number;
  mouthOpen: number;
}
