import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { LocaleProvider, useLocale } from './LocaleContext';

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));

function Probe() {
  const { locale, t, setLocale, dir } = useLocale();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="h1">{t('home.h1')}</span>
      <span data-testid="dir">{dir}</span>
      <button onClick={() => setLocale('fr')}>switch</button>
    </div>
  );
}

describe('LocaleProvider', () => {
  beforeEach(() => {
    push.mockClear();
    document.cookie = 'la-locale=; path=/; max-age=0';
    localStorage.clear();
  });

  it('starts in the server locale and translates', () => {
    window.history.replaceState({}, '', '/es/radio');
    render(
      <LocaleProvider initialLocale="es">
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId('locale')).toHaveTextContent('es');
    expect(screen.getByTestId('h1')).toHaveTextContent('Escucha el mundo, gratis');
  });

  it('switches language and keeps the current path under the new prefix', async () => {
    window.history.replaceState({}, '', '/radio');
    render(
      <LocaleProvider initialLocale="en">
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId('h1')).toHaveTextContent('Listen to the world, free');

    await act(async () => screen.getByText('switch').click());

    expect(push).toHaveBeenCalledWith('/fr/radio');
    expect(screen.getByTestId('locale')).toHaveTextContent('fr');
    expect(screen.getByTestId('h1')).toHaveTextContent('Écoutez le monde, gratuitement');
    expect(localStorage.getItem('la-locale')).toBe('fr');
  });

  it('marks Arabic as right-to-left', () => {
    window.history.replaceState({}, '', '/ar');
    render(
      <LocaleProvider initialLocale="ar">
        <Probe />
      </LocaleProvider>
    );
    expect(screen.getByTestId('dir')).toHaveTextContent('rtl');
  });
});
