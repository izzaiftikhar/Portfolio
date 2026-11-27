"use client";

import { useEffect, useRef, useState } from "react";
import {
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "framer-motion";

interface StatsCounterProps {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export default function StatsCounter({
  value,
  duration = 1.5,
  prefix = "",
  suffix = "",
  decimals = 0,
  className,
}: StatsCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const isInView = useInView(ref, {
    once: true,
    amount: 0.35,
    margin: "0px",
  });

  const shouldReduceMotion = useReducedMotion();
  const motionValue = useMotionValue(0);

  const springValue = useSpring(motionValue, {
    duration: duration * 1000,
    bounce: 0,
  });

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (isInView && !shouldReduceMotion) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue, shouldReduceMotion]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const unsubscribe = springValue.on("change", (latest) => {
      setDisplayValue(latest);
    });

    return unsubscribe;
  }, [springValue, shouldReduceMotion]);

  const finalValue = shouldReduceMotion ? value : displayValue;

  return (
    <span
      ref={ref}
      className={["tabular-nums", className].filter(Boolean).join(" ")}
    >
      {prefix}
      {finalValue.toFixed(decimals)}
      {suffix}
    </span>
  );
}