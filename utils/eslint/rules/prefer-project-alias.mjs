import path from "node:path";

const getProjectAlias = (source, filename, cwd) => {
  if (!/^(?:\.\.\/){2,}/.test(source)) {
    return null;
  }

  const resolvedPath = path.resolve(path.dirname(filename), source);
  const projectPath = path.relative(cwd, resolvedPath);

  if (
    projectPath === ".." ||
    projectPath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(projectPath)
  ) {
    return null;
  }

  return `@/${projectPath.split(path.sep).join("/")}`;
};

export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "prefer the project alias for imports that traverse up multiple directories",
    },
    fixable: "code",
    schema: [],
    messages: {
      alias: 'Use the project alias "{{alias}}" for this import.',
    },
  },
  create(context) {
    const checkSource = (sourceNode) => {
      if (typeof sourceNode?.value !== "string") {
        return;
      }

      const alias = getProjectAlias(
        sourceNode.value,
        context.filename,
        context.cwd,
      );

      if (alias) {
        context.report({
          node: sourceNode,
          messageId: "alias",
          data: { alias },
          fix: (fixer) => fixer.replaceText(sourceNode, JSON.stringify(alias)),
        });
      }
    };

    return {
      ImportDeclaration(node) {
        checkSource(node.source);
      },
      ExportAllDeclaration(node) {
        checkSource(node.source);
      },
      ExportNamedDeclaration(node) {
        checkSource(node.source);
      },
    };
  },
};
