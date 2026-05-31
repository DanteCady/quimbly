"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { brand } from "@/lib/brand";

export function BrowserMockup() {
  const reduce = useReducedMotion();

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <motion.div
        className="glass-card overflow-hidden"
        initial={reduce ? false : { opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex items-center gap-2 border-b border-q-purple/10 bg-q-surface/80 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          <div className="ml-2 flex-1 rounded-md bg-card px-3 py-1 text-[11px] text-q-muted">
            yourbusiness.com
          </div>
        </div>

        <div className="relative bg-gradient-to-br from-q-surface to-background p-6 md:p-8">
          <div className="space-y-3 opacity-40">
            <div className="h-3 w-2/3 rounded-full bg-q-purple/20" />
            <div className="h-2 w-full rounded-full bg-q-purple/10" />
            <div className="h-2 w-5/6 rounded-full bg-q-purple/10" />
            <div className="mt-6 h-16 rounded-xl bg-q-purple/5" />
          </div>

          <motion.div
            className="absolute bottom-4 right-4 w-[min(100%,240px)] overflow-hidden rounded-2xl border border-q-purple/15 bg-card shadow-2xl shadow-q-purple/20 md:bottom-6 md:right-6"
            animate={reduce ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex items-center gap-2 bg-gradient-to-r from-q-cyan to-q-purple px-3 py-2.5 text-white">
              <Image
                src={brand.markSrc}
                alt=""
                width={24}
                height={24}
                className="rounded-full bg-white/20 object-contain"
                aria-hidden
              />
              <div>
                <p className="text-xs font-semibold">Quimbly</p>
                <p className="text-[10px] opacity-80">Typically replies instantly</p>
              </div>
            </div>
            <div className="space-y-2 p-3">
              <div className="max-w-[90%] rounded-xl rounded-bl-sm bg-q-surface px-2.5 py-2 text-[11px] text-q-ink">
                Hey! What can I help with?
              </div>
              <div className="ml-auto max-w-[85%] rounded-xl rounded-br-sm bg-gradient-to-r from-q-cyan to-q-purple px-2.5 py-2 text-[11px] text-white">
                Pricing for a team of 5?
              </div>
              <div className="max-w-[90%] rounded-xl rounded-bl-sm bg-q-surface px-2.5 py-2 text-[11px] text-q-ink">
                Pro is $49/mo and adds lead capture—want me to send details?
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="absolute -left-3 top-8 hidden rounded-xl border border-q-purple/15 bg-card px-3 py-2 shadow-lg shadow-q-purple/10 md:block"
        initial={reduce ? false : { opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        <p className="text-[10px] font-semibold uppercase tracking-wider text-q-purple">
          Live
        </p>
        <p className="font-display text-lg font-semibold text-q-ink">&lt;5 min</p>
      </motion.div>

      <motion.div
        className="absolute -right-2 bottom-16 hidden rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 shadow-md dark:border-emerald-800 dark:bg-emerald-950/50 md:block"
        initial={reduce ? false : { opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.65, duration: 0.5 }}
      >
        <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          +1 lead captured
        </p>
      </motion.div>
    </div>
  );
}
