
"use client";

import { motion, useReducedMotion } from "framer-motion";

type TextRevealProps = {
  children: string;
  className?: string;
  delay?: number;
  stagger?: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

export default function TextReveal({
  children,
  className,
  delay = 0,
  stagger = 0.05,
}: TextRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  const words = children.split(/(\s+)/);

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const item = {
    hidden: { y: "110%" },
    show: {
      y: "0%",
      transition: {
        duration: 0.6,
        ease: EASE,
      },
    },
  };

  if (!children.trim()) return null;

  return (
    <motion.span
      role="text"
      aria-label={children}
      variants={container}
      initial={shouldReduceMotion ? false : "hidden"}
      whileInView={shouldReduceMotion ? undefined : "show"}
      viewport={{ once: true, amount: 0.8 }}
      className={className}
      style={{ display: "inline-block" }}
    >
      {words.map((word, index) => {
        if (!word.trim()) {
          return <span key={index}>{word}</span>;
        }

        return (
          <span
            key={index}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              variants={item}
              className="inline-block will-change-transform"
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </motion.span>
  );
}
