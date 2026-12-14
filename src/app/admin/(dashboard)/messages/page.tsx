import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { InboxView, type InboxData } from "@/modules/website-admin/messages/inbox-view";
import { listThreadsQuerySchema } from "@/shared/validation/message-thread.validation";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

/** The college's shared inbox with the WebCampus team. */
export default async function CollegeMessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const shell = await loadSignedInCollegeAdmin("messages");
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;

  const params = await searchParams;
  const query = listThreadsQuerySchema.parse({
    folder: first(params.folder),
    search: first(params.q),
    page: first(params.page),
  });
  const search = new URLSearchParams({ folder: query.folder, search: query.search, page: String(query.page) });
  const data = await adminTenantJson<InboxData & { now: number }>(shell.session.tenantId, `messages?${search}`);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] text-slate-500">{shell.college.name} / Messages</p>
        <h1 className="mt-1 text-[22px] font-semibold text-slate-900">Messages</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          Conversations with the WebCampus team. Everyone on your college&apos;s staff sees this inbox.
        </p>
      </div>
      <InboxView
        side="college"
        basePath="/admin/messages"
        api="/api/college/messages"
        data={data}
        folder={query.folder}
        search={query.search}
        now={data.now}
        recipientLabel="WebCampus team"
      />
    </div>
  );
}
