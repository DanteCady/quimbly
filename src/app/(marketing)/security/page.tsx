import { LegalPage, createLegalMetadata } from "@/components/marketing/legal-page";

export const metadata = createLegalMetadata(
  "Security",
  "How Quimbly protects your data, chatbots, and customer conversations.",
  "/security"
);

export default function SecurityPage() {
  return (
    <LegalPage
      title="Security"
      description="How Quimbly protects your data, chatbots, and customer conversations."
      path="/security"
    >
      <p>
        Security is foundational to Quimbly. We implement technical and organizational
        measures to protect your account data, chatbot configurations, and conversation
        history.
      </p>

      <h2>Infrastructure</h2>
      <p>
        Quimbly runs on modern cloud infrastructure with encrypted data in transit (TLS
        1.2+) and at rest. Database hosting is provided by Supabase with Row Level
        Security policies ensuring users can only access their own data.
      </p>

      <h2>Authentication and access</h2>
      <p>
        User authentication is handled through Supabase Auth. Protected dashboard routes
        require valid sessions. API keys and service credentials are never exposed to
        client-side code.
      </p>

      <h2>Widget security</h2>
      <p>
        Public chatbot widgets access only live chatbot data required to respond to
        visitor messages. Private account data, billing information, and internal
        configuration are never exposed through widget API routes.
      </p>

      <h2>AI safety</h2>
      <p>
        Chatbots are instructed to respond only from provided business knowledge, avoid
        hallucinating policies or pricing, and use fallback messages when uncertain.
        System prompts and internal template data are not revealed to end users.
      </p>

      <h2>Rate limiting and abuse prevention</h2>
      <p>
        Public widget and chat API routes include rate limiting to prevent abuse. Domain
        allowlisting per chatbot helps ensure widgets run only on authorized websites.
      </p>

      <h2>Incident response</h2>
      <p>
        We maintain procedures for identifying, investigating, and responding to security
        incidents. Report security concerns to security@Quimbly.com.
      </p>

      <h2>Compliance</h2>
      <p>
        We are committed to evolving our security practices and working toward industry
        compliance standards. Contact us for security questionnaires or vendor assessments.
      </p>
    </LegalPage>
  );
}
