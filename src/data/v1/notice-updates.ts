import type { NoticeUpdatesV1Data } from "./types";

export const noticeUpdatesV1Data: NoticeUpdatesV1Data = {
  sectionTitle: "Notice Update",
  viewAllLabel: "View All",
  viewAllHref: "#notices",
  items: [
    {
      id: "notice-1",
      title: "Ph.D. Admission 2026 — Application portal open",
      date: "2026-03-15",
      href: "#notice-phd-2026",
      isNew: true,
    },
    {
      id: "notice-2",
      title: "International conference on sustainable engineering",
      date: "2026-03-10",
      href: "#notice-conference",
    },
    {
      id: "notice-3",
      title: "Semester examination schedule published",
      date: "2026-03-05",
      href: "#notice-exams",
      isNew: true,
    },
    {
      id: "notice-4",
      title: "Campus recruitment drive — week of 24 March",
      date: "2026-02-28",
      href: "#notice-placements",
    },
    {
      id: "notice-5",
      title: "Hostel allotment list for new entrants",
      date: "2026-02-22",
      href: "#notice-hostel",
      isNew: true,
    },
  ],
};
