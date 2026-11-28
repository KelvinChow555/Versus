"use client";

import styled from "styled-components";
import { addComment, deleteComment } from "@/actions/play";
import { ActionForm } from "@/components/forms/ActionForm";
import { UserChip } from "@/components/ui/Avatar";
import { EmptyState } from "@/components/ui/feedback";
import { TextArea } from "@/components/ui/Field";
import { Muted, Row, Stack, TextLink } from "@/components/ui/layout";
import { LocalTime } from "@/components/ui/LocalTime";
import type { Comment, Viewer } from "@/lib/types";

const Item = styled.li`
  list-style: none;
  padding: ${({ theme }) => theme.space(4)};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radius.md};
  background: ${({ theme }) => theme.colors.surface};
`;

const List = styled.ul`
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.space(3)};
`;

const Body = styled.p`
  margin-top: ${({ theme }) => theme.space(2)};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
`;

export function CommentThread({ matchupId, comments, viewer }: { matchupId: number; comments: Comment[]; viewer: Viewer | null }) {
  return (
    <Stack>
      {viewer ? (
        <ActionForm action={addComment} hidden={{ matchupId }} submit="Post comment" submitProps={{ $size: "sm" }} quiet resetOnSuccess>
          <TextArea name="body" placeholder="Make your case…" maxLength={1000} required />
        </ActionForm>
      ) : (
        <Muted>
          <TextLink href="/login">Log in</TextLink> to join the conversation.
        </Muted>
      )}
      {comments.length === 0 ? (
        <EmptyState>No comments yet. Start the debate.</EmptyState>
      ) : (
        <List>
          {comments.map((comment) => (
            <Item key={comment.commentId}>
              <Row $justify="space-between">
                <Row $gap={2}>
                  <UserChip user={comment.author} size={22} />
                  <Muted>
                    <LocalTime date={comment.createdAt} format="relative" />
                  </Muted>
                </Row>
                {viewer && (viewer.userId === comment.author.userId || viewer.isAdmin) && (
                  <ActionForm
                    action={deleteComment}
                    hidden={{ commentId: comment.commentId }}
                    submit="Delete"
                    submitProps={{ $variant: "ghost", $size: "sm" }}
                    confirm="Delete this comment?"
                    quiet
                  />
                )}
              </Row>
              <Body>{comment.body}</Body>
            </Item>
          ))}
        </List>
      )}
    </Stack>
  );
}
