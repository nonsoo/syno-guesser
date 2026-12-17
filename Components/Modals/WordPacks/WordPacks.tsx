"use client";

import Link from "next/link";

import { useRef } from "react";

import { ArrowRight, X } from "lucide-react";

import styles from "@/styles/WordPacks.module.css";
import { WORD_PACKS_MODAL_ID } from "@/utils/constants/id-constants";
import { wordListThemes } from "@/utils/constants/word-lists";

const availableWordPacks = Object.entries(wordListThemes).filter(
  ([theme, { startDate }]) => {
    const today = Temporal.Now.plainDateISO();
    const isBefore = Temporal.PlainDate.compare(today, startDate) >= 0;
    return theme !== "random-list" && isBefore;
  },
);

const WordPacks = () => {
  const popoverRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={popoverRef}
      className={styles.Modal}
      id={WORD_PACKS_MODAL_ID}
      aria-labelledby="word-packs-title"
      popover="auto"
    >
      <button
        popoverTarget={WORD_PACKS_MODAL_ID}
        popoverTargetAction="hide"
        type="button"
        className={styles.CloseBtn}
        aria-label="Close word packs"
      >
        <X size={28} />
      </button>

      <aside className={styles.IllustrationPanel}>
        <p className={styles.Brand}>Clueless Words</p>
        <svg
          className={styles.Illustration}
          viewBox="0 0 520 420"
          role="img"
          aria-labelledby="word-packs-illustration-title"
        >
          <title id="word-packs-illustration-title">
            Word clues leading to a hidden answer
          </title>
          <path
            d="M37 118c22-72 105-105 180-81 44 14 67 48 109 40 77-15 148 22 157 93 9 67-47 93-48 151-1 67-56 103-126 77-54-20-79 13-145 10-74-3-99-47-92-103 6-49-58-116-35-187Z"
            fill="var(--col-background-sec)"
            opacity=".52"
          />
          <path
            d="M142 136c58 15 83 46 128 86 31 27 52 49 82 71"
            fill="none"
            stroke="var(--col-acc-prmy)"
            strokeDasharray="8 12"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <rect
            x="58"
            y="61"
            width="204"
            height="108"
            rx="22"
            fill="var(--col-background-sec)"
          />
          <text
            x="82"
            y="99"
            fill="var(--col-acc-sec)"
            fontSize="14"
            fontWeight="700"
            letterSpacing="2"
          >
            A CLUE
          </text>
          <text
            x="82"
            y="142"
            fill="var(--col-text-prmy)"
            fontSize="30"
            fontWeight="700"
          >
            QUICK
          </text>
          <rect
            x="256"
            y="169"
            width="204"
            height="108"
            rx="22"
            fill="var(--col-background-sec)"
          />
          <text
            x="280"
            y="207"
            fill="var(--col-acc-sec)"
            fontSize="14"
            fontWeight="700"
            letterSpacing="2"
          >
            A SYNONYM
          </text>
          <text
            x="280"
            y="250"
            fill="var(--col-text-prmy)"
            fontSize="28"
            fontWeight="700"
          >
            SPEEDY
          </text>
          <rect
            x="71"
            y="249"
            width="173"
            height="108"
            rx="22"
            fill="var(--col-acc-prmy)"
          />
          <text
            x="157"
            y="324"
            fill="var(--col-text-sec)"
            fontSize="58"
            fontWeight="700"
            textAnchor="middle"
          >
            ?
          </text>
          <circle
            cx="374"
            cy="322"
            r="61"
            fill="var(--col-background-prmy)"
            stroke="var(--col-text-prmy)"
            strokeWidth="12"
          />
          <path
            d="m418 367 43 43"
            stroke="var(--col-text-prmy)"
            strokeLinecap="round"
            strokeWidth="18"
          />
          <path
            d="m374 287 7 19 20 1-16 12 6 19-17-11-17 11 6-19-16-12 20-1 7-19Z"
            fill="var(--col-acc-prmy)"
          />
        </svg>
        <p className={styles.IllustrationCaption}>
          Follow the clues. Find the word.
        </p>
      </aside>

      <div className={styles.Content}>
        <p className={styles.Eyebrow}>A fresh way to play</p>
        <h2 className={styles.Title} id="word-packs-title">
          Word Packs
        </h2>
        <p className={styles.Description}>
          Choose a themed collection and start guessing.
        </p>

        <ul className={styles.PackList}>
          {availableWordPacks.length === 0 ? (
            <li className={styles.EmptyState}>
              No available word packs at the moment.
            </li>
          ) : (
            availableWordPacks.map(([theme, { name, description }]) => (
              <li key={theme}>
                <Link
                  className={styles.PackLink}
                  href={`/pack/${theme}`}
                  onClick={() => popoverRef.current?.hidePopover()}
                >
                  <span className={styles.PackName}>{name}</span>
                  <span className={styles.PackDescription}>{description}</span>
                  <span className={styles.PackAction}>
                    Play this pack <ArrowRight size={18} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
};

export default WordPacks;
