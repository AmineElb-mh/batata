import type { Transition, Variants } from "motion/react";

/** Huisstijl-easing: snel vertrekken, zacht landen. */
export const ease = [0.2, 0.7, 0.2, 1] as const;

export const spring: Transition = { type: "spring", stiffness: 420, damping: 34, mass: 0.8 };

/** Fade-up bij in beeld scrollen (eenmalig). Gebruik: <motion.div {...fadeUp}> */
export const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: 0.9, ease },
} as const;

/** Container die kinderen na elkaar laat verschijnen bij in beeld scrollen. */
export const stagger = (gap = 0.08): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: gap } },
});

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export const inViewOnce = { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "0px 0px -8% 0px" } } as const;
