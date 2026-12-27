/** Minúsculas y sin acentos, para que "lampara" encuentre "Lámpara". */
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** ¿Difieren en una sola letra (cambiada, de más, de menos o dos vecinas invertidas)? */
function oneEditApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const rest = (x: number, y: number) => a.slice(x) === b.slice(y);
  return (
    rest(i + 1, i + 1) ||
    rest(i + 1, i) ||
    rest(i, i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(i + 2, i + 2))
  );
}

/**
 * Cada palabra buscada debe aparecer en alguno de los textos. Las de cuatro letras o más
 * admiten un error de dedo.
 */
export function matchesSearch(query: string, texts: string[]): boolean {
  const haystack = normalizeText(texts.join(" "));
  const words = haystack.split(/\s+/);
  return normalizeText(query)
    .split(/\s+/)
    .filter(Boolean)
    .every(
      (term) =>
        haystack.includes(term) ||
        (term.length >= 4 &&
          words.some((word) => oneEditApart(term, word) || oneEditApart(term, word.slice(0, term.length))))
    );
}
