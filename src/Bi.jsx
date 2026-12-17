/* Bilingual label: Welsh first, English after it in smaller, lighter text.
   With `stack`, the English sits underneath (used on buttons so they
   don't grow too wide on a phone). The English can be hidden with the
   app's "Saesneg · English" switch (class .no-en on the page). */
export default function Bi({ cy, en, stack = false }) {
  return (
    <span className={"bi" + (stack ? " bi-stack" : "")}>
      <span className="bi-cy">{cy}</span>
      {en ? <span className="bi-en" lang="en">{en}</span> : null}
    </span>
  );
}
