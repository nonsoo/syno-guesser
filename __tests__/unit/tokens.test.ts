import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const tokensDir = path.join(process.cwd(), "styles", "tokens");

const readStylesheet = (file: string) =>
  readFileSync(path.join(tokensDir, file), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );

const categories = readdirSync(tokensDir)
  .filter((file) => file !== "index.css" && !file.endsWith("-properties.css"))
  .map((file) => path.basename(file, ".css"));

const declaredIn = (category: string) =>
  new Set(
    Array.from(
      readStylesheet(`${category}.css`).matchAll(/(--[\w-]+)\s*:/g),
      (match) => match[1],
    ),
  );

const registrationsIn = (category: string) =>
  Array.from(
    readStylesheet(`${category}-properties.css`).matchAll(
      /@property (--[\w-]+) \{([^}]*)\}/g,
    ),
    ([, name, body]) => ({ name, body }),
  );

describe("design token registrations", () => {
  it.each(categories)("registers every %s token exactly once", (category) => {
    const expected = [...declaredIn(category)];
    // --font-nunito is declared by next/font rather than a token file
    if (category === "typography") expected.push("--font-nunito");

    expect(
      registrationsIn(category)
        .map(({ name }) => name)
        .sort(),
    ).toEqual(expected.sort());
  });

  it("imports every token file", () => {
    const index = readStylesheet("index.css");

    for (const category of categories) {
      expect(index).toContain(`@import "./${category}.css";`);
      expect(index).toContain(`@import "./${category}-properties.css";`);
    }
  });

  // Browsers silently drop an @property rule that breaks either of these
  it("gives typed properties a computationally independent initial value", () => {
    const typed = categories
      .flatMap(registrationsIn)
      .filter(({ body }) => !body.includes('syntax: "*"'));

    for (const { name, body } of typed) {
      const initialValue = body.match(/initial-value:\s*([^;]+);/)?.[1];

      expect(initialValue, name).toBeDefined();
      expect(initialValue, name).not.toMatch(/var\(|\d(r?em|ex|ch|lh)\b/);
    }
  });
});
