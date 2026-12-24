import type { SisterApp } from '@/lib/sisterApps';

export default function SisterApps({ apps, heading }: { apps: SisterApp[]; heading: string }) {
  if (apps.length === 0) return null;
  return (
    <section aria-label={heading} className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{heading}</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {apps.map((app) => (
          <li key={app.host}>
            <a
              href={app.href}
              className="block rounded border border-gray-200 dark:border-gray-800 px-3 py-2.5 hover:border-indigo-300 dark:hover:border-indigo-700"
            >
              <span className="block text-sm font-medium text-indigo-600 dark:text-indigo-400">
                {app.name}
              </span>
              {app.description && (
                <span className="block text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {app.description}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
