"use client";

import Link from "next/link";
import styled, { css } from "styled-components";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type ButtonProps = { $variant?: Variant; $size?: "sm" | "md"; $block?: boolean; $active?: boolean };

const variants = {
  primary: css`
    background: ${({ theme }) => theme.colors.accent};
    color: ${({ theme }) => theme.colors.bg};
    border-color: ${({ theme }) => theme.colors.accent};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.accentDim};
      border-color: ${({ theme }) => theme.colors.accentDim};
    }
  `,
  secondary: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.text};
    border-color: ${({ theme }) => theme.colors.border};

    &:hover:not(:disabled) {
      border-color: ${({ theme }) => theme.colors.accent};
      background: ${({ theme }) => theme.colors.accentWash};
    }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.dim};
    border-color: transparent;

    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.colors.text};
    }
  `,
  danger: css`
    background: transparent;
    color: ${({ theme }) => theme.colors.error};
    border-color: ${({ theme }) => theme.colors.error};

    &:hover:not(:disabled) {
      background: ${({ theme }) => theme.colors.errorWash};
    }
  `,
};

export const buttonStyles = css<ButtonProps>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.space(2)};
  width: ${({ $block }) => ($block ? "100%" : "auto")};
  border: 1px solid;
  border-radius: ${({ theme }) => theme.radius.sm};
  padding: ${({ $size = "md" }) => ($size === "sm" ? "0.4rem 0.8rem" : "0.65rem 1.25rem")};
  font-size: ${({ $size = "md" }) => ($size === "sm" ? "0.78rem" : "0.9rem")};
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  ${({ $variant = "primary" }) => variants[$variant]}
  ${({ $active, theme }) =>
    $active &&
    css`
      border-color: ${theme.colors.accent};
      color: ${theme.colors.accent};
      background: ${theme.colors.accentWash};
    `}

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`;

export const Button = styled.button<ButtonProps>`
  ${buttonStyles}
`;

export const ButtonLink = styled(Link)<ButtonProps>`
  ${buttonStyles}
`;
