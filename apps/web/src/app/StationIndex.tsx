'use client';

/**
 * The full A-Z station index rendered inside the homepage's <details> block,
 * given as slug/name pairs. A client component keeps every station link
 * server-rendered in the HTML for findability while the embedded RSC payload
 * only carries the plain link data once, instead of also duplicating the
 * whole rendered list as inline JSON (the homepage's biggest chunk of
 * inline JS).
 */
export default function StationIndex({ links }: { links: readonly (readonly [string, string])[] }) {
  return (
    <ul className="mt-3 columns-1 sm:columns-2 lg:columns-3 gap-6 text-sm [&_li]:break-inside-avoid [&_li]:py-0.5 [&_a:hover]:underline">
      {links.map(([slug, name]) => (
        <li key={slug}>
          <a href={`/station/${slug}`}>{name}</a>
        </li>
      ))}
    </ul>
  );
}
