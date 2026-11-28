import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BracketGrid } from "@/components/brackets/BracketCard";
import { AchievementGrid, FollowButton, ProfileForm, StatGrid, UserList } from "@/components/profile";
import { ProfileHeader } from "@/components/ProfileHeader";
import { Card } from "@/components/ui/Card";
import { Page, Section, SectionTitle, Stack } from "@/components/ui/layout";
import { getProfile } from "@/lib/data/users";
import { getViewer } from "@/lib/session";

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const profile = await getProfile(Number((await params).id), null);
  return { title: profile?.username ?? "Player" };
}

export default async function ProfilePage({ params }: { params: Params }) {
  const userId = Number((await params).id);
  const viewer = await getViewer();
  const profile = Number.isInteger(userId) ? await getProfile(userId, viewer?.userId ?? null) : null;
  if (!profile) notFound();

  const isSelf = viewer?.userId === profile.userId;
  const following = profile.followers.some((follower) => follower.userId === viewer?.userId);

  return (
    <Page>
      <ProfileHeader
        profile={profile}
        action={viewer && !isSelf && <FollowButton userId={profile.userId} following={following} />}
      />
      <StatGrid
        stats={[
          { label: "Points", value: profile.points },
          { label: "Predictions", value: profile.predictions },
          { label: "Correct", value: profile.correct },
          { label: "Brackets hosted", value: profile.hosted.length },
        ]}
      />
      <Section>
        <SectionTitle>
          Achievements · {profile.achievements.filter((a) => a.earnedAt).length}/{profile.achievements.length}
        </SectionTitle>
        <AchievementGrid achievements={profile.achievements} />
      </Section>
      <Section>
        <SectionTitle>{isSelf ? "Your brackets" : "Hosted brackets"}</SectionTitle>
        <BracketGrid brackets={profile.hosted} empty={isSelf ? "You haven't hosted a bracket yet." : "No brackets yet."} />
      </Section>
      <Section>
        <Stack $gap={6}>
          <div>
            <SectionTitle>Followers</SectionTitle>
            <UserList users={profile.followers} empty="No followers yet." />
          </div>
          <div>
            <SectionTitle>Following</SectionTitle>
            <UserList users={profile.following} empty="Not following anyone yet." />
          </div>
        </Stack>
      </Section>
      {isSelf && (
        <Section>
          <Card>
            <SectionTitle>Edit profile</SectionTitle>
            <ProfileForm bio={profile.bio} hasPhoto={Boolean(profile.profileImage)} />
          </Card>
        </Section>
      )}
    </Page>
  );
}
