
"use client";

import { useEffect, useMemo, useState } from "react";

export default function TypingHeadline({
  phrases,
}: {
  phrases: string[];
}) {
  const list = useMemo(
    () => (phrases.length ? phrases : [""]),
    [phrases]
  );

  const [text, setText] = useState("");
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = list[index % list.length];

    let delay = deleting ? 35 : 70;

    if (!deleting && text === full) delay = 1800;
    else if (deleting && text === "") delay = 400;

    const timer = setTimeout(() => {
      if (!deleting && text === full) {
        setDeleting(true);
      } else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => (i + 1) % list.length);
      } else {
        setText(full.slice(0, text.length + (deleting ? -1 : 1)));
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [text, deleting, index, list]);

  return (
    <h1
      aria-label={list[0]}
      className="mt-5 min-h-[2.5em] max-w-4xl break-words font-serif text-4xl leading-[1.12] text-[#1C2B3C] sm:mt-6 sm:min-h-[2.2em] sm:text-6xl lg:text-7xl"
    >
      <span aria-hidden="true">{text}</span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[0.9em] w-[3px] translate-y-[0.1em] animate-pulse bg-[#4B5C6C]"
      />
    </h1>
  );
}
