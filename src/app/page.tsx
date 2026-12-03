"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import {
  SIGNS, LISTEN_TIMES, MONTHS, JOIN_YEARS, countryOptions,
  emptyCard, toStored, fromStored, type Card,
  emptyShared, sharedFromStored, type Shared,
} from "@/lib/traits";

type Match = {
  match_id: number; score: number; matched_at: string;
  display_name: string; contact: string; city: string; country: string;
};

function TwinRing({ size = "9rem" }: { size?: string }) {
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <div className="flex h-full w-full items-center justify-center rounded-full bg-ink">
        <svg viewBox="0 0 100 60" className="w-2/3" aria-hidden>
          <circle cx="36" cy="30" r="22" fill="none" stroke="#d4f56a" strokeWidth="3" />
          <circle cx="64" cy="30" r="22" fill="none" stroke="#a99cff" strokeWidth="3" />
          <path d="M43 30 Q50 18 57 30 Q50 42 43 30" fill="#5fe3d0" opacity=".8" />
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    supabase.rpc("twin_count").then(({ data }) => typeof data === "number" && setCount(data));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 pb-24 pt-16">
      <header className="mb-14 flex flex-col items-center text-center">
        <TwinRing />
        <p className="display mt-10 text-lg font-semibold md:text-xl">Okay, breathe.</p>
        <h1 className="display mt-3 text-5xl font-extrabold leading-[0.95] md:text-7xl">
          Your twin is<br />real. Go find them.
        </h1>
        <p className="mt-6 max-w-md text-lg text-lime/80">
          Your recap gave you a soulmate and no way to say hi. Drop in what your card says.
          When your twin does the same, you both get the ping.
        </p>
        {count !== null && count > 0 && (
          <p className="display mt-6 text-sm font-semibold text-teal">{count.toLocaleString()} people searching</p>
        )}
      </header>

      {!ready ? null : session ? <Dashboard session={session} /> : <SignIn />}

      <footer className="mt-20 text-center text-xs text-lime/40">
        Fan-made. Not affiliated with any music streaming service.<br />
        18+ only. Your contact info is only ever shown to a 100% match.
      </footer>
    </main>
  );
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const { error } = await supabase.auth.signInWithOtp({
      email, options: { emailRedirectTo: window.location.origin },
    });
    if (error) setError(error.message); else setSent(true);
  }

  if (sent)
    return (
      <div className="glass p-8 text-center">
        <p className="display text-2xl font-extrabold">Check your inbox.</p>
        <p className="mt-2 text-lime/70">We sent a sign-in link to {email}.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="glass mx-auto flex max-w-lg flex-col gap-3 p-6 sm:flex-row">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="your email" className="input flex-1" />
      <button className="btn">Start</button>
      {error && <p className="text-sm text-coral">{error}</p>}
    </form>
  );
}

