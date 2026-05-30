import { LegalPage, createLegalMetadata } from "@/components/marketing/legal-page";

export const metadata = createLegalMetadata(
  "Privacy Policy",
  "How Quimbly collects, uses, and protects your personal information.",
  "/privacy"
);

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="How Quimbly collects, uses, and protects your personal information."
      path="/privacy"
    >
      <p>
        Quimbly (&quot;we,&quot; &quot;us,&quot; or &quot;our&quot;) respects your privacy. This Privacy Policy
        explains how we collect, use, disclose, and safeguard information when you use
        our AI chatbot platform and related services.
      </p>

      <h2>Information we collect</h2>
      <p>We may collect the following types of information:</p>
      <ul>
        <li>Account information such as name, email address, and company name</li>
        <li>Billing and subscription details processed through Stripe</li>
        <li>Chatbot configuration, knowledge base content, and conversation data</li>
        <li>Usage analytics including message counts and feature interactions</li>
        <li>Technical data such as IP address, browser type, and device information</li>
      </ul>

      <h2>How we use your information</h2>
      <p>We use collected information to:</p>
      <ul>
        <li>Provide, maintain, and improve the Quimbly platform</li>
        <li>Process subscriptions and send transactional communications</li>
        <li>Generate AI chatbot responses based on your configured knowledge</li>
        <li>Enforce plan limits, prevent abuse, and ensure platform security</li>
        <li>Comply with legal obligations and respond to lawful requests</li>
      </ul>

      <h2>Data sharing</h2>
      <p>
        We do not sell your personal information. We share data with trusted service
        providers (such as Supabase, Stripe, and OpenAI) only as necessary to operate
        the service. See our Subprocessors page for details.
      </p>

      <h2>Data retention</h2>
      <p>
        We retain account and chatbot data for as long as your account is active or as
        needed to provide services. You may request deletion of your account and
        associated data by contacting us.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on your location, you may have rights to access, correct, delete, or
        export your personal data. Contact us at privacy@Quimbly.com to exercise these
        rights.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        We may update this Privacy Policy from time to time. We will notify you of
        material changes by posting the updated policy on this page with a revised
        effective date.
      </p>
    </LegalPage>
  );
}
