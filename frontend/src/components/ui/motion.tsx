"use client";

import type { Transition } from "framer-motion";

export const sbFastTransition: Transition = {
  duration: 0.16,
  ease: [0.2, 0.8, 0.2, 1],
};

export const sbSpringTransition: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 32,
  mass: 0.7,
};

export const sbInstantTransition: Transition = {
  duration: 0,
};
