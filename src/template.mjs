import { withAlpha } from "./color.mjs";

/** Build a complete VS Code colour theme from a role-based palette. */
export function buildTheme(palette) {
  const p = (role) => {
    if (!(role in palette)) throw new Error(`palette is missing role "${role}"`);
    return palette[role];
  };
  const a = (role, alpha) => withAlpha(p(role), alpha);
  const brackets = [1, 2, 3, 4, 5, 6];

  const colors = {
    foreground: p("fg.text"),
    descriptionForeground: p("fg.subtle"),
    focusBorder: a("accent.amber", "80"),
    "selection.background": a("fg.text", "40"),

    "editor.background": p("bg.editor"),
    "editor.foreground": p("fg.text"),
    "editorCursor.foreground": p("accent.amber"),
    "editor.selectionBackground": p("selection.bg"),
    "editor.inactiveSelectionBackground": p("selection.inactive"),
    "editor.selectionHighlightBackground": a("selection.bg", "70"),
    "editor.lineHighlightBackground": p("bg.hover"),
    "editor.findMatchBackground": a("accent.amber", "60"),
    "editor.findMatchHighlightBackground": a("accent.amber", "28"),
    "editor.wordHighlightBackground": a("accent.blue", "25"),
    "editorLineNumber.foreground": p("fg.lineNumber"),
    "editorLineNumber.activeForeground": p("accent.amber"),
    "editorIndentGuide.background1": p("bg.active"),
    "editorIndentGuide.activeBackground1": p("fg.lineNumber"),
    "editorWhitespace.foreground": p("fg.whitespace"),
    ...Object.fromEntries(brackets.map((n) => [`editorBracketHighlight.foreground${n}`, p(`bracket.${n}`)])),
    ...Object.fromEntries(brackets.map((n) => [`editorBracketPairGuide.activeBackground${n}`, a(`bracket.${n}`, "66")])),
    "editorBracketHighlight.unexpectedBracket.foreground": p("accent.red"),
    "editorBracketMatch.background": a("accent.amber", "25"),
    "editorBracketMatch.border": a("accent.amber", "80"),
    "editorError.foreground": p("accent.red"),
    "editorWarning.foreground": p("accent.amber"),
    "editorInfo.foreground": p("accent.blue"),
    "editorGutter.addedBackground": p("accent.green"),
    "editorGutter.modifiedBackground": p("accent.blue"),
    "editorGutter.deletedBackground": p("accent.red"),
    "editorWidget.background": p("bg.raised"),
    "editorWidget.border": p("bg.active"),
    "editorSuggestWidget.background": p("bg.raised"),
    "editorSuggestWidget.selectedBackground": p("bg.active"),
    "editorSuggestWidget.highlightForeground": p("accent.amber"),

    "activityBar.background": p("bg.edge"),
    "activityBar.foreground": p("fg.text"),
    "activityBar.inactiveForeground": p("fg.faint"),
    "activityBar.activeBorder": p("accent.amber"),
    "activityBarBadge.background": p("accent.amber"),
    "activityBarBadge.foreground": p("fg.onAccent"),

    "sideBar.background": p("bg.sidebar"),
    "sideBar.foreground": p("fg.muted"),
    "sideBar.border": p("bg.edge"),
    "sideBarTitle.foreground": p("fg.text"),
    "sideBarSectionHeader.background": p("bg.sidebar"),
    "sideBarSectionHeader.foreground": p("fg.subtle"),

    "list.activeSelectionBackground": p("bg.active"),
    "list.activeSelectionForeground": p("fg.text"),
    "list.inactiveSelectionBackground": p("bg.raised"),
    "list.hoverBackground": p("bg.hover"),
    "list.highlightForeground": p("accent.amber"),

    "titleBar.activeBackground": p("bg.edge"),
    "titleBar.activeForeground": p("fg.soft"),
    "titleBar.inactiveBackground": p("bg.edge"),
    "titleBar.inactiveForeground": p("fg.faint"),

    "editorGroupHeader.tabsBackground": p("bg.raised"),
    "tab.activeBackground": p("bg.editor"),
    "tab.activeForeground": p("fg.text"),
    "tab.activeBorderTop": p("accent.amber"),
    "tab.inactiveBackground": p("bg.raised"),
    "tab.inactiveForeground": p("fg.faint"),
    "tab.border": p("bg.edge"),

    "statusBar.background": p("bg.edge"),
    "statusBar.foreground": p("fg.subtle"),
    "statusBar.border": p("bg.edge"),
    "statusBar.noFolderBackground": p("bg.edge"),
    "statusBar.debuggingBackground": p("accent.orange"),
    "statusBar.debuggingForeground": p("fg.onAccent"),
    "statusBarItem.remoteBackground": p("accent.amber"),
    "statusBarItem.remoteForeground": p("fg.onAccent"),

    "panel.background": p("bg.editor"),
    "panel.border": p("bg.active"),
    "panelTitle.activeBorder": p("accent.amber"),
    "panelTitle.activeForeground": p("fg.text"),
    "panelTitle.inactiveForeground": p("fg.faint"),

    "input.background": p("bg.edge"),
    "input.border": p("bg.active"),
    "input.foreground": p("fg.text"),
    "input.placeholderForeground": p("fg.faint"),
    "dropdown.background": p("bg.raised"),
    "dropdown.border": p("bg.active"),
    "button.background": p("accent.amber"),
    "button.foreground": p("fg.onAccent"),
    "button.hoverBackground": p("accent.amberHover"),
    "badge.background": p("accent.amber"),
    "badge.foreground": p("fg.onAccent"),

    "scrollbarSlider.background": a("fg.faint", "40"),
    "scrollbarSlider.hoverBackground": a("fg.faint", "60"),
    "scrollbarSlider.activeBackground": a("fg.faint", "80"),

    "gitDecoration.modifiedResourceForeground": p("accent.blue"),
    "gitDecoration.untrackedResourceForeground": p("accent.green"),
    "gitDecoration.addedResourceForeground": p("accent.green"),
    "gitDecoration.deletedResourceForeground": p("accent.red"),
    "gitDecoration.conflictingResourceForeground": p("accent.amber"),
    "gitDecoration.ignoredResourceForeground": p("fg.faint"),

    "terminal.background": p("bg.editor"),
    "terminal.foreground": p("fg.text"),
    "terminalCursor.foreground": p("accent.amber"),
    "terminalCursor.background": p("fg.soft"),
    "terminal.selectionBackground": a("fg.text", "40"),
    ...ansi(p, ""),
    ...ansi(p, "Bright"),
  };

  const rule = (scope, role, fontStyle) => ({
    scope,
    settings: { ...(role && { foreground: p(role) }), ...(fontStyle && { fontStyle }) },
  });

  const tokenColors = [
    rule(["comment", "punctuation.definition.comment"], "syntax.comment", "italic"),
    rule(["string", "punctuation.definition.string"], "syntax.string"),
    rule(["string.regexp", "constant.character.escape"], "syntax.regex"),
    rule(["constant.numeric", "constant.language", "constant.other"], "syntax.constant"),
    rule(["keyword", "keyword.control"], "syntax.keyword"),
    rule(["storage", "storage.type", "storage.modifier", "keyword.operator.new", "keyword.operator.expression"], "syntax.declaration"),
    rule(["keyword.operator", "punctuation", "meta.brace"], "fg.subtle"),
    rule(["entity.name.function", "support.function", "meta.function-call"], "syntax.function"),
    rule(["meta.function-call.method entity.name.function", "entity.name.function.member", "support.function.dom"], "syntax.method"),
    rule(["entity.name.type", "entity.name.class", "support.type", "support.class", "entity.other.inherited-class"], "syntax.type"),
    rule(["variable", "variable.other"], "fg.text"),
    rule(["variable.parameter"], "syntax.parameter", "italic"),
    rule(["variable.language"], "syntax.self", "italic"),
    rule(["support.type.property-name", "meta.object-literal.key", "variable.other.property", "variable.other.object.property"], "syntax.property"),
    rule(["entity.name.tag"], "syntax.self"),
    rule(["entity.other.attribute-name"], "syntax.attribute"),
    rule(["markup.heading", "entity.name.section"], "syntax.constant", "bold"),
    rule(["markup.bold"], null, "bold"),
    rule(["markup.italic"], null, "italic"),
    rule(["markup.inline.raw", "markup.fenced_code"], "syntax.string"),
    rule(["markup.underline.link", "string.other.link"], "syntax.function"),
    rule(["markup.inserted"], "syntax.string"),
    rule(["markup.deleted"], "syntax.self"),
    rule(["markup.changed"], "syntax.attribute"),
    rule(["invalid"], "syntax.self"),
  ];

  const semanticTokenColors = {
    parameter: { foreground: p("syntax.parameter"), italic: true },
    property: p("syntax.property"),
    method: p("syntax.method"),
    function: p("syntax.function"),
    class: p("syntax.type"),
    interface: p("syntax.type"),
    type: p("syntax.type"),
    typeParameter: p("syntax.type"),
    enum: p("syntax.type"),
    enumMember: p("syntax.constant"),
    selfKeyword: { foreground: p("syntax.self"), italic: true },
  };

  return {
    name: p("meta.name"),
    type: p("meta.type"),
    semanticHighlighting: true,
    colors,
    tokenColors,
    semanticTokenColors,
  };
}

function ansi(p, bright) {
  const k = (name) => `terminal.ansi${bright}${name}`;
  return {
    [k("Black")]: p("fg.faint"),
    [k("Red")]: p("accent.red"),
    [k("Green")]: p("accent.green"),
    [k("Yellow")]: p("accent.amber"),
    [k("Blue")]: p(bright ? "ansi.brightBlue" : "accent.blue"),
    [k("Magenta")]: p("accent.orange"),
    [k("Cyan")]: p("accent.teal"),
    [k("White")]: p("fg.text"),
  };
}

export default buildTheme;
