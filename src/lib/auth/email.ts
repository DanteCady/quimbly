interface AuthEmailInput {
  to: string;
  subject: string;
  link?: string;
  body?: string;
}

export async function sendAuthEmail({
  to,
  subject,
  link,
  body,
}: AuthEmailInput): Promise<void> {
  const html = link
    ? `<p>${body ?? "Use the link below to continue."}</p><p><a href="${link}">${link}</a></p>`
    : `<p>${body ?? ""}</p>`;

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || apiKey.startsWith("re_your")) {
    console.info("[auth-email:dev]", { to, subject, link, body });
    return;
  }

  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ?? "Quimbly <onboarding@resend.dev>";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      html,
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Failed to send auth email: ${detail}`);
  }
}
