import { redirect } from 'next/navigation';

/** Legacy favourites page — the library now lives at /library. */
export default function FavouritesPage() {
  redirect('/library');
}
