'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useSound() {
  const [enabled, setEnabled] = useState(false);
  const context = useRef<AudioContext | null>(null);
  const play = useCallback(() => {
    if (!enabled || !context.current) return;
    const ctx = context.current;
    void ctx.resume();
    const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
    oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(165, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(82.5, ctx.currentTime + .3);
    gain.gain.setValueAtTime(.035, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .45);
    oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(); oscillator.stop(ctx.currentTime + .5);
  }, [enabled]);
  const toggle = () => { if (!context.current) context.current = new AudioContext(); setEnabled(v => !v); };
  useEffect(() => () => { void context.current?.close(); }, []);
  return { enabled, toggle, play };
}
