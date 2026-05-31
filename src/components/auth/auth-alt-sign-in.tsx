"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface AuthAltSignInProps {
  redirectTo: string;
  googleEnabled: boolean;
  /** Reserved for one-time code sign-in when re-enabled. */
  mode?: "sign-in" | "sign-up";
}

export function AuthAltSignIn({
  redirectTo,
  googleEnabled,
  // mode = "sign-in",
}: AuthAltSignInProps) {
  const [email, setEmail] = useState("");
  // const [otp, setOtp] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  // const [otpSent, setOtpSent] = useState(false);

  async function signInWithGoogle() {
    setError(null);
    setPending("google");
    const { error: authError } = await authClient.signIn.social({
      provider: "google",
      callbackURL: redirectTo,
    });
    if (authError) setError(authError.message ?? "Google sign-in failed.");
    setPending(null);
  }

  async function sendMagicLink() {
    if (!email.trim()) {
      setError("Enter your email first.");
      return;
    }
    setError(null);
    setMessage(null);
    setPending("magic");
    const { error: authError } = await authClient.signIn.magicLink({
      email: email.trim(),
      callbackURL: redirectTo,
    });
    if (authError) {
      setError(authError.message ?? "Could not send magic link.");
    } else {
      setMessage("Check your inbox for a sign-in link.");
    }
    setPending(null);
  }

  // async function sendEmailOtp() {
  //   if (!email.trim()) {
  //     setError("Enter your email first.");
  //     return;
  //   }
  //   setError(null);
  //   setMessage(null);
  //   setPending("otp-send");
  //   const { error: authError } = await authClient.emailOtp.sendVerificationOtp({
  //     email: email.trim(),
  //     type: mode === "sign-up" ? "email-verification" : "sign-in",
  //   });
  //   if (authError) {
  //     setError(authError.message ?? "Could not send verification code.");
  //   } else {
  //     setOtpSent(true);
  //     setMessage("Enter the code we sent to your email.");
  //   }
  //   setPending(null);
  // }

  // async function verifyEmailOtp() {
  //   if (!email.trim() || !otp.trim()) {
  //     setError("Enter your email and verification code.");
  //     return;
  //   }
  //   setError(null);
  //   setPending("otp-verify");
  //   const { error: authError } = await authClient.signIn.emailOtp({
  //     email: email.trim(),
  //     otp: otp.trim(),
  //   });
  //   if (authError) {
  //     setError(authError.message ?? "Invalid or expired code.");
  //     setPending(null);
  //     return;
  //   }
  //   window.location.href = redirectTo;
  // }

  return (
    <div className="space-y-4">
      {googleEnabled && (
        <Button
          type="button"
          variant="outline"
          className="w-full"
          disabled={pending !== null}
          onClick={signInWithGoogle}
        >
          {pending === "google" ? "Redirecting…" : "Continue with Google"}
        </Button>
      )}

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or use email
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="alt-email">Email for magic link</Label>
        <Input
          id="alt-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={pending !== null}
        />
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full"
        disabled={pending !== null}
        onClick={sendMagicLink}
      >
        {pending === "magic" ? "Sending…" : "Email magic link"}
      </Button>

      {/* One-time code — disabled for now; re-enable when we want OTP sign-in.
      <Button
        type="button"
        variant="secondary"
        disabled={pending !== null}
        onClick={sendEmailOtp}
      >
        {pending === "otp-send" ? "Sending…" : "Email one-time code"}
      </Button>

      {otpSent && (
        <div className="space-y-2">
          <Label htmlFor="alt-otp">Verification code</Label>
          <Input
            id="alt-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123456"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            disabled={pending !== null}
          />
          <Button
            type="button"
            className="w-full"
            disabled={pending !== null}
            onClick={verifyEmailOtp}
          >
            {pending === "otp-verify" ? "Verifying…" : "Verify code"}
          </Button>
        </div>
      )}
      */}

      {message && (
        <p className="text-sm text-muted-foreground" role="status">
          {message}
        </p>
      )}
      {error && (
        <p className={cn("text-sm text-destructive")} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
