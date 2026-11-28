"use client";

import styled from "styled-components";
import { updateProfile } from "@/actions/account";
import { toggleFollow } from "@/actions/play";
import { ActionForm } from "@/components/forms/ActionForm";
import { UserChip } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { CheckboxLabel, Field, Input, TextArea } from "@/components/ui/Field";
import { Muted, Row } from "@/components/ui/layout";
import { LocalTime } from "@/components/ui/LocalTime";
import type { Achievement, UserRef } from "@/lib/types";

const Stats = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: ${({ theme }) => theme.space(3)};

  ${({ theme }) => theme.breakpoints.sm} {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const StatValue = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.6rem;
  font-weight: 800;
`;

export function StatGrid({ stats }: { stats: { label: string; value: string | number }[] }) {
  return (
    <Stats>
      {stats.map((stat) => (
        <Card key={stat.label}>
          <StatValue>{stat.value}</StatValue>
          <Muted>{stat.label}</Muted>
        </Card>
      ))}
    </Stats>
  );
}

const Badges = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: ${({ theme }) => theme.space(3)};
`;

const BadgeCard = styled(Card)<{ $earned: boolean }>`
  opacity: ${({ $earned }) => ($earned ? 1 : 0.45)};
  border-style: ${({ $earned }) => ($earned ? "solid" : "dashed")};

  h3 {
    font-size: 0.95rem;
    margin-bottom: ${({ theme }) => theme.space(1)};
    color: ${({ $earned, theme }) => ($earned ? theme.colors.accent : theme.colors.text)};
  }
`;

export function AchievementGrid({ achievements }: { achievements: Achievement[] }) {
  return (
    <Badges>
      {achievements.map((achievement) => (
        <BadgeCard key={achievement.code} $earned={Boolean(achievement.earnedAt)}>
          <h3>{achievement.name}</h3>
          <Muted>{achievement.description}</Muted>
          {achievement.earnedAt && (
            <Muted>
              {" · "}
              <LocalTime date={achievement.earnedAt} />
            </Muted>
          )}
        </BadgeCard>
      ))}
    </Badges>
  );
}

export function UserList({ users, empty }: { users: UserRef[]; empty: string }) {
  if (users.length === 0) return <Muted>{empty}</Muted>;
  return (
    <Row $gap={4}>
      {users.map((user) => (
        <UserChip key={user.userId} user={user} />
      ))}
    </Row>
  );
}

export function FollowButton({ userId, following }: { userId: number; following: boolean }) {
  return (
    <ActionForm
      action={toggleFollow}
      hidden={{ userId }}
      submit={following ? "Following" : "Follow"}
      submitProps={{ $variant: following ? "secondary" : "primary", $size: "sm", $active: following }}
      quiet
    />
  );
}

export function ProfileForm({ bio, hasPhoto }: { bio: string | null; hasPhoto: boolean }) {
  return (
    <ActionForm action={updateProfile} submit="Save profile" submitProps={{ pendingLabel: "Saving…" }}>
      <Field label="Bio">
        <TextArea name="bio" defaultValue={bio ?? ""} maxLength={500} />
      </Field>
      <Field label="Profile photo" hint="PNG, JPG, GIF or WEBP, up to 2 MB.">
        <Input name="photo" type="file" accept="image/png,image/jpeg,image/gif,image/webp" />
      </Field>
      {hasPhoto && (
        <CheckboxLabel>
          <input type="checkbox" name="removePhoto" />
          Remove current photo
        </CheckboxLabel>
      )}
    </ActionForm>
  );
}
