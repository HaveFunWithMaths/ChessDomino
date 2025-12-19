// Web Audio API hook for "thock" sound on domino placement

import { useCallback, useRef } from 'react';

export function useAudio() {
    const audioContextRef = useRef<AudioContext | null>(null);

    const playThock = useCallback(() => {
        // Create audio context on first use (needed for autoplay policy)
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        }

        const ctx = audioContextRef.current;
        const currentTime = ctx.currentTime;

        // Create oscillator for the main "thock" tone
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();
        const filterNode = ctx.createBiquadFilter();

        // Low frequency for a deep, satisfying thock
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(80, currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(40, currentTime + 0.15);

        // Quick attack, medium decay
        gainNode.gain.setValueAtTime(0, currentTime);
        gainNode.gain.linearRampToValueAtTime(0.5, currentTime + 0.01);
        gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.2);

        // Low-pass filter for warmth
        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(150, currentTime);

        // Connect the chain
        oscillator.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(ctx.destination);

        // Add a subtle click/impact layer
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();

        clickOsc.type = 'square';
        clickOsc.frequency.setValueAtTime(200, currentTime);
        clickOsc.frequency.exponentialRampToValueAtTime(60, currentTime + 0.03);

        clickGain.gain.setValueAtTime(0.3, currentTime);
        clickGain.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.05);

        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);

        // Play
        oscillator.start(currentTime);
        oscillator.stop(currentTime + 0.3);
        clickOsc.start(currentTime);
        clickOsc.stop(currentTime + 0.1);
    }, []);

    const playError = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        }

        const ctx = audioContextRef.current;
        const currentTime = ctx.currentTime;

        // Higher pitched, short "buzz" for errors
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(200, currentTime);
        oscillator.frequency.linearRampToValueAtTime(100, currentTime + 0.1);

        gainNode.gain.setValueAtTime(0.15, currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, currentTime + 0.12);

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(currentTime);
        oscillator.stop(currentTime + 0.15);
    }, []);

    const playReveal = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        }

        const ctx = audioContextRef.current;
        const currentTime = ctx.currentTime;

        // Ascending tones for the reveal moment
        const notes = [220, 277.18, 329.63, 440]; // A3, C#4, E4, A4

        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, currentTime + i * 0.15);

            gain.gain.setValueAtTime(0, currentTime + i * 0.15);
            gain.gain.linearRampToValueAtTime(0.2, currentTime + i * 0.15 + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.01, currentTime + i * 0.15 + 0.3);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(currentTime + i * 0.15);
            osc.stop(currentTime + i * 0.15 + 0.4);
        });
    }, []);

    return { playThock, playError, playReveal };
}
