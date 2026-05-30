import { LegalPage, createLegalMetadata } from "@/components/marketing/legal-page";

export const metadata = createLegalMetadata(
  "Acceptable Use Policy",
  "Guidelines for responsible use of the Quimbly platform and embedded chatbots.",
  "/acceptable-use"
);

export default function AcceptableUsePage() {
  return (
    <LegalPage
      title="Acceptable Use Policy"
      description="Guidelines for responsible use of the Quimbly platform and embedded chatbots."
      path="/acceptable-use"
    >
      <p>
        This Acceptable Use Policy (&quot;AUP&quot;) describes prohibited uses of Quimbly. All
        users must comply with this policy in addition to our Terms of Service.
      </p>

      <h2>Prohibited content</h2>
      <p>You may not use Quimbly to create chatbots that:</p>
      <ul>
        <li>Promote illegal activities, violence, or harassment</li>
        <li>Distribute malware, spam, or phishing content</li>
        <li>Generate or facilitate hate speech or discriminatory content</li>
        <li>Provide unauthorized medical, legal, or financial advice</li>
        <li>Infringe intellectual property or privacy rights of others</li>
      </ul>

      <h2>Prohibited behavior</h2>
      <p>You may not:</p>
      <ul>
        <li>Attempt to bypass plan limits, rate limits, or security controls</li>
        <li>Access data belonging to other accounts without authorization</li>
        <li>Reverse engineer, scrape, or overload platform infrastructure</li>
        <li>Misrepresent AI chatbots as human agents without clear disclosure</li>
        <li>Use the platform to send unsolicited bulk messages</li>
      </ul>

      <h2>Chatbot disclosure</h2>
      <p>
        When deploying chatbots to the public, you should clearly indicate that visitors
        are interacting with an AI assistant unless local regulations require otherwise.
      </p>

      <h2>Licensed templates</h2>
      <p>
        Template creators and licensees must ensure chatbot content complies with this
        policy and applicable industry regulations. Quimbly reserves the right to suspend
        templates or accounts that violate these guidelines.
      </p>

      <h2>Enforcement</h2>
      <p>
        Violations may result in warning, suspension, or permanent termination of your
        account. We may report illegal activity to appropriate authorities.
      </p>

      <h2>Reporting abuse</h2>
      <p>
        To report a violation, contact abuse@Quimbly.com with relevant details including
        the chatbot URL or account information.
      </p>
    </LegalPage>
  );
}
