"use client";

import { useEffect, useState } from "react";

export function TypingText({
  words,
  className = "",
  interval = 3000,
  typeSpeed = 70,
  deleteSpeed = 40,
}: {
  words: string[];
  className?: string;
  interval?: number;
  typeSpeed?: number;
  deleteSpeed?: number;
}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (words.length === 0) return;

    const currentWord = words[wordIndex] ?? "";
    const shouldPause = !isDeleting && text === currentWord;
    const delay = shouldPause ? interval : isDeleting ? deleteSpeed : typeSpeed;

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (text.length < currentWord.length) {
          setText(currentWord.slice(0, text.length + 1));
        } else {
          setIsDeleting(true);
        }
        return;
      }

      if (text.length > 0) {
        setText(currentWord.slice(0, text.length - 1));
        return;
      }

      setIsDeleting(false);
      setWordIndex((i) => (i + 1) % words.length);
    }, delay);

    return () => window.clearTimeout(timer);
  }, [words, wordIndex, text, isDeleting, interval, typeSpeed, deleteSpeed]);

  return (
    <span className="inline-flex items-baseline">
      <span className={`inline-block ${className}`}>
        {text || words[0] || ""}
      </span>
      <span className="typing-cursor ml-0.5" aria-hidden="true">
        |
      </span>
    </span>
  );
}
