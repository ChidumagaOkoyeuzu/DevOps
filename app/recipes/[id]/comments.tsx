// Copyright 2026 Naija Kitchen team
// Licensed under the Apache License, Version 2.0 (see LICENSE)

"use client";

// Add, edit and delete comments on a recipe

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  addComment,
  deleteComment,
  updateComment,
  type CommentState,
} from "@/app/actions/social";
import { Avatar } from "@/components/avatar";
import { PencilIcon, TrashIcon } from "@/components/icons";

const BOX =
  "w-full border border-field bg-surface p-3 text-sm placeholder:text-muted";
const DARK_BUTTON =
  "inline-flex h-10 items-center bg-primary px-4 text-sm font-semibold text-on-primary disabled:opacity-60";

export function CommentForm({
  recipeId,
  viewerName,
  viewerImage,
}: {
  recipeId: string;
  viewerName: string;
  viewerImage: string | null;
}) {
  const [state, action, pending] = useActionState<CommentState, FormData>(
    addComment.bind(null, recipeId),
    {},
  );
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.done) form.current?.reset(); // clear the box after posting
  }, [state.done]);

  return (
    <form ref={form} action={action} className="mt-6 flex gap-3">
      <Avatar name={viewerName} image={viewerImage} size={32} />
      <div className="flex-1">
        <label htmlFor="comment" className="text-sm font-semibold">
          Add a comment
        </label>
        <textarea
          id="comment"
          name="body"
          rows={3}
          maxLength={1000}
          placeholder="Share a tip, a swap or how it turned out…"
          aria-invalid={state.error ? true : undefined}
          aria-describedby="comment-help"
          className={`mt-2 ${BOX}`}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p id="comment-help" className="text-xs text-muted">
            {state.error ? (
              <span className="text-danger">{state.error}</span>
            ) : (
              "Be kind and keep it about the recipe."
            )}
          </p>
          <button type="submit" disabled={pending} className={DARK_BUTTON}>
            {pending ? "Posting…" : "Post comment"}
          </button>
        </div>
      </div>
    </form>
  );
}

export function OwnComment({ id, body }: { id: string; body: string }) {
  const [openedAt, setOpenedAt] = useState<number | null>(null);
  const [deleting, startDelete] = useTransition();
  const [state, action, pending] = useActionState<CommentState, FormData>(
    updateComment.bind(null, id),
    {},
  );
  // The editor closes once a save finishes after it was opened
  const editing =
    openedAt !== null && !(state.done !== undefined && state.done > openedAt);

  if (editing) {
    return (
      <form action={action} className="mt-2">
        <label htmlFor={`edit-${id}`} className="sr-only">
          Edit your comment
        </label>
        <textarea
          id={`edit-${id}`}
          name="body"
          rows={3}
          maxLength={1000}
          defaultValue={body}
          className={BOX}
        />
        {state.error && <p className="text-xs text-danger">{state.error}</p>}
        <div className="mt-2 flex gap-3">
          <button type="submit" disabled={pending} className={DARK_BUTTON}>
            {pending ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setOpenedAt(null)}
            className="text-sm underline"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }
  return (
    <>
      <p className="mt-1 text-sm whitespace-pre-line">{body}</p>
      <div className="mt-1 flex gap-1">
        <button
          type="button"
          onClick={() => setOpenedAt(Date.now())}
          aria-label="Edit your comment"
          title="Edit"
          className="inline-flex size-8 items-center justify-center text-muted hover:bg-black/5 hover:text-ink-strong dark:hover:bg-white/10"
        >
          <PencilIcon className="size-4" />
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => startDelete(() => deleteComment(id))}
          aria-label={
            deleting ? "Deleting your comment" : "Delete your comment"
          }
          title="Delete"
          className="inline-flex size-8 items-center justify-center text-muted hover:bg-black/5 hover:text-danger disabled:opacity-60 dark:hover:bg-white/10"
        >
          <TrashIcon className="size-4" />
        </button>
      </div>
    </>
  );
}
