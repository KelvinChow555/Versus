"use client";

import type { ReactNode } from "react";
import styled from "styled-components";
import { Avatar } from "@/components/ui/Avatar";
import { Lede, Muted, Row, Stack, Title } from "@/components/ui/layout";
import { LocalTime } from "@/components/ui/LocalTime";
import { plural } from "@/lib/format";
import type { Profile } from "@/lib/types";

const Header = styled(Row)`
  margin-bottom: ${({ theme }) => theme.space(8)};
`;

export function ProfileHeader({ profile, action }: { profile: Profile; action?: ReactNode }) {
  return (
    <Header $gap={6} $align="center">
      <Avatar user={profile} size={88} />
      <Stack $gap={2}>
        <Row $gap={4}>
          <Title>{profile.username}</Title>
          {action}
        </Row>
        <Muted>
          Joined <LocalTime date={profile.joinDate} /> · {plural(profile.followers.length, "follower")} ·{" "}
          {profile.following.length} following
        </Muted>
        {profile.bio && <Lede>{profile.bio}</Lede>}
      </Stack>
    </Header>
  );
}
