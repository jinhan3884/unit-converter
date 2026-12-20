/**
 * Wraps Markdown tables in an overflow-x-auto container and marks numeric
 * cells so they do not wrap on narrow screens.
 */
function textContent(node) {
  if (!node) return '';
  if (node.type === 'text') return node.value ?? '';
  if (!Array.isArray(node.children)) return '';
  return node.children.map(textContent).join('');
}

function isNumericCell(node) {
  const text = textContent(node).trim();
  if (!text || text.length > 48) return false;
  return /\d/.test(text);
}

export default function rehypeWrapTables() {
  return (tree) => {
    function visit(node) {
      if (!node || !Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        if (child && child.tagName === 'table') {
          for (const section of child.children ?? []) {
            if (!section || !Array.isArray(section.children)) continue;
            for (const row of section.children) {
              if (!row || !Array.isArray(row.children)) continue;
              for (const cell of row.children) {
                if (!cell || (cell.tagName !== 'td' && cell.tagName !== 'th')) continue;
                if (isNumericCell(cell)) {
                  const cls = cell.properties?.className;
                  const classes = Array.isArray(cls) ? cls : cls ? [cls] : [];
                  cell.properties = {
                    ...(cell.properties ?? {}),
                    className: [...classes, 'uc-nowrap'],
                  };
                }
              }
            }
          }
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['table-scroll', 'overflow-x-auto'] },
            children: [child],
          };
        }
        visit(child);
        return child;
      });
    }
    visit(tree);
  };
}
