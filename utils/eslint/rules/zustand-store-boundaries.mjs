import path from "node:path";

const isAllowedFile = (filename, cwd) => {
  const relativePath = path.relative(cwd, filename).split(path.sep).join("/");

  return (
    relativePath.startsWith("utils/store/") ||
    relativePath.startsWith("__tests__/") ||
    /\.(?:test|spec)\.[cm]?[jt]sx?$/.test(relativePath)
  );
};

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "keep Zustand store creation and direct state mutation in store modules",
    },
    schema: [],
    messages: {
      create:
        "Create Zustand stores in utils/store modules so game-state mutations remain centralized.",
      mutate:
        "Mutate Zustand state through store actions instead of calling setState directly.",
    },
  },
  create(context) {
    if (isAllowedFile(context.filename, context.cwd)) {
      return {};
    }

    const factoryBindings = new Set();
    const namespaceBindings = new Set();

    return {
      ImportDeclaration(node) {
        if (!["zustand", "zustand/vanilla"].includes(node.source.value)) {
          return;
        }

        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportNamespaceSpecifier") {
            namespaceBindings.add(specifier.local.name);
          } else if (
            specifier.type === "ImportSpecifier" &&
            ["create", "createStore"].includes(specifier.imported.name)
          ) {
            factoryBindings.add(specifier.local.name);
          }
        }
      },
      CallExpression(node) {
        const { callee } = node;
        const isImportedFactory =
          (callee.type === "Identifier" && factoryBindings.has(callee.name)) ||
          (callee.type === "MemberExpression" &&
            !callee.computed &&
            callee.object.type === "Identifier" &&
            namespaceBindings.has(callee.object.name) &&
            callee.property.type === "Identifier" &&
            ["create", "createStore"].includes(callee.property.name));

        if (isImportedFactory) {
          context.report({ node, messageId: "create" });
        }

        if (
          callee.type === "MemberExpression" &&
          !callee.computed &&
          callee.property.type === "Identifier" &&
          callee.property.name === "setState"
        ) {
          context.report({ node, messageId: "mutate" });
        }
      },
    };
  },
};
