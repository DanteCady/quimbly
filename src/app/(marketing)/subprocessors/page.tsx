import { LegalPage, createLegalMetadata } from "@/components/marketing/legal-page";

export const metadata = createLegalMetadata(
  "Subprocessors",
  "Third-party service providers that process data on behalf of Quimbly.",
  "/subprocessors"
);

const subprocessors = [
  {
    name: "Supabase",
    purpose: "Database, authentication, and file storage",
    location: "United States",
  },
  {
    name: "Stripe",
    purpose: "Payment processing and subscription billing",
    location: "United States",
  },
  {
    name: "OpenAI",
    purpose: "AI language model for chatbot responses",
    location: "United States",
  },
  {
    name: "Vercel / AWS",
    purpose: "Application hosting and content delivery",
    location: "United States",
  },
  {
    name: "Resend",
    purpose: "Transactional email delivery",
    location: "United States",
  },
];

export default function SubprocessorsPage() {
  return (
    <LegalPage
      title="Subprocessors"
      description="Third-party service providers that process data on behalf of Quimbly."
      path="/subprocessors"
    >
      <p>
        Quimbly uses the following subprocessors to provide our platform. Each subprocessors
        is bound by data processing agreements and security requirements appropriate to
        their role.
      </p>

      <div className="mt-8 overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-3 text-left font-medium text-foreground">Provider</th>
              <th className="px-4 py-3 text-left font-medium text-foreground">Purpose</th>
              <th className="px-4 py-3 text-left font-medium text-foreground">Location</th>
            </tr>
          </thead>
          <tbody>
            {subprocessors.map((row) => (
              <tr key={row.name} className="border-b border-border last:border-0">
                <td className="px-4 py-3 font-medium text-foreground">{row.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.purpose}</td>
                <td className="px-4 py-3 text-muted-foreground">{row.location}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Updates</h2>
      <p>
        We may add or replace subprocessors as our infrastructure evolves. Material
        changes will be reflected on this page. Enterprise customers may request advance
        notification of subprocessors changes.
      </p>

      <h2>Contact</h2>
      <p>
        For subprocessors inquiries or data processing agreements, contact
        privacy@Quimbly.com.
      </p>
    </LegalPage>
  );
}
