import { LegalPage, createLegalMetadata } from "@/components/marketing/legal-page";

export const metadata = createLegalMetadata(
  "Terms of Service",
  "The terms and conditions governing your use of the Quimbly platform.",
  "/terms"
);

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      description="The terms and conditions governing your use of the Quimbly platform."
      path="/terms"
    >
      <p>
        These Terms of Service (&quot;Terms&quot;) govern your access to and use of Quimbly&apos;s
        AI chatbot creation platform. By creating an account or using our services, you
        agree to these Terms.
      </p>

      <h2>Account registration</h2>
      <p>
        You must provide accurate account information and maintain the security of your
        credentials. You are responsible for all activity under your account.
      </p>

      <h2>Acceptable use</h2>
      <p>
        You agree to use Quimbly in compliance with our Acceptable Use Policy. You may not
        use the platform for unlawful purposes, to generate harmful content, or to
        misrepresent AI-generated responses as human agents without disclosure.
      </p>

      <h2>Subscriptions and billing</h2>
      <p>
        Paid plans renew automatically unless canceled. Fees are billed in advance through
        Stripe. Refunds are handled on a case-by-case basis unless required by applicable
        law.
      </p>

      <h2>Your content</h2>
      <p>
        You retain ownership of content you upload to Quimbly, including FAQs, knowledge
        base entries, and chatbot configurations. You grant us a limited license to host,
        process, and display your content solely to provide the service.
      </p>

      <h2>AI-generated responses</h2>
      <p>
        Quimbly uses AI to generate chatbot responses based on your configured knowledge.
        You are responsible for reviewing chatbot behavior and ensuring compliance with
        applicable laws in your industry.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        Quimbly is provided &quot;as is&quot; without warranties of any kind. To the maximum extent
        permitted by law, our liability is limited to the amount you paid us in the twelve
        months preceding the claim.
      </p>

      <h2>Termination</h2>
      <p>
        Either party may terminate the agreement at any time. We may suspend or terminate
        accounts that violate these Terms or pose a security risk.
      </p>

      <h2>Governing law</h2>
      <p>
        These Terms are governed by the laws of the State of Delaware, United States,
        without regard to conflict of law principles.
      </p>
    </LegalPage>
  );
}
