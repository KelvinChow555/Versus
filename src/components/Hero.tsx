"use client";

import styled from "styled-components";
import { ButtonLink } from "@/components/ui/Button";
import { BracketGlyph } from "@/components/ui/BracketGlyph";
import { Eyebrow, Row } from "@/components/ui/layout";

const Wrap = styled.section`
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  padding: ${({ theme }) => `${theme.space(10)} 0 ${theme.space(4)}`};

  ${({ theme }) => theme.breakpoints.md} {
    grid-template-columns: 1fr;
  }
`;

const Headline = styled.h1`
  font-size: clamp(2.2rem, 6vw, 4rem);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.03em;
  max-width: 14ch;

  em {
    font-style: normal;
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const Copy = styled.p`
  color: ${({ theme }) => theme.colors.dim};
  font-size: 1.05rem;
  max-width: 52ch;
  margin: ${({ theme }) => `${theme.space(5)} 0 ${theme.space(7)}`};
`;

const Art = styled.div`
  ${({ theme }) => theme.breakpoints.md} {
    display: none;
  }
`;

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <Wrap>
      <div>
        <Eyebrow>Single elimination, crowd decided</Eyebrow>
        <Headline>
          Two enter. <em>The crowd</em> picks one.
        </Headline>
        <Copy>
          Build a bracket of anything, fill out your predictions before voting opens, then watch the crowd vote every
          matchup down to a champion. Correct picks score more each round.
        </Copy>
        <Row>
          <ButtonLink href={signedIn ? "/brackets/new" : "/register"}>{signedIn ? "Host a bracket" : "Get started"}</ButtonLink>
          <ButtonLink href="/brackets" $variant="secondary">
            Browse brackets
          </ButtonLink>
        </Row>
      </div>
      <Art>
        <BracketGlyph variant="hero" />
      </Art>
    </Wrap>
  );
}
