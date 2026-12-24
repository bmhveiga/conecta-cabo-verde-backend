// React 19.2 loses its place when it retries an element whose child arrives late (hydration error #418).
// Next.js sends the later parts of a big server-rendered page that way. This lists the elements at risk in a page's HTML.
export function lateContent(html) {
  let data = "";
  for (const match of html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)) data += JSON.parse(match[1]);
  const found = [];
  const isLate = value => typeof value === "string" && /^\$L[0-9a-f]+$/.test(value);
  const hasLate = value => isLate(value) || (Array.isArray(value) && value[0] !== "$" && value.some(hasLate));
  function walk(value) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value) && value[0] === "$" && value.length >= 4 && value[3]) {
      const props = value[3];
      // Plain elements, and links, which put their children directly inside an <a>.
      if ((/^[a-z]/.test(value[1]) || "href" in props) && hasLate(props.children)) found.push(`${value[1]}.${props.className ?? ""}`);
    }
    Object.values(value).forEach(walk);
  }
  for (const line of data.split("\n")) {
    const row = line.match(/^[0-9a-f]+:([[{].*)$/);
    if (row) try { walk(JSON.parse(row[1])); } catch { /* text rows are not JSON */ }
  }
  return found;
}
