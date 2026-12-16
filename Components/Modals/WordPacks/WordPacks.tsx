"use client";

import Link from "next/link";

import { useRef } from "react";

import { X } from "lucide-react";

import styles from "@/styles/WordPacks.module.css";
import { WORD_PACKS_MODAL_ID } from "@/utils/constants/id-constants";
import { wordListThemes } from "@/utils/constants/word-lists";

const availableWordPacks = Object.entries(wordListThemes).filter(
  ([theme]) => theme !== "random-list",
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

      <h2 className={styles.Title} id="word-packs-title">
        Word Packs
      </h2>
      <p className={styles.Description}>Choose a themed word pack to play.</p>

      <ul className={styles.PackList}>
        {availableWordPacks.map(([theme, { name, description }]) => (
          <li className={styles.Pack} key={theme}>
            <Link
              className={styles.PackLink}
              href={`/pack/${theme}`}
              onClick={() => popoverRef.current?.hidePopover()}
            >
              {name}
            </Link>
            <p className={styles.PackDescription}>{description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default WordPacks;
