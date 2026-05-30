"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ctaBand } from "@/lib/marketing-copy";

export function DemoCtaBand({ compact = false }: { compact?: boolean }) {
  const reduce = useReducedMotion();

  const inner = (
    <>
      <div className={compact ? "" : "mx-auto max-w-2xl"}>
        <p className="font-display text-xl font-semibold tracking-tight text-white md:text-2xl">
          {ctaBand.headline}
        </p>
        <p className="mt-2 text-sm text-white/80 md:text-base">{ctaBand.sub}</p>
      </div>
      <div className={`flex flex-wrap gap-3 ${compact ? "" : "mt-5 justify-center"}`}>
        <Link
          href="/signup"
          className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-q-purple transition hover:bg-white/90"
        >
          {ctaBand.primary}
        </Link>
        <Link
          href="/demo"
          className="inline-flex h-11 items-center justify-center rounded-full border border-white/30 px-6 text-sm font-medium text-white transition hover:bg-white/10"
        >
          {ctaBand.secondary}
        </Link>
      </div>
    </>
  );

  if (compact) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-2xl bg-gradient-to-r from-q-cyan via-q-purple to-q-magenta p-6 sm:flex-row sm:items-center sm:justify-between">
        {inner}
      </div>
    );
  }

  return (
    <motion.div
      className="overflow-hidden rounded-2xl bg-gradient-to-br from-q-cyan via-q-purple to-q-magenta px-6 py-8 text-center shadow-2xl shadow-q-purple/30 md:px-10 md:py-10"
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      {inner}
    </motion.div>
  );
}
