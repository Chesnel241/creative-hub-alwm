'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { SceneIntro } from './scene-intro';

const LEGENDES = ['Esquisse et tracés', 'Pinceau et couleur', 'Les calques', 'Mise en volume', 'La Parole s’ouvre'];
const bouton: React.CSSProperties = { height: 44, padding: '0 16px', border: '1px solid rgba(244,239,230,.22)', borderRadius: 999, background: 'transparent', color: '#F4EFE6', fontSize: 14, fontWeight: 700, cursor: 'pointer' };

export default function Intro() {
  const els = useRef<Record<string, HTMLElement | null>>({});
  const scene = useRef<SceneIntro | null>(null);
  const [son, setSon] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const ref = (k: string) => (el: HTMLElement | null) => { els.current[k] = el; };

  useEffect(() => {
    let annule = false;
    const go = async () => {
      try { await Promise.all([document.fonts.load("800 44px 'Bricolage Grotesque'"), document.fonts.load("700 22px 'Plus Jakarta Sans'")]); } catch { /* police de secours */ }
      const { SceneIntro } = await import('./scene-intro');
      if (annule) return;
      const s = new SceneIntro(els.current, () => setNoGL(true));
      scene.current = s; s.start();
    };
    go();
    return () => { annule = true; scene.current?.dispose(); };
  }, []);

  return (
    <div style={{ position: 'relative', height: '100dvh', minHeight: 560, overflow: 'hidden', background: '#0F1214', color: '#F4EFE6' }}>
      <canvas ref={ref('cv')} role="img" aria-label="Une Bible se dessine trait par trait en 3D, ses calques se superposent, elle prend du volume puis s'ouvre" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
      <div ref={ref('flash')} aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(circle at 50% 42%, rgba(244,239,230,.95), rgba(244,239,230,0) 58%)', opacity: 0 }} />
      <header style={{ position: 'absolute', zIndex: 5, top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: '20px clamp(16px, 4vw, 32px)' }}>
        <strong className="titre" style={{ fontSize: 18 }}>Creative Hub</strong>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button style={bouton} aria-pressed={son} onClick={() => { const s = scene.current as unknown as { startSon(): void; stopSon(): void } | null; if (!s) return; if (son) s.stopSon(); else s.startSon(); setSon(!son); }}>{son ? 'Couper le son' : 'Activer le son'}</button>
          <button style={bouton} onClick={() => scene.current?.replay()}>Revoir</button>
          <Link href="/" style={{ ...bouton, border: 0, background: 'rgba(244,239,230,.1)', display: 'flex', alignItems: 'center', textDecoration: 'none' }}>Passer l&apos;intro →</Link>
        </div>
      </header>
      <div style={{ position: 'absolute', left: 32, bottom: 30, height: 24, minWidth: 280 }}>
        {LEGENDES.map((l, i) => (
          <span key={l} ref={ref(`c${i}`)} style={{ position: 'absolute', left: 0, bottom: 0, display: 'flex', gap: 10, fontSize: 14, fontWeight: 700, color: '#C9CDD1', whiteSpace: 'nowrap', opacity: 0 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#9ED3C8' }}>0{i + 1}</span>{l}
          </span>
        ))}
      </div>
      <div ref={ref('bar')} aria-hidden="true" style={{ position: 'absolute', left: 0, bottom: 0, height: 3, width: 0, background: '#1F6F66' }} />
      <div ref={ref('title')} style={{ position: 'absolute', left: 0, right: 0, bottom: '7%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, textAlign: 'center', padding: '0 20px', opacity: 0, pointerEvents: 'none' }}>
        <h1 className="titre" style={{ margin: 0, fontSize: 'clamp(40px, 7vw, 56px)', lineHeight: 1, fontWeight: 800 }}>Creative Hub</h1>
        <p style={{ margin: 0, fontSize: 17, color: '#C9CDD1' }}>La plateforme créative d&apos;Africa Life Word Mission</p>
        <Link href="/" className="btn btn-vert">Entrer sur la plateforme</Link>
      </div>
      {noGL && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Link href="/" className="btn btn-vert">Entrer sur Creative Hub →</Link></div>}
    </div>
  );
}
