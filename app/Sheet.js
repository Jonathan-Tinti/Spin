"use client";
import { useLayoutEffect, useRef } from "react";
import { fmt, span } from "../lib/songs";

export default function Sheet({ title, songs }) {
  const box = useRef(null), inner = useRef(null), warn = useRef(null);
  useLayoutEffect(() => {
    const fit = () => {
      const el = inner.current;
      let ok = false;
      for (const [cols, max, min] of [[1, 16, 11], [2, 14, 6]]) {
        el.style.columnCount = cols;
        for (let f = max; f >= min && !ok; f -= 0.5) {
          el.style.fontSize = `${f}px`;
          ok = el.offsetHeight <= box.current.clientHeight;
        }
        if (ok) break;
      }
      warn.current.hidden = ok;
    };
    fit();
    document.fonts.ready.then(() => inner.current && fit());
  }, [title, songs]);

  return (
    <div className="preview">
      <p ref={warn} className="noprint" hidden>Too long for one page. Remove a song or some cues.</p>
      <div className="sheet" ref={box}>
        <div className="inner" ref={inner}>
          <h3><span>{title || "Spin playlist"}</span><span>{fmt(songs.reduce((t, s) => t + s.length_sec, 0))}</span></h3>
          {songs.map((s) => (
            <div className="song" key={s.id}>
              <div className="top"><span>{s.name}</span><span>{fmt(s.length_sec)}</span></div>
              <div className="cues">{s.cues.map((c, i) => <span key={i}>{c.s} {c.n} <b>{span(c)}</b></span>)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
