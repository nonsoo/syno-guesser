const isMemberNamed = (node, objectName, propertyName) =>
  node?.type === "MemberExpression" &&
  !node.computed &&
  node.object.type === "Identifier" &&
  node.object.name === objectName &&
  node.property.type === "Identifier" &&
  node.property.name === propertyName;

const isTestFile = (filename) =>
  /(?:^|[/\\])__tests__(?:[/\\]|$)|\.(?:test|spec)\.[cm]?[jt]sx?$/.test(
    filename,
  );

export default {
  meta: {
    type: "problem",
    docs: {
      description: "disallow reading the live clock directly in tests",
    },
    schema: [],
    messages: {
      liveClock:
        "Use a fixed date or a mocked clock instead of reading the live clock in a test.",
    },
  },
  create(context) {
    if (!isTestFile(context.filename)) {
      return {};
    }

    return {
      CallExpression(node) {
        const { callee } = node;
        const temporalNow =
          callee.type === "MemberExpression" &&
          callee.object.type === "MemberExpression" &&
          isMemberNamed(callee.object, "Temporal", "Now");

        if (
          (isMemberNamed(callee, "Date", "now") && node.arguments.length === 0) ||
          temporalNow
        ) {
          context.report({ node, messageId: "liveClock" });
        }
      },
      NewExpression(node) {
        if (
          node.callee.type === "Identifier" &&
          node.callee.name === "Date" &&
          node.arguments.length === 0
        ) {
          context.report({ node, messageId: "liveClock" });
        }
      },
    };
  },
};
