import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-3">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="text-gray-600 dark:text-gray-400">
        The page you are looking for does not exist.
      </p>
      <Link href="/" className="underline text-indigo-600 dark:text-indigo-400">
        Go to the home page
      </Link>
    </div>
  );
}
