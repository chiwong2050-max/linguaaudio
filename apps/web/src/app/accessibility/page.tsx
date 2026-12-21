import type { Metadata } from 'next';
import Breadcrumbs from '@/components/Breadcrumbs';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  path: '/accessibility',
  title: { absolute: 'Accessibility - Lingua Audio' },
  description:
    'How Lingua Audio works with keyboards, screen readers, high contrast and reduced motion, and how to report an accessibility barrier.',
});

export default function AccessibilityPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <Breadcrumbs items={[{ href: '/', label: 'Home' }, { label: 'Accessibility' }]} />
      <h1 className="text-2xl font-bold">Accessibility</h1>
      <p>We want everyone to be able to use Lingua Audio. Here is what we do, in plain words.</p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Using the site with a keyboard</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>Every button, link and control can be reached with the Tab key.</li>
          <li>A clear outline shows where you are on the page as you tab.</li>
          <li>
            At the very top of each page there are two skip links:{' '}
            <strong>Skip to main content</strong> and <strong>Skip to player</strong>. Press Tab
            once or twice and press Enter to jump there.
          </li>
          <li>
            Player shortcuts: <kbd>Space</kbd> play/pause, <kbd>M</kbd> mute, <kbd>↑</kbd>/
            <kbd>↓</kbd> volume. Shortcuts are ignored while you are typing in a text field.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Screen readers</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>Pages use proper headings and landmarks, so you can jump between sections.</li>
          <li>Every icon-only button has a text label that screen readers announce.</li>
          <li>
            When playback starts, pauses, or fails, the change is announced politely — you don't
            have to hunt for it.
          </li>
          <li>Search results and lists announce their total count.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Seeing the screen more clearly</h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>High contrast</strong> — in the Menu, turn on High contrast for stronger colours
            and borders. Your choice is remembered.
          </li>
          <li>
            <strong>Larger text</strong> — in the Menu, turn on Larger text to make everything
            bigger. Your choice is remembered.
          </li>
          <li>Light, Dark and System colour themes are also in the Menu.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Motion</h2>
        <p>
          If your device asks for less movement, we respect that automatically. You can also turn on{' '}
          <strong>Reduce motion</strong> in the Menu yourself.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Found a barrier?</h2>
        <p>
          Use the “Report a problem / Suggest an idea” form in the footer of any page and choose
          “Accessibility”. Tell us what got in your way and on which page, and we will fix it.
        </p>
      </section>
    </div>
  );
}
