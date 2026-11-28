"use client";

import Link from "next/link";
import styled from "styled-components";

export const Page = styled.main<{ $width?: "narrow" | "regular" | "wide" }>`
  width: 100%;
  max-width: ${({ $width = "regular" }) => ({ narrow: "640px", regular: "1040px", wide: "1360px" })[$width]};
  margin: 0 auto;
  padding: ${({ theme }) => `${theme.space(12)} ${theme.space(6)} ${theme.space(20)}`};

  ${({ theme }) => theme.breakpoints.sm} {
    padding: ${({ theme }) => `${theme.space(8)} ${theme.space(4)} ${theme.space(16)}`};
  }
`;

export const PageHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(4)};
  margin-bottom: ${({ theme }) => theme.space(8)};
`;

export const Eyebrow = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: ${({ theme }) => theme.space(2)};
`;

export const Title = styled.h1`
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  line-height: 1.15;
`;

export const Lede = styled.p`
  color: ${({ theme }) => theme.colors.dim};
  max-width: 60ch;
  margin-top: ${({ theme }) => theme.space(2)};
`;

export const Section = styled.section`
  margin-top: ${({ theme }) => theme.space(12)};
`;

export const SectionTitle = styled.h2`
  font-size: 1.15rem;
  font-weight: 700;
  margin-bottom: ${({ theme }) => theme.space(4)};
`;

export const Row = styled.div<{ $gap?: number; $justify?: string; $align?: string }>`
  display: flex;
  flex-wrap: wrap;
  align-items: ${({ $align = "center" }) => $align};
  justify-content: ${({ $justify = "flex-start" }) => $justify};
  gap: ${({ theme, $gap = 3 }) => theme.space($gap)};
`;

export const Stack = styled.div<{ $gap?: number }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = 4 }) => theme.space($gap)};
`;

export const Grid = styled.div<{ $min?: string }>`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(${({ $min = "260px" }) => $min}, 1fr));
  gap: ${({ theme }) => theme.space(4)};
`;

export const Muted = styled.span`
  color: ${({ theme }) => theme.colors.dim};
  font-size: 0.85rem;
`;

export const Strong = styled.strong`
  color: ${({ theme }) => theme.colors.text};
  font-weight: 600;
`;

export const TextLink = styled(Link)`
  color: ${({ theme }) => theme.colors.accent};
  font-weight: 500;

  &:hover {
    text-decoration: underline;
  }
`;
