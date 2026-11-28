"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styled from "styled-components";
import { logout } from "@/actions/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Button, ButtonLink } from "@/components/ui/Button";
import type { Viewer } from "@/lib/types";

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.space(4)};
  padding: ${({ theme }) => `${theme.space(4)} ${theme.space(6)}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: rgba(14, 14, 18, 0.88);
  backdrop-filter: blur(10px);

  ${({ theme }) => theme.breakpoints.sm} {
    flex-wrap: wrap;
    padding: ${({ theme }) => `${theme.space(3)} ${theme.space(4)}`};
  }
`;

const Brand = styled(Link)`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.space(2.5)};
  font-family: ${({ theme }) => theme.fonts.display};
`;

const Mark = styled.span`
  font-weight: 800;
  font-size: 1.1rem;

  em {
    font-style: normal;
    color: ${({ theme }) => theme.colors.accent};
  }
`;

const Word = styled.span`
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.28em;
  color: ${({ theme }) => theme.colors.dim};
`;

const Links = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(5)};

  ${({ theme }) => theme.breakpoints.sm} {
    order: 3;
    width: 100%;
    gap: ${({ theme }) => theme.space(4)};
    overflow-x: auto;
  }
`;

const NavLink = styled(Link)<{ $active: boolean }>`
  font-size: 0.9rem;
  font-weight: 500;
  color: ${({ $active, theme }) => ($active ? theme.colors.text : theme.colors.dim)};
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const Account = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space(3)};
`;

const ProfileLink = styled(Link)`
  display: flex;
  border-radius: 50%;
`;

type NavItem = { href: string; label: string; show?: (viewer: Viewer | null) => boolean };

const ITEMS: NavItem[] = [
  { href: "/brackets", label: "Brackets" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/feed", label: "Following", show: (viewer) => Boolean(viewer) },
  { href: "/admin", label: "Admin", show: (viewer) => Boolean(viewer?.isAdmin) },
];

export function Nav({ viewer }: { viewer: Viewer | null }) {
  const pathname = usePathname();
  return (
    <Bar>
      <Brand href="/">
        <Mark>
          V<em>/</em>S
        </Mark>
        <Word>VERSUS</Word>
      </Brand>
      <Links>
        {ITEMS.filter((item) => item.show?.(viewer) ?? true).map((item) => (
          <NavLink key={item.href} href={item.href} $active={pathname.startsWith(item.href)}>
            {item.label}
          </NavLink>
        ))}
      </Links>
      <Account>
        {viewer ? (
          <>
            <ButtonLink href="/brackets/new" $size="sm">
              New bracket
            </ButtonLink>
            <form action={logout}>
              <Button type="submit" $variant="ghost" $size="sm">
                Log out
              </Button>
            </form>
            <ProfileLink href={`/users/${viewer.userId}`} aria-label="Your profile">
              <Avatar user={viewer} size={32} />
            </ProfileLink>
          </>
        ) : (
          <>
            <ButtonLink href="/login" $variant="ghost" $size="sm">
              Log in
            </ButtonLink>
            <ButtonLink href="/register" $size="sm">
              Sign up
            </ButtonLink>
          </>
        )}
      </Account>
    </Bar>
  );
}
