"use client";

import Image from "next/image";
import Link from "next/link";
import styled from "styled-components";
import { avatarUrl } from "@/lib/format";
import type { UserRef } from "@/lib/types";

const Circle = styled.span<{ $size: number }>`
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: 50%;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.raised};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 700;
  font-size: ${({ $size }) => Math.round($size * 0.42)}px;
  color: ${({ theme }) => theme.colors.accent};
`;

const Photo = styled(Image)`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export function Avatar({ user, size = 28 }: { user: UserRef; size?: number }) {
  const src = avatarUrl(user.profileImage);
  return (
    <Circle $size={size} aria-hidden>
      {src ? <Photo src={src} alt="" width={size} height={size} unoptimized /> : user.username.charAt(0).toUpperCase()}
    </Circle>
  );
}

const Chip = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(2)};
  font-size: 0.85rem;
  font-weight: 500;

  &:hover {
    color: ${({ theme }) => theme.colors.accent};
  }
`;

export function UserChip({ user, size }: { user: UserRef; size?: number }) {
  return (
    <Chip href={`/users/${user.userId}`}>
      <Avatar user={user} size={size} />
      {user.username}
    </Chip>
  );
}
