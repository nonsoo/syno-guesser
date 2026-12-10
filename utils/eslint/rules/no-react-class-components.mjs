const isComponentBase = (node, namedComponentImports, reactNamespaces) => {
  if (node.type === "Identifier") {
    return namedComponentImports.has(node.name);
  }

  return (
    node.type === "MemberExpression" &&
    !node.computed &&
    node.object.type === "Identifier" &&
    reactNamespaces.has(node.object.name) &&
    node.property.type === "Identifier" &&
    ["Component", "PureComponent"].includes(node.property.name)
  );
};

export default {
  meta: {
    type: "suggestion",
    docs: {
      description: "require React components to use function components",
    },
    schema: [],
    messages: {
      functionComponent:
        "Use a function component and hooks instead of a React class component.",
    },
  },
  create(context) {
    const namedComponentImports = new Set();
    const reactNamespaces = new Set();

    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") {
          return;
        }

        for (const specifier of node.specifiers) {
          if (
            specifier.type === "ImportDefaultSpecifier" ||
            specifier.type === "ImportNamespaceSpecifier"
          ) {
            reactNamespaces.add(specifier.local.name);
          } else if (
            specifier.type === "ImportSpecifier" &&
            ["Component", "PureComponent"].includes(specifier.imported.name)
          ) {
            namedComponentImports.add(specifier.local.name);
          }
        }
      },
      "ClassDeclaration[superClass], ClassExpression[superClass]"(node) {
        if (
          isComponentBase(
            node.superClass,
            namedComponentImports,
            reactNamespaces,
          )
        ) {
          context.report({ node, messageId: "functionComponent" });
        }
      },
    };
  },
};
