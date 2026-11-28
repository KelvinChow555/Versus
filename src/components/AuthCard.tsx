"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { BracketGlyph } from "@/components/ui/BracketGlyph";
import { Eyebrow } from "@/components/ui/layout";

const Shell = styled.main`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.space(8)};
  padding: ${({ theme }) => `${theme.space(16)} ${theme.space(6)}`};
`;

const Panel = styled.div`
  width: 100%;
  max-width: 400px;
  padding: ${({ theme }) => theme.space(8)};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};

  h1 {
    font-size: 1.6rem;
    margin-bottom: ${({ theme }) => theme.space(6)};
  }
`;

const Footer = styled.p`
  margin-top: ${({ theme }) => theme.space(6)};
  text-align: center;
  font-size: 0.85rem;
  color: ${({ theme }) => theme.colors.dim};
`;

export function AuthCard({ eyebrow, title, footer, children }: { eyebrow: string; title: string; footer: ReactNode; children: ReactNode }) {
  return (
    <Shell>
      <BracketGlyph />
      <Panel>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title}</h1>
        {children}
        <Footer>{footer}</Footer>
      </Panel>
    </Shell>
  );
}
