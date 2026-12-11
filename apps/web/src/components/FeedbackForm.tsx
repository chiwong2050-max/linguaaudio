'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

const MAX_CHARS = 1000;

export default function FeedbackForm() {
  const [type, setType] = useState('problem');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setState('sending');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          message: message.slice(0, MAX_CHARS),
          contact,
          page: window.location.pathname,
          // Spam trap: real users never fill this hidden field
          website: (document.getElementById('fb-website') as HTMLInputElement)?.value || '',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('sent');
    } catch {
      // Keep the typed text so nothing is lost
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <p
        className="text-sm text-green-700 dark:text-green-400 font-medium"
        role="status"
        aria-live="polite"
      >
        Thanks, we got it. We read every note.
      </p>
    );
  }

  return (
    <form onSubmit={send} className="space-y-2">
      <label htmlFor="fb-type" className="block text-sm font-medium">
        Report a problem / Suggest an idea
      </label>
      <select
        id="fb-type"
        value={type}
        onChange={(e) => setType(e.target.value)}
        className="border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2.5 bg-transparent text-sm min-h-[44px]"
      >
        <option value="problem">Problem</option>
        <option value="idea">Idea</option>
      </select>
      <textarea
        id="fb-msg"
        value={message}
        onChange={(e) => setMessage(e.target.value.slice(0, MAX_CHARS))}
        required
        rows={3}
        maxLength={MAX_CHARS}
        aria-describedby="fb-msg-count"
        className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm"
        placeholder="Tell us what happened or what you'd like to see"
      />
      <p id="fb-msg-count" className="text-xs text-gray-400">
        {message.length}/{MAX_CHARS}
      </p>
      <input
        type="email"
        id="fb-contact"
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm min-h-[44px]"
        placeholder="Your email (optional — only used to reply to you)"
        aria-label="Your email (optional, only used to reply)"
      />
      {/* Spam trap: hidden from real users; bots may fill it */}
      <input
        type="text"
        id="fb-website"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      {state === 'error' && (
        <p
          className="text-sm text-red-600 dark:text-red-400 font-medium"
          role="alert"
          aria-live="assertive"
        >
          Sorry, sending failed. Your text is still here — please try again.
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'sending'}
        className="inline-flex items-center gap-1 border border-gray-300 dark:border-gray-700 rounded-full px-4 py-2.5 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 min-h-[44px]"
      >
        <Send size={14} aria-hidden /> {state === 'sending' ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
}
