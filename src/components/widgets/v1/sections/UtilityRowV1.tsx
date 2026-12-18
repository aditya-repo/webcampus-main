import { ImportantLinksV1 } from "@/components/widgets/v1/important-links/ImportantLinksV1";
import { LoginFormV1 } from "@/components/widgets/v1/login-form/LoginFormV1";
import { NoticeUpdatesV1 } from "@/components/widgets/v1/notice-updates/NoticeUpdatesV1";
import {
  PrincipalMessageCardV1,
  PrincipalPhotoV1,
} from "@/components/widgets/v1/principal/PrincipalMessageV1";
import type {
  ImportantLinksV1Data,
  LoginFormV1Data,
  NoticeUpdatesV1Data,
  PrincipalMessageV1Data,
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
  /**
   * When set (with notices beside the carousel), the row shows the principal's
   * photo and message in place of the login, which moves down to the about row.
   */
  principal?: PrincipalMessageV1Data | null;
};

export function UtilityRowV1({ data, showNotices = true, principal }: UtilityRowV1Props) {
  if (!showNotices && principal) {
    return (
      <section className="bg-white py-10" aria-label="Links and principal's message">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:grid-cols-3 lg:px-8">
          <ImportantLinksV1 data={data.importantLinks} />
          {principal.photoUrl ? <PrincipalPhotoV1 data={principal} /> : null}
          <div className={principal.photoUrl ? "md:col-span-2 lg:col-span-1" : "lg:col-span-2"}>
            <PrincipalMessageCardV1 data={principal} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="bg-white py-10"
      aria-label={showNotices ? "Notices, links, and portal login" : "Links and portal login"}
    >
      <div
        className={`mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-6 px-4 sm:px-6 lg:px-8 ${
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
