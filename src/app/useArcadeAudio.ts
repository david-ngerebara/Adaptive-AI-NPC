import { useCallback, useEffect, useRef, useState } from 'react';

const preferenceKey = 'adaptive-ai-npc:button-audio';

export function useArcadeAudio() {
  const [enabled, setEnabled] = useState(() => {
    try {
      return localStorage.getItem(preferenceKey) === 'on';
    } catch {
      return false;
    }
  });
  const context = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void context.current?.close().catch(() => {});
    },
    [],
  );

  const tick = useCallback(() => {
    if (typeof AudioContext === 'undefined') return;
    try {
      const audio = (context.current ??= new AudioContext());
      if (audio.state === 'suspended') void audio.resume().catch(() => {});
      const key = audio.createOscillator();
      const envelope = audio.createGain();
      const now = audio.currentTime;
      key.type = 'triangle';
      key.frequency.setValueAtTime(720, now);
      key.frequency.exponentialRampToValueAtTime(165, now + 0.035);
      envelope.gain.setValueAtTime(0.001, now);
      envelope.gain.exponentialRampToValueAtTime(0.09, now + 0.003);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      key.connect(envelope).connect(audio.destination);
      key.onended = () => {
        key.disconnect();
        envelope.disconnect();
      };
      key.start(now);
      key.stop(now + 0.045);
    } catch {
      /* Audio may be unavailable during a device or tab interruption. */
    }
  }, []);

  const click = useCallback(() => {
    if (enabled) tick();
  }, [enabled, tick]);
  function toggle() {
    if (!enabled) tick();
    setEnabled(!enabled);
    try {
      localStorage.setItem(preferenceKey, enabled ? 'off' : 'on');
    } catch {
      /* The preference still works for this session. */
    }
  }

  return { enabled, click, toggle };
}
