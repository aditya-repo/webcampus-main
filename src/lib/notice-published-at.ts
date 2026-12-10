import type { NoticeUpdatesInput } from "@/shared/validation/homepage-sections.validation";

type NoticeItem = NoticeUpdatesInput["items"][number];

function noticeContentKey(item: NoticeItem) {
  return [
    item.title,
    item.date,
    item.adNo,
    item.linkKind,
    item.href,
    item.mediaId ?? "",
    item.isNew ? "1" : "0",
  ].join("\u0000");
}

/** Sets or preserves publish timestamps when notices are saved. */
export function stampNoticePublishedAt(
  next: NoticeUpdatesInput,
  previous: NoticeUpdatesInput,
): NoticeUpdatesInput {
  const prevById = new Map(previous.items.map((item) => [item.id, item]));
  const now = new Date().toISOString();

  return {
    ...next,
    items: next.items.map((item) => {
      const prev = prevById.get(item.id);
      if (!prev) return { ...item, publishedAt: now };
      if (noticeContentKey(prev) === noticeContentKey(item)) {
        return { ...item, publishedAt: item.publishedAt ?? prev.publishedAt };
      }
      return { ...item, publishedAt: now };
    }),
  };
}
