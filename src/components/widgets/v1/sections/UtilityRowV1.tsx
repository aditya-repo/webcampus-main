import { ImportantLinksV1 } from "@/components/widgets/v1/important-links/ImportantLinksV1";
import { LoginFormV1 } from "@/components/widgets/v1/login-form/LoginFormV1";
import { NoticeUpdatesV1 } from "@/components/widgets/v1/notice-updates/NoticeUpdatesV1";
import type {
  ImportantLinksV1Data,
  LoginFormV1Data,
  NoticeUpdatesV1Data,
} from "@/data/v1/types";

export type UtilityRowV1Data = {
  noticeUpdates: NoticeUpdatesV1Data;
  importantLinks: ImportantLinksV1Data;
  loginForm: LoginFormV1Data;
};

type UtilityRowV1Props = {
  data: UtilityRowV1Data;
  /** False when the notices already sit beside the carousel. */
  showNotices?: boolean;
};

export function UtilityRowV1({ data, showNotices = true }: UtilityRowV1Props) {
  return (
    <section
      className="bg-white py-10"
      aria-label={showNotices ? "Notices, links, and portal login" : "Links and portal login"}
    >
      <div
        className={`mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:px-8 ${
          showNotices ? "lg:grid-cols-3" : "lg:grid-cols-2"
        }`}
      >
        {showNotices ? <NoticeUpdatesV1 data={data.noticeUpdates} /> : null}
        <ImportantLinksV1 data={data.importantLinks} />
        <LoginFormV1 data={data.loginForm} />
      </div>
    </section>
  );
}
