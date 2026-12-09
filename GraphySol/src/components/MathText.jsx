// src/components/MathText.jsx
import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function MathText({ latex, block = false }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(latex, containerRef.current, {
        throwOnError: false,
        displayMode: block
      });
    }
  }, [latex, block]);

  return <span ref={containerRef} />;
}