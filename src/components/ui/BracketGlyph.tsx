"use client";

import styled from "styled-components";

const Svg = styled.svg<{ $width: number }>`
  width: ${({ $width }) => $width}px;
  max-width: 100%;
  height: auto;

  path {
    fill: none;
    stroke: ${({ theme }) => theme.colors.border};
    stroke-width: 2;
    stroke-linejoin: round;
  }

  path:last-child {
    stroke: ${({ theme }) => theme.colors.accent};
    stroke-width: 3;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    animation: draw 1.2s ease forwards 0.2s;
  }

  @keyframes draw {
    to {
      stroke-dashoffset: 0;
    }
  }
`;

const SHAPES = {
  mark: {
    viewBox: "0 0 140 64",
    width: 140,
    paths: ["M4 8 H52 V32", "M4 56 H52 V32"],
    champion: "M4 8 H52 V32 H136",
  },
  hero: {
    viewBox: "0 0 320 220",
    width: 420,
    paths: [
      "M8 20 H88 V55",
      "M8 90 H88 V55 H168 V110",
      "M8 130 H88 V165",
      "M8 200 H88 V165 H168 V110",
    ],
    champion: "M8 20 H88 V55 H168 V110 H312",
  },
};

export function BracketGlyph({ variant = "mark" }: { variant?: keyof typeof SHAPES }) {
  const shape = SHAPES[variant];
  return (
    <Svg viewBox={shape.viewBox} $width={shape.width} aria-hidden>
      {shape.paths.map((d) => (
        <path key={d} d={d} />
      ))}
      <path d={shape.champion} pathLength={1} />
    </Svg>
  );
}
