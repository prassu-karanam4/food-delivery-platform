"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { UtensilsCrossed } from "lucide-react";
import { APP_NAME, APP_TAGLINE } from "@/constants";

/**
 * Shows a branded splash on the very first paint of a session, then
 * unmounts itself. Skips entirely on subsequent client navigations.
 */
export function SplashScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const alreadyShown = window.sessionStorage.getItem("fastbite-splash-shown");
    if (alreadyShown) return;

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      window.sessionStorage.setItem("fastbite-splash-shown", "1");
    }, 1400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-brand"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 shadow-raised"
          >
            <UtensilsCrossed className="h-10 w-10 text-white" />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.4 }}
            className="mt-5 font-display text-2xl font-bold text-white"
          >
            {APP_NAME}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="mt-1.5 text-sm text-white/85"
          >
            {APP_TAGLINE}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
