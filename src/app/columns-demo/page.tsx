"use client";
// TEMPORARY demo page for the page editor's Columns block. Delete when done.
import { useState } from "react";
import { AppDialogProvider } from "@/components/dialog/app-dialog";
import { PageContentV1, pageHtml } from "@/components/widgets/v1/PageContentV1";
import { PageContentEditor } from "@/modules/colleges/page-content-editor";

const START = `<h2>Columns demo</h2>
<p>Use the <strong>Columns</strong> button in the toolbar (next to Staff list) to insert a 2- or 3-column row. Click inside a row and open the same menu to switch between 2 and 3 columns, or to remove the columns.</p>
<div data-columns="3"><div data-column=""><h3>Admissions</h3><p>Applications for 2027 are open until 31 March.</p></div><div data-column=""><h3>Hostel</h3><p>Separate hostels for boys and girls on campus.</p></div><div data-column=""><h3>Scholarships</h3><p>Merit and need-based scholarships are available.</p></div></div>
<p>Text after the row stays full width.</p>
<div data-columns="2"><div data-column=""><h3>Get in touch</h3><p>Forms and staff lists can go inside a column too. Use the Contact form or Staff list button while the cursor is in a column.</p></div><div data-column=""><div data-contact-form="contact"></div></div></div>`;

export default function ColumnsDemoPage() {
  const [html, setHtml] = useState(START);
  return (
    <AppDialogProvider>
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section>
        <h1 className="mb-3 text-lg font-semibold text-slate-800">Editor</h1>
        <PageContentEditor tenantId="demo" initialHtml={START} onChange={setHtml} />
      </section>
      <section>
        <h1 className="mb-3 text-lg font-semibold text-slate-800">
          Live preview (how the public page shows it; narrow the window to see columns stack)
        </h1>
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <PageContentV1 html={pageHtml(html)} />
        </div>
      </section>
    </main>
    </AppDialogProvider>
  );
}
