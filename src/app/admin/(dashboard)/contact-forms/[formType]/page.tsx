import { notFound } from "next/navigation";

import { loadSignedInCollegeAdmin } from "@/lib/college-auth/dashboard";
import { AdminUnavailable } from "@/modules/website-admin/admin-unavailable";
import { ContactMessagesView } from "@/modules/website-admin/contact-messages-view";
import { contactFormTypeBySlug } from "@/shared/validation/college-contact-message.validation";

type PageProps = { params: Promise<{ formType: string }> };

export default async function CollegeContactFormPage({ params }: PageProps) {
  const { formType } = await params;
  const type = contactFormTypeBySlug(formType);
  if (!type) notFound();

  // Only roles with the Contact Form permission (Student Affairs) get past this.
  const shell = await loadSignedInCollegeAdmin("contact_forms");
  if (shell.status !== "ready") return <AdminUnavailable status={shell.status} />;
  return <ContactMessagesView key={type.slug} college={shell.college} formType={type.slug} />;
}
