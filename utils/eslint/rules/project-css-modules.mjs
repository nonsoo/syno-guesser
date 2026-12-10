import path from "node:path";

const isInternalStylesheet = (source) =>
  source.startsWith("@/") ||
  source.startsWith("./") ||
  source.startsWith("../");

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "use CSS modules for project stylesheets",
    },
    schema: [],
    messages: {
      module:
        "Use a CSS module for project stylesheets; global CSS is reserved for app/layout.tsx.",
    },
  },
  create(context) {
    const relativeFilename = path
      .relative(context.cwd, context.filename)
      .split(path.sep)
      .join("/");

    return {
      ImportDeclaration(node) {
        const source = node.source.value;
        const isGlobalLayoutStylesheet =
          relativeFilename === "app/layout.tsx" &&
          source === "@/styles/layout.css";

        if (
          typeof source === "string" &&
          source.endsWith(".css") &&
          !source.endsWith(".module.css") &&
          isInternalStylesheet(source) &&
          !isGlobalLayoutStylesheet
        ) {
          context.report({ node: node.source, messageId: "module" });
        }
      },
    };
  },
};
