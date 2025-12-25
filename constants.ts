
import { ExpressionType } from './types';

export const EXPRESSIONS: ExpressionType[] = [
  '喜', '怒', '哀', '楽',
  '驚き', '困惑', '眠', '無表情', 'カスタム'
];

export const INITIAL_SCALE = 130;
export const MAX_SCALE = 200;
export const MIN_SCALE = 50;

export const PROMPT_TEMPLATE = `
Generate a high-quality "anime face decal" line art strictly for vinyl cutting.
The output MUST consist ONLY of hollow OUTLINE PATHS for eyes, eyebrows, and mouth.

CRITICAL INSTRUCTIONS (Hollow Path Style):
1. NO SOLID FILLS: Do NOT fill any areas with black. All elements (pupils, eyelashes, etc.) must be hollow shapes with a black outline and white interior.
2. WHITE OF THE EYE BOUNDARY: Explicitly draw the boundary line between the white of the eye and the skin to create a complete cut-out path for the eyes.
3. MOUTH OPENNESS: The mouth must be rendered as a hollow outline. Openness level: {MOUTH_OPEN}% (0% is a single closed line-loop, 100% is a large open loop).
4. UNIFORM LINE WEIGHT: Use a consistent, thin black line (#000000). No brush-like tapering or pressure effects.
5. PURE WHITE BACKGROUND: Background must be solid white (#FFFFFF).

STRICTLY PROHIBITED - DO NOT DRAW:
- NO HAIR (No strands, no bangs, no hair outlines at all)
- NO FACE CONTOUR (No jawline, no chin, no face shape)
- NO NOSE, NO EARS, NO NECK
- NO SHADING or GRADIENTS

ONLY output the floating facial features (Eyes, Eyebrows, Mouth) on a white canvas.

- Expression: "{EXPRESSION}"
- Orientation: Straight front-facing view.
- Scale/Quality: {SCALE}% resolution.
`;