function CardForm({ title, subtitle, card, onChange, self, countries }: {
  title: string; subtitle: string; card: Card; onChange: (c: Card) => void; self?: boolean;
  countries: { code: string; name: string }[];
}) {
  const set = (k: keyof Card) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    onChange({ ...card, [k]: e.target.value });

  return (
    <div className="glass p-6">
      <h3 className="display text-xl font-extrabold">{title}</h3>
      <p className="mb-5 text-sm text-lime/60">{subtitle}</p>
      <div className="grid grid-cols-2 gap-4">
        <Field label={self ? "Country" : "Country"}>
          <select required value={card.country} onChange={set("country")} className="input">
            <option value="">Select</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
        </Field>
        <Field label={self ? "Nearest city" : "Close to (city)"}>
          <input value={card.city} onChange={set("city")} className="input"
            placeholder={self ? "e.g. Pretoria" : "e.g. Centurion"} />
        </Field>
        <Field label="Age">
          <input required type="number" min={self ? 18 : 13} max={100} value={card.age}
            onChange={set("age")} className="input" placeholder="18" />
        </Field>
        <Field label="Star sign">
          <select required value={card.sign} onChange={set("sign")} className="input">
            <option value="">Select</option>
            {SIGNS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Usually listens">
          <select required value={card.listens} onChange={set("listens")} className="input">
            <option value="">Select</option>
            {LISTEN_TIMES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Joined">
          <div className="flex gap-2">
            <select required value={card.joinedMonth} onChange={set("joinedMonth")} className="input">
              <option value="">Month</option>
              {MONTHS.map((m) => <option key={m}>{m}</option>)}
            </select>
            <select required value={card.joinedYear} onChange={set("joinedYear")} className="input">
              <option value="">Year</option>
              {JOIN_YEARS.map((y) => <option key={y}>{y}</option>)}
            </select>
          </div>
        </Field>
      </div>
    </div>
  );
}

function Dashboard({ session }: { session: Session }) {
  const userId = session.user.id;
  const countries = useMemo(() => countryOptions(), []);
  const countryName = useCallback(
    (code: string) => countries.find((c) => c.code === code)?.name ?? code, [countries]);

  const [displayName, setDisplayName] = useState("");
  const [contact, setContact] = useState("");
  const [twin, setTwin] = useState<Card>(emptyCard());
  const [me, setMe] = useState<Card>(emptyCard());
  const [shared, setShared] = useState<Shared>(emptyShared());
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [matches, setMatches] = useState<Match[]>([]);
  const [newMatch, setNewMatch] = useState(false);

  const loadMatches = useCallback(async () => {
    const { data } = await supabase.rpc("my_matches");
    setMatches((data as Match[]) ?? []);
  }, []);

  useEffect(() => {
    supabase.from("profiles").select("display_name, contact, me, twin, shared").eq("user_id", userId).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setDisplayName(data.display_name);
        setContact(data.contact);
        setMe(fromStored(data.me));
        setTwin(fromStored(data.twin));
        setShared(sharedFromStored(data.shared));
      });
    supabase.rpc("my_matches").then(({ data }) => setMatches((data as Match[]) ?? []));

    const channel = supabase.channel("my-matches")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "matches" }, () => {
        setNewMatch(true);
        loadMatches();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [userId, loadMatches]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (Number(me.age) < 18) return setStatus("TwinMatch is 18+ only.");
    setSaving(true);
    setStatus("");
    const { error } = await supabase.from("profiles").upsert({
      user_id: userId,
      display_name: displayName.trim(),
      contact: contact.trim(),
      me: toStored(me),
      twin: toStored(twin),
      shared: { ...shared, artist1: shared.artist1.trim(), artist2: shared.artist2.trim(), genre: shared.genre.trim() },
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) return setStatus(error.message);
    setStatus("You're in. We checked everyone, and we'll keep checking as new people join.");
    loadMatches();
  }

  return (
    <div className="space-y-10">
      {(newMatch || matches.length > 0) && (
        <section className="glass border-lime p-8 text-center">
          <div className="flex justify-center"><TwinRing size="6rem" /></div>
          <p className="display mt-6 text-sm font-semibold text-teal">
            {newMatch ? "It just happened." : "Found."}
          </p>
          <h2 className="display mt-1 text-4xl font-extrabold">You found your twin.</h2>
          <ul className="mt-8 space-y-4">
            {matches.map((m) => (
              <li key={m.match_id} className="rounded-2xl bg-black/40 p-5">
                <p className="display text-2xl font-extrabold">{m.display_name}</p>
                <p className="text-lime/60">
                  {m.city ? `${m.city}, ` : ""}{countryName(m.country)} · {Math.round(m.score * 100)}% match
                </p>
                <p className="mt-3 font-semibold text-white">Say hi → {m.contact}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <form onSubmit={save} className="space-y-6">
        <CardForm title="Your card says" subtitle="Copy it straight from your Audio Twin screen."
          card={twin} onChange={setTwin} countries={countries} />
        <SharedForm shared={shared} onChange={setShared} />
        <CardForm self title="About you" subtitle="So your twin's card can find you back."
          card={me} onChange={setMe} countries={countries} />

        <div className="glass grid gap-4 p-6 sm:grid-cols-2">
          <Field label="Your name">
            <input required value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="input" />
          </Field>
          <Field label="How your twin reaches you" hint="Only shown to a 100% match">
            <input required value={contact} onChange={(e) => setContact(e.target.value)}
              placeholder="@yourinsta" className="input" />
          </Field>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button className="btn display text-lg" disabled={saving}>
            {saving ? "Searching…" : "Find my twin"}
          </button>
          {status && <p className="text-center text-sm text-lime/70">{status}</p>}
          {!matches.length && status.startsWith("You're in") && (
            <p className="text-center text-sm text-lime/50">No twin yet. Keep this tab open or check back later.</p>
          )}
        </div>
      </form>

      <div className="text-center">
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-lime/40 underline">Sign out</button>
      </div>
    </div>
  );
}

function SharedForm({ shared, onChange }: { shared: Shared; onChange: (s: Shared) => void }) {
  const set = (k: keyof Shared) => (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange({ ...shared, [k]: e.target.value });
  return (
    <div className="glass p-6">
      <h3 className="display text-xl font-extrabold">How you&apos;re connected</h3>
      <p className="mb-5 text-sm text-lime/60">
        The next screen. Your twin sees the exact same one, so type it exactly as shown.
      </p>
      <p className="mb-4 text-lime/80">
        You two hop from{" "}
        <input required value={shared.artist1} onChange={set("artist1")} placeholder="artist"
          className="input inline-block w-36 py-1" />{" "}
        to{" "}
        <input required value={shared.artist2} onChange={set("artist2")} placeholder="artist"
          className="input inline-block w-36 py-1" />
      </p>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Top artists in common">
          <input required type="number" min={0} max={100} value={shared.artist_count}
            onChange={set("artist_count")} placeholder="15" className="input" />
        </Field>
        <Field label="Shared top genre">
          <input required value={shared.genre} onChange={set("genre")} placeholder="Pop Rap" className="input" />
        </Field>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wider text-lime/70">{label}</span>
      {hint && <span className="ml-2 text-xs text-lime/40">{hint}</span>}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
