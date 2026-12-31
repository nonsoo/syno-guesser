import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const readStylesheet = (file: string) =>
  readFileSync(path.join(process.cwd(), "styles", file), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );

const declared = new Set(
  Array.from(
    readStylesheet("tokens.css").matchAll(/(--[\w-]+)\s*:/g),
    (match) => match[1],
  ),
);

const registrations = Array.from(
  readStylesheet("properties.css").matchAll(
    /@property (--[\w-]+) \{([^}]*)\}/g,
  ),
  ([, name, body]) => ({ name, body }),
);

describe("design token registrations", () => {
  it("registers every token exactly once", () => {
    // --font-nunito is declared by next/font rather than tokens.css
    expect(registrations.map(({ name }) => name).sort()).toEqual(
      [...declared, "--font-nunito"].sort(),
    );
  });

  // Browsers silently drop an @property rule that breaks either of these
  it("gives typed properties a computationally independent initial value", () => {
    const typed = registrations.filter(
      ({ body }) => !body.includes('syntax: "*"'),
    );

    for (const { name, body } of typed) {
      const initialValue = body.match(/initial-value:\s*([^;]+);/)?.[1];

      expect(initialValue, name).toBeDefined();
      expect(initialValue, name).not.toMatch(/var\(|\d(r?em|ex|ch|lh)\b/);
    }
  });
});
