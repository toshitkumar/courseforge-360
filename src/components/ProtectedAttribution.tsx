'use client';

import React, { useEffect, useRef } from 'react';
import { getVerifiedAttribution } from '@/utils/attributionGuard';

interface ProtectedAttributionProps {
  variant?: 'top' | 'bottom' | 'certificate';
}

export default function ProtectedAttribution({ variant = 'top' }: ProtectedAttributionProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const text = getVerifiedAttribution();

    let shadow = (host as unknown as { __cfShadow?: ShadowRoot }).__cfShadow;
    if (!shadow) {
      shadow = host.attachShadow({ mode: 'closed' });
      (host as unknown as { __cfShadow?: ShadowRoot }).__cfShadow = shadow;
    }

    const paint = () => {
      if (!shadow) return;
      shadow.innerHTML = '';
      const style = document.createElement('style');
      if (variant === 'certificate') {
        style.textContent = `
          .seal { font-family: "Segoe UI", Arial, sans-serif; font-size: 11px; font-weight: 700; color: #1E293B; letter-spacing: 0.06em; text-transform: uppercase; }
          .dot { color: #FF8400; margin-right: 5px; }
        `;
      } else {
        style.textContent = `
          .bar {
            display: flex; align-items: center; justify-content: space-between;
            padding: 4px 14px; font-family: "Segoe UI", Arial, sans-serif;
            font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em;
            text-transform: uppercase; color: #F8FAFC;
            background: linear-gradient(90deg, #090D16 0%, #16263E 50%, #090D16 100%);
            border-${variant === 'top' ? 'bottom' : 'top'}: 1.5px solid #FF8400;
            user-select: none;
          }
          .left { display: flex; align-items: center; gap: 6px; }
          .gem { color: #FF8400; }
          .right { color: #94A3B8; font-size: 9.5px; letter-spacing: 0.1em; }
        `;
      }
      shadow.appendChild(style);

      if (variant === 'certificate') {
        const span = document.createElement('div');
        span.className = 'seal';
        span.innerHTML = `<span class="dot">&#9670;</span>${text}`;
        shadow.appendChild(span);
      } else {
        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.innerHTML = `<span class="left"><span class="gem">&#9670;</span>${text}</span><span class="right">CourseForge 360 • SCORM / xAPI Suite</span>`;
        shadow.appendChild(bar);
      }
    };

    paint();
    const obs = new MutationObserver(() => {
      if (!shadow || shadow.childElementCount < 2) paint();
    });
    obs.observe(shadow, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [variant]);

  return <div ref={hostRef} className="shrink-0" />;
}
