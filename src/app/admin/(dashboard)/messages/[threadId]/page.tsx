import { notFound } from "next/navigation";

import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { adminTenantJson } from "@/lib/platform/v1/admin-api";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { ThreadView, type ThreadDetail } from "@/modules/website-admin/messages/thread-view";

const ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;

export default async function CollegeMessageThreadPage({ params }: { params: Promise<{ threadId: string }> }) {
  const shell = await loadSignedInCollegeAdmin("messages");
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  const { threadId } = await params;
  if (!ID_PATTERN.test(threadId)) notFound();

  const data = await adminTenantJson<ThreadDetail>(shell.session.tenantId, `messages/${threadId}`).catch(() => null);
  if (!data) notFound();

  return (
    <ThreadView
      side="college"
      basePath="/admin/messages"
      api="/api/college/messages"
      data={data}
      replyDisabledReason={
        shell.session.impersonation
          ? "You are impersonating this college, so you can read but not reply here. Reply from the control plane's Messages."
          : undefined
      }
    />
  );
}
