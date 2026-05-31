import { stripe } from "@better-auth/stripe";
import { apiKey } from "@better-auth/api-key";
import { passkey } from "@better-auth/passkey";
import {
  admin,
  emailOTP,
  lastLoginMethod,
  magicLink,
  multiSession,
  organization,
  twoFactor,
} from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { sendAuthEmail } from "@/lib/auth/email";
import { getBetterAuthUrl } from "@/lib/auth/env";
import { getStripe } from "@/services/stripe";

function stripeWebhookSecret(): string {
  return process.env.STRIPE_WEBHOOK_SECRET ?? "whsec_placeholder";
}

export function buildAuthPlugins() {
  const baseUrl = getBetterAuthUrl();

  return [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        await sendAuthEmail({
          to: email,
          subject: "Sign in to Quimbly",
          link: url,
          body: "Click the link below to sign in to your Quimbly account.",
        });
      },
    }),
    emailOTP({
      async sendVerificationOTP({ email, otp, type }) {
        await sendAuthEmail({
          to: email,
          subject: `Your Quimbly ${type.replace("-", " ")} code`,
          body: `Your verification code is ${otp}. It expires shortly.`,
        });
      },
    }),
    twoFactor({
      allowPasswordless: true,
      otpOptions: {
        async sendOTP({ user, otp }) {
          await sendAuthEmail({
            to: user.email,
            subject: "Your Quimbly verification code",
            body: `Your two-factor code is ${otp}.`,
          });
        },
      },
    }),
    passkey({
      rpID: new URL(baseUrl).hostname,
      rpName: "Quimbly",
    }),
    admin(),
    organization({
      async sendInvitationEmail(data) {
        const inviteLink = `${baseUrl}/accept-invitation/${data.id}`;
        await sendAuthEmail({
          to: data.email,
          subject: `Join ${data.organization.name} on Quimbly`,
          link: inviteLink,
          body: `${data.inviter.user.name ?? "A teammate"} invited you to join ${data.organization.name}.`,
        });
      },
    }),
    apiKey(),
    lastLoginMethod({ storeInDatabase: true }),
    multiSession({ maximumSessions: 5 }),
    stripe({
      stripeClient: getStripe(),
      stripeWebhookSecret: stripeWebhookSecret(),
      createCustomerOnSignUp: true,
      subscription: { enabled: false },
    }),
    nextCookies(),
  ];
}
