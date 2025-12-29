/**
 * useKonamiCode Hook
 * Listens for the Konami code sequence: ↑ ↑ ↓ ↓ ← → ← → B A Space
 * Triggers a callback when the full sequence is entered correctly.
 */

import { useEffect, useCallback, useRef } from 'react';

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'KeyB',
  'KeyA',
  'Space',
];

interface UseKonamiCodeOptions {
  onSuccess: () => void;
  enabled?: boolean;
}

export function useKonamiCode({ onSuccess, enabled = true }: UseKonamiCodeOptions) {
  const inputSequence = useRef<string[]>([]);
  const timeoutRef = useRef<number | null>(null);

  const resetSequence = useCallback(() => {
    inputSequence.current = [];
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Clear timeout if exists
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Add the key to the sequence
      inputSequence.current.push(event.code);

      // Keep only the last N keys where N is the length of the Konami code
      if (inputSequence.current.length > KONAMI_SEQUENCE.length) {
        inputSequence.current = inputSequence.current.slice(-KONAMI_SEQUENCE.length);
      }

      // Check if the sequence matches
      const isMatch = inputSequence.current.length === KONAMI_SEQUENCE.length &&
        inputSequence.current.every((key, index) => key === KONAMI_SEQUENCE[index]);

      if (isMatch) {
        resetSequence();
        onSuccess();
      }

      // Reset sequence after 2 seconds of no input
      timeoutRef.current = window.setTimeout(resetSequence, 2000);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [enabled, onSuccess, resetSequence]);

  return { resetSequence };
}
