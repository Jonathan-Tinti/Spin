"use client";
import { useState } from "react";
import { MOVES, secs, fmt, span } from "../lib/songs";

export default function SongForm({ song, onSave, onCancel }) {
  const [name, setName] = useState(song?.name ?? "");
  const [len, setLen] = useState(song ? fmt(song.length_sec) : "");
  const [cues, setCues] = useState(song?.cues ?? []);
  const [move, setMove] = useState(0);
  const [custom, setCustom] = useState({ s: "", n: "" });
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [msg, setMsg] = useState("");

  function addCue() {
    const start = secs(a), end = b.trim() ? secs(b) : null, total = secs(len);
    const [s, n] = move === -1 ? [custom.s.trim(), custom.n.trim()] : MOVES[move];
    if (!s || !n) return setMsg("Enter a symbol and a move name.");
    if (start == null || (b.trim() && end == null)) return setMsg("Write times as minutes:seconds, like 1:05.");
    if (end != null && end <= start) return setMsg("The end time needs to be after the start.");
    if (total != null && (end ?? start) > total) return setMsg("That cue runs past the end of the song.");
    setCues([...cues, { s, n, a: start, b: end }].sort((x, y) => x.a - y.a));
    setA(""); setB(""); setMsg("");
  }

  async function save() {
    const length_sec = secs(len);
    if (!name.trim() || !length_sec) return setMsg("Add a song name and a length like 3:45.");
    if (cues.some((c) => (c.b ?? c.a) > length_sec)) return setMsg("A cue runs past the end of the song.");
    const error = await onSave({ name: name.trim(), length_sec, cues });
    if (error) setMsg(error);
  }

  return (
    <section>
      <h2>{song ? "Edit song" : "New song"}</h2>
      <div className="row">
        <input aria-label="Song name" placeholder="Song name" value={name} onChange={(e) => setName(e.target.value)} />
        <input aria-label="Length" placeholder="3:45" className="t" value={len} onChange={(e) => setLen(e.target.value)} />
      </div>
      <div className="row">
        <select aria-label="Move" value={move} onChange={(e) => setMove(+e.target.value)}>
          {MOVES.map(([s, n], i) => <option key={n} value={i}>{s} {n}</option>)}
          <option value={-1}>Custom symbol</option>
        </select>
        {move === -1 && <>
          <input aria-label="Symbol" placeholder="Symbol" className="t" maxLength={3} value={custom.s} onChange={(e) => setCustom({ ...custom, s: e.target.value })} />
          <input aria-label="Move name" placeholder="Move name" value={custom.n} onChange={(e) => setCustom({ ...custom, n: e.target.value })} />
        </>}
        <input aria-label="Start" placeholder="Start" className="t" value={a} onChange={(e) => setA(e.target.value)} />
        <input aria-label="End (optional)" placeholder="End" className="t" value={b} onChange={(e) => setB(e.target.value)} />
        <button onClick={addCue}>Add cue</button>
      </div>
      <ul>{cues.map((c, i) => (
        <li key={i}><span>{c.s} {c.n} {span(c)}</span><button onClick={() => setCues(cues.filter((_, j) => j !== i))}>Remove</button></li>
      ))}</ul>
      <div className="row">
        <button onClick={save}>Save song</button>
        <button onClick={onCancel}>Clear</button>
      </div>
      <p role="status">{msg}</p>
    </section>
  );
}
