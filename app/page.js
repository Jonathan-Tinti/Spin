"use client";
import { useEffect, useState } from "react";
import { supabase, fmt } from "../lib/songs";
import SongForm from "./SongForm";
import Sheet from "./Sheet";

export default function Home() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [library, setLibrary] = useState([]);
  const [ids, setIds] = useState([]);
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState(null);
  const [formKey, setFormKey] = useState(0);
  const [find, setFind] = useState("");
  const [msg, setMsg] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem("draft"));
      if (d) { setIds(d.ids); setTitle(d.title); }
    } catch {}
    setReady(true);
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => { if (ready) localStorage.setItem("draft", JSON.stringify({ ids, title })); }, [ready, ids, title]);

  async function load() {
    const { data, error } = await supabase.from("songs").select("*").order("name");
    if (error) setMsg(error.message); else setLibrary(data);
  }
  useEffect(() => { if (user) load(); }, [user?.id]);

  const songs = ids.map((id) => library.find((s) => s.id === id)).filter(Boolean);
  const open = (song) => { setEditing(song); setFormKey((k) => k + 1); };

  async function save(values) {
    const mine = editing && editing.owner === user.id;
    const q = mine ? supabase.from("songs").update(values).eq("id", editing.id) : supabase.from("songs").insert(values);
    const { data, error } = await q.select().single();
    if (error) return error.message;
    await load();
    setIds((list) => list.includes(data.id) ? list
      : editing && list.includes(editing.id) ? list.map((x) => (x === editing.id ? data.id : x))
      : [...list, data.id]);
    open(null);
  }

  async function remove(song) {
    if (!confirm(`Delete "${song.name}" from the library?`)) return;
    const { error } = await supabase.from("songs").delete().eq("id", song.id);
    if (error) return setMsg(error.message);
    setIds((list) => list.filter((x) => x !== song.id));
    load();
  }

  function shift(i, by) {
    const next = songs.map((s) => s.id);
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setIds(next);
  }

  async function signIn(e) {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin } });
    setMsg(error ? error.message : "Check your email for the sign-in link.");
  }

  if (!user) return (
    <main><form onSubmit={signIn}>
      <h1>Spin playlist builder</h1>
      <input type="email" required placeholder="Email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <button>Email me a sign-in link</button>
      <p role="status">{msg}</p>
    </form></main>
  );

  return (
    <div>
      <h1>Spin playlist builder</h1>
      <main>
        <div className="noprint">
          
          <SongForm key={formKey} song={editing} onSave={save} onCancel={() => open(null)} />
          <section>
            <h2>Import a saved song</h2>
            <input aria-label="Search songs" placeholder="Search saved songs" value={find} onChange={(e) => setFind(e.target.value)} />
            <ul>{library.filter((s) => s.name.toLowerCase().includes(find.toLowerCase())).map((s) => (
              <li key={s.id}>
                <span>{s.name} ({fmt(s.length_sec)})</span>
                <button disabled={ids.includes(s.id)} onClick={() => setIds([...ids, s.id])}>Import</button>
                <button onClick={() => open(s)}>{s.owner === user.id ? "Edit" : "Copy"}</button>
                {s.owner === user.id && <button onClick={() => remove(s)}>Delete</button>}
              </li>
            ))}</ul>
            <p role="status">{msg}</p>
          </section>
        </div>
        <div>
          <section className="noprint">
            <h2>Playlist</h2>
            <input aria-label="Playlist name" placeholder="Playlist name" value={title} onChange={(e) => setTitle(e.target.value)} />
            <ul>{songs.map((s, i) => (
              <li key={s.id}>
                <span>{i + 1}. {s.name}</span>
                <button disabled={i === 0} onClick={() => shift(i, -1)}>Up</button>
                <button disabled={i === songs.length - 1} onClick={() => shift(i, 1)}>Down</button>
                <button onClick={() => setIds(ids.filter((x) => x !== s.id))}>Remove</button>
              </li>
            ))}</ul>
            <button onClick={() => window.print()}>Print</button>
          </section>
          <h2>Print Preview</h2>
          <Sheet title={title} songs={songs} />
        </div>
      </main>
    </div>
  );
}
