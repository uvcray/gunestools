"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, RotateCcw } from "lucide-react";
import { validateDiffInput, type DiffRow } from "@/tools/text-diff/logic";
import { convertCase, type CaseMode } from "@/tools/case-converter/logic";
import { countTextStats } from "@/tools/word-counter/logic";

type Props = { slug: string; locale: "en" | "tr" };
const copy = {
  en: {
    input: "Input text",
    output: "Result",
    placeholder: "Type or paste your text hereâ€¦",
    second: "Second text",
    secondPlaceholder: "Paste the text to compareâ€¦",
    copy: "Copy result",
    copied: "Copied",
    clear: "Clear",
    words: "Words",
    characters: "Characters",
    charactersNoSpaces: "Characters (no spaces)",
    sentences: "Sentences",
    paragraphs: "Paragraphs",
    upper: "UPPERCASE",
    lower: "lowercase",
    title: "Title Case",
    sentence: "Sentence case",
    changed: "Changed lines are highlighted below.",
    diffLimit: "Comparison is limited to 200,000 characters in total and 1,000 lines per input.",
    empty: "Your result will appear here.",
    slugHint: "Use the result in page URLs, filenames or content management systems.",
    find: "Find",
    replaceWith: "Replace with",
    ascending: "A to Z",
    descending: "Z to A",
    charactersMode: "Characters",
    wordsMode: "Words",
    linesMode: "Lines",
  },
  tr: {
    input: "GiriÅŸ metni",
    output: "SonuÃ§",
    placeholder: "Metnini buraya yaz veya yapÄ±ÅŸt¶»§q«^