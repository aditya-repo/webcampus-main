import { z } from "zod";

export const MESSAGE_BODY_MAX = 20_000;
export const MESSAGE_SUBJECT_MAX = 200;
export const MESSAGE_FOLDERS = ["inbox", "unread", "starred", "sent", "archived"] as const;
export type MessageFolder = (typeof MESSAGE_FOLDERS)[number];

/**
 * A message is a formatted document (`content`, checked on the server), or
 * plain `body` text, plus up to 10 uploaded files. Text or a file is required.
 */
const messageFields = {
  content: z.unknown().optional(),
  body: z.string().max(MESSAGE_BODY_MAX, `Keep the message under ${MESSAGE_BODY_MAX} characters`).optional(),
  attachmentIds: z.array(z.string().regex(/^[A-Za-z0-9_-]{8,64}$/)).max(10, "Send up to 10 files at a time").default([]),
};

export const createThreadSchema = z.object({
  subject: z.string().trim().min(1, "Add a subject").max(MESSAGE_SUBJECT_MAX),
  ...messageFields,
});

/** The control plane also names the college it writes to. */
export const createPlatformThreadSchema = createThreadSchema.extend({
  tenantId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/, "Choose a college"),
});

export const replySchema = z.object(messageFields);

export const updateThreadSchema = z
  .object({ read: z.boolean().optional(), starred: z.boolean().optional(), archived: z.boolean().optional() })
  .refine((value) => Object.keys(value).length > 0, "Nothing to change");

export const listThreadsQuerySchema = z.object({
  folder: z.enum(MESSAGE_FOLDERS).catch("inbox"),
  search: z.string().trim().max(100).catch(""),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
});

export type CreateThreadInput = z.infer<typeof createThreadSchema>;
export type MessageInput = z.infer<typeof replySchema>;
export type UpdateThreadInput = z.infer<typeof updateThreadSchema>;
export type ListThreadsQuery = z.infer<typeof listThreadsQuerySchema>;
