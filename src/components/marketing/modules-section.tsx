"use client";

import Link from "next/link";
import {
  Bot,
  Globe,
  LayoutGrid,
  MessageSquare,
  Shield,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { modulesSectionCopy } from "@/lib/marketing-copy";
import { SOLUTIONS } from "@/content/solutions";
import { Reveal, Stagger, StaggerItem } from "@/components/marketing/ui/motion-reveal";

const bentoModules = [
  {
    icon: Globe,
    title: "Train from website",
    desc: "Sync pages and docs into your bot's knowledge base.",
    span: "lg:col-span-2",
    accent: "from-q-cyan/10 to-transparent",
  },
  {
    icon: MessageSquare,
    title: "FAQ management",
    desc: "Add, edit, and reorder answers in minutes.",
    span: "",
    accent: "from-q-purple/10 to-transparent",
  },
  {
    icon: Users,
    title: "Lead capture",
    desc: "Collect name, email, and context when the bot escalates.",
    span: "",
    accent: "from-q-magenta/10 to-transparent",
  },
  {
    icon: Bot,
    title: "OpenAI responses",
    desc: "Grounded answers from your knowledge—not generic scripts.",
    span: "",
    accent: "from-q-cyan/10 to-transparent",
  },
  {
    icon: LayoutGrid,
    title: "Bot templates",
    desc: "Reuse niche setups across clients and verticals.",
    span: "lg:col-span-2",
    accent: "from-q-purple/10 to-transparent",
  },
  {
    icon: Shield,
    title: "Domain allowlist",
    desc: "Control exactly where your widget can run.",
    span: "",
    accent: "from-q-magenta/10 to-transparent",
  },
  {
    icon: Sparkles,
    title: "Conversation history",
    desc: "Review chats, spot gaps, and improve over time.",
    span: "",
    accent: "from-q-cyan/10 to-transparent",
  },
  {
    icon: Zap,
    title: "Client workspaces",
    desc: "Manage multiple client accounts from one agency dashboard.",
    span: "lg:col-span-2",
    accent: "from-q-purple/10 to-transparent",
  },
] as const;

export function ModulesSection() {
  const reduce = useReducedMotion();

  return (
    <section id="features" className="border-b border-border bg-background section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">{modulesSectionCopy.eyebrow}</p>
          <h2 className="section-heading mt-2">
            {modulesSectionCopy.headline}{" "}
            <span className="gradient-text">{modulesSectionCopy.headlineAccent}</span>
          </h2>
          <p className="section-intro">{modulesSectionCopy.intro}</p>
        </Reveal>

        <Stagger className="section-inset grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {bentoModules.map((m) => (
            <StaggerItem key={m.title} className={m.span}>
              <motion.article
                className={`bento-card h-full bg-gradient-to-br ${m.accent}`}
                whileHover={reduce ? undefined : { y: -3 }}
              >
                <m.icon className="h-5 w-5 text-q-purple" aria-hidden />
                <h3 className="mt-3 font-display text-base font-semibold text-q-ink">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-q-muted">{m.desc}</p>
              </motion.article>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="mt-8">
          <p className="text-q-muted">
            Need something custom?{" "}
            <Link
              href="/signup"
              className="font-medium text-q-purple underline-offset-4 hover:underline"
            >
              Start free
            </Link>{" "}
            and tell us what you&apos;re building.
          </p>
        </Reveal>
      </div>
    </section>
  );
}

export function IndustriesSection() {
  const reduce = useReducedMotion();

  return (
    <section className="section-muted border-b border-border section-py">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="section-eyebrow">By industry</p>
          <h2 className="section-heading mt-2 max-w-3xl">
            Niche bots for{" "}
            <span className="gradient-text">real verticals</span>
          </h2>
          <p className="section-intro">
            Start from templates tuned to your sector—or build from scratch in minutes.
          </p>
        </Reveal>
        <Stagger className="section-inset grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map((s) => (
            <StaggerItem key={s.slug}>
              <motion.div whileHover={reduce ? undefined : { y: -3 }}>
                <Link
                  href={`/solutions/${s.slug}`}
                  className="group block rounded-2xl border border-q-purple/10 bg-card p-6 transition hover:border-q-purple/25 hover:shadow-lg hover:shadow-q-purple/5"
                >
                  <p className="font-display text-lg font-semibold text-q-ink group-hover:text-q-purple">
                    {s.title}
                  </p>
                  <p className="mt-2 text-sm text-q-muted">{s.description}</p>
                </Link>
              </motion.div>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
