/**
 * A tiny highlighter for the package examples (JavaScript, JSX and shell).
 * It returns [className, text] tokens; callers build text nodes from them,
 * so example code is never parsed as HTML.
 */
const JS_KEYWORDS = new Set(['import', 'from', 'export', 'const', 'let', 'var', 'await', 'async', 'function', 'return', 'new', 'if', 'else', 'for', 'of', 'in', 'true', 'false', 'null', 'undefined', 'default']);
const RULES = {
  js: [
    ['comment', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
    ['string', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/y],
    ['number', /-?\b\d[\d_.]*\b/y],
    ['tag', /<\/?[A-Za-z][\w.-]*|\/?>/y],
    ['word', /[A-Za-z_$][\w$]*/y],
    ['punct', /[{}()[\];,.:=+*?!&|<>-]+/y],
  ],
  sh: [
    ['comment', /#[^\n]*/y],
    ['string', /'[^'\n]*'|"[^"\n]*"/y],
    ['prompt', /^\$ /my],
    ['flag', /--?[A-Za-z][\w-]*/y],
    ['word', /[^\s'"#]+/y],
  ],
};

export function tokenize(code, language = 'js') {
  const rules = RULES[language === 'sh' ? 'sh' : 'js'];
  const tokens = [];
  let i = 0, plain = '';
  const flush = () => { if (plain) { tokens.push(['', plain]); plain = ''; } };
  outer: while (i < code.length) {
    for (const [kind, pattern] of rules) {
      pattern.lastIndex = i;
      const match = pattern.exec(code);
      if (!match || match[0] === '') continue;
      flush();
      let cls = kind;
      if (kind === 'word') {
        if (language === 'sh') cls = tokens.length === 0 || /\n\s*$/.test(tokens.at(-1)?.[1] ?? '') ? 'command' : '';
        else cls = JS_KEYWORDS.has(match[0]) ? 'keyword' : /^[A-Z]/.test(match[0]) ? 'type' : code[i + match[0].length] === '(' ? 'call' : '';
      }
      tokens.push([cls === 'punct' ? 'punct' : cls, match[0]]);
      i += match[0].length;
      continue outer;
    }
    plain += code[i++];
  }
  flush();
  return tokens;
}

/** Append highlighted code into a <code> element. */
export function highlightInto(codeElement, code, language) {
  codeElement.replaceChildren(...tokenize(code, language).map(([cls, text]) => {
    if (!cls) return document.createTextNode(text);
    const span = document.createElement('span');
    span.className = `tok-${cls}`;
    span.textContent = text;
    return span;
  }));
}
