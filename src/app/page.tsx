"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import ChromeHeart from "@/components/ChromeHeart";
import Landmass from "@/components/Landmass";
import { Reveal, ScrollProgress, NextButton, Ripples } from "@/components/Story";
import ScanUpload from "@/components/ScanUpload";
import {
  SIGNS, LISTEN_TIMES, MONTHS, JOIN_YEARS, countryOptions,
  emptyCard, toStored, fromStored, type Card,
  emptyShared, sharedFromStored, type Shared,
} from "@/lib/traits";

type Match = {
  match_id: number; score: number; matched_at: string;
  display_name: string; contact: string; city: string; country: string;
};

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

  const searching = count ?? 0;

  // Returning user with a match: show a pill on the first screen that jumps to it.
  const [matchCount, setMatchCount] = useState(0);
  useEffect(() => {
    if (!session) return;
    supabase.rpc("my_matches").then(({ data }) => setMatchCount(Array.isArray(data) ? data.length : 0));
  }, [session]);

  return (
    <main>
      <ScrollProgress />
      {session && matchCount > 0 && (
        <button onClick={() => document.getElementById("p4")?.scrollIntoView({ behavior: "smooth" })}
          className="btn fixed left-1/2 top-5 z-40 -translate-x-1/2 shadow-lg">
          You found your twin →
        </button>
      )}

      {/* 1 — hero */}
      <section className="panel" style={{ ["--accent" as string]: "#d4f56a" }}>
        <Landmass />
        <Reveal><ChromeHeart className="heart3d" /></Reveal>
        <Reveal delay={150}>
          <h1 className="headline mt-4 text-[2.6rem] md:text-7xl">Don&apos;t panic.<br />Your twin is real.</h1>
        </Reveal>
        <Reveal delay={300}><p className="mt-5 text-xl">Now let&apos;s actually find them.</p></Reveal>
        <NextButton to="p2" />
      </section>

      {/* 2 — the big number */}
      <section id="p2" className="panel" style={{ ["--accent" as string]: "#4cc6c9" }}>
        <div className="edge-glow tl" /><div className="edge-glow br" />
        <Reveal><p className="headline text-3xl md:text-4xl">{searching > 0 ? "Right now" : "You got"}</p></Reveal>
        <Reveal delay={150}><p className="mega my-6">{searching > 0 ? searching.toLocaleString() : "1"}</p></Reveal>
        <Reveal delay={300}>
          <p className="headline text-3xl md:text-5xl">{searching > 0 ? "people searching" : "audio twin"}</p>
          <p className="mx-auto mt-5 max-w-sm text-lg">
            {searching > 0 ? "One of them could be yours." : "And zero ways to say hi. Until now."}
          </p>
        </Reveal>
        <NextButton to="p3" />
      </section>

      {/* 3 — how it works */}
      <section id="p3" className="panel" style={{ ["--accent" as string]: "#a3a0f5" }}>
        <div className="edge-glow violet tl" /><div className="edge-glow violet br" />
        <Reveal><h2 className="headline text-[2.4rem] md:text-6xl">Same card.<br />Different sides.</h2></Reveal>
        <Reveal delay={120}><p className="mt-4 text-lg">Here&apos;s how we connect you.</p></Reveal>
        <div className="mt-12 grid w-full max-w-3xl gap-4 md:grid-cols-3">
          {[
            ["01", "Copy your card", "Your twin's city, age, sign, listening time, join date."],
            ["02", "Add how you connect", "The two artists, the count, the genre. Your twin sees the exact same screen."],
            ["03", "Get the ping", "When their card points to you and yours points to them, you both get each other's contact."],
          ].map(([n, t, d], i) => (
            <Reveal key={n} delay={200 + i * 150}>
              <div className="glass h-full p-6 text-left" style={{ borderColor: "rgba(163,160,245,.25)" }}>
                <p className="headline text-4xl opacity-60">{n}</p>
                <p className="headline mt-3 text-xl">{t}</p>
                <p className="mt-2 text-sm opacity-80">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <NextButton to="p4" />
      </section>

      {/* 4 — sign in / your card */}
      <section id="p4" className="panel !justify-start" style={{ ["--accent" as string]: "#d4f56a" }}>
        <Ripples side="top" />
        <div className="mt-[18vh] w-full max-w-3xl">
          <Reveal>
            <h2 className="headline mb-3 text-[2.4rem] md:text-6xl">Find your twin</h2>
            <p className="mb-10 text-lg text-lime/80">Takes two minutes. Have your recap open.</p>
          </Reveal>
          <Reveal delay={150}>
            <div className="text-left">{!ready ? null : session ? <Dashboard session={session} /> : <SignIn />}</div>
          </Reveal>
        </div>
        <footer className="mt-20 pb-10 text-center text-xs text-lime/40">
          Fan-made. Not affiliated with any music streaming service.<br />
          18+ only. Your contact info is only ever shown to a 100% match.<br />
          <Link href="/privacy" className="underline">Privacy</Link>
        </footer>
      </section>
    </main>
  );
}

// The code box only works once sign-in emails include the code (needs custom SMTP, see supabase/config.jsonc).
const EMAIL_CODE = process.env.NEXT_PUBLIC_EMAIL_CODE === "1";

// TikTok / Instagram / Facebook in-app browsers: the emailed link opens in Safari/Chrome instead.
function useInAppBrowser() {
  const [inApp, setInApp] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      setInApp(/TikTok|musical_ly|Bytedance|Instagram|FBAN|FBAV|Snapchat/i.test(navigator.userAgent)));
    return () => cancelAnimationFrame(id);
  }, []);
  return inApp;
}

function SignIn() {
  const inApp = useInAppBrowser();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(), options: { emailRedirectTo: window.location.origin },
    });
    setBusy(false);
    if (error) setError(error.message); else setSent(true);
  }

  // Typing the code keeps people in the same browser (e.g. TikTok's in-app browser),
  // where tapping the emailed link would open Safari instead.
  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    setBusy(false);
    if (error) setError("That code didn't work. Check it, or send a new one.");
  }

  if (sent && !EMAIL_CODE)
    return (
      <div className="glass mx-auto max-w-lg p-8 text-center">
        <p className="display text-2xl font-extrabold">Check your inbox.</p>
        <p className="mt-2 text-lime/70">We sent a sign-in link to {email}. Open it on this device.</p>
        <button type="button" onClick={() => setSent(false)} className="mt-4 text-xs text-lime/50 underline">
          Use a different email
        </button>
      </div>
    );

  if (sent)
    return (
      <form onSubmit={verify} className="glass mx-auto max-w-lg p-6 text-center">
        <p className="display text-2xl font-extrabold">Check your inbox.</p>
        <p className="mt-2 text-lime/70">We sent a code to {email}. Type it here, or tap the link in the email.</p>
        <input inputMode="numeric" autoComplete="one-time-code" required value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
          placeholder="12345678" className="input mt-5 text-center text-2xl tracking-[0.3em]" />
        <button className="btn mt-4 w-full" disabled={busy || code.length < 6}>{busy ? "Checking…" : "Sign in"}</button>
        {error && <p className="mt-3 text-sm text-coral">{error}</p>}
        <button type="button" onClick={() => { setSent(false); setCode(""); setError(""); }}
          className="mt-4 text-xs text-lime/50 underline">Use a different email / send a new code</button>
      </form>
    );

  return (
    <div className="mx-auto max-w-lg">
    {inApp && !EMAIL_CODE && (
      <p className="mb-4 rounded-2xl bg-teal/15 p-4 text-center text-sm text-teal">
        Opened from TikTok or Instagram? Tap <strong>•••</strong> and choose <strong>Open in browser</strong> first,
        so the sign-in link brings you back here.
      </p>
    )}
    <form onSubmit={sendCode} className="glass flex flex-col gap-3 p-6 sm:flex-row">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder="your email" className="input flex-1" />
      <button className="btn" disabled={busy}>{busy ? "Sending…" : "Start"}</button>
      {error && <p className="text-sm text-coral">{error}</p>}
    </form>
    </div>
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
  const [hasProfile, setHasProfile] = useState(false);

  const loadMatches = useCallback(async () => {
    const { data } = await supabase.rpc("my_matches");
    setMatches((data as Match[]) ?? []);
  }, []);

  useEffect(() => {
    supabase.from("profiles").select("display_name, contact, me, twin, shared").eq("user_id", userId).maybeSingle()
      .then(({ data }) => {
        if (!data) return;
        setHasProfile(true);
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
    setHasProfile(true);
    setStatus("Saved. We checked everyone, and we'll keep checking as new people join.");
    loadMatches();
    document.getElementById("p4")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="space-y-10">
      {(newMatch || matches.length > 0) && (
        <section className="glass border-lime p-8 text-center">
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
                <ReportButton matchId={m.match_id} onDone={loadMatches} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hasProfile && matches.length === 0 && !newMatch && <Waiting />}

      <form onSubmit={save} className="space-y-6">
        <ScanUpload countries={countries} onResult={(t, sh) => {
          setTwin((prev) => ({ ...prev, ...t }));
          setShared((prev) => ({ ...prev, ...sh }));
        }} />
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
            {saving ? "Searching…" : hasProfile ? "Update my card" : "Find my twin"}
          </button>
          {status && <p className="text-center text-sm text-lime/70">{status}</p>}
        </div>
      </form>

      <div className="flex flex-col items-center gap-3 text-center">
        <button onClick={() => supabase.auth.signOut()} className="text-sm text-lime/40 underline">Sign out</button>
        <DeleteAccount />
      </div>
    </div>
  );
}

function Waiting() {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.origin;
    const text = "Got an audio twin in your recap? Find them here:";
    if (navigator.share) {
      try { await navigator.share({ title: "TwinMatch", text, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
    }
  }
  return (
    <section className="glass p-7 text-center">
      <p className="display text-sm font-semibold text-teal">You&apos;re on the map</p>
      <h3 className="display mt-1 text-3xl font-extrabold">Your twin hasn&apos;t landed yet.</h3>
      <p className="mx-auto mt-3 max-w-md text-lime/75">
        We check every new card against yours, forever. <strong>Bookmark this page and check back</strong>.
        A match shows up right here the moment it happens.
      </p>
      <button onClick={share} className="btn mt-6">{copied ? "Link copied" : "Share so your twin sees it"}</button>
    </section>
  );
}

function ReportButton({ matchId, onDone }: { matchId: number; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit() {
    setBusy(true);
    setError("");
    const { error } = await supabase.rpc("report_match", { p_match_id: matchId, p_reason: reason });
    setBusy(false);
    if (error) return setError("Couldn't send that. Try again.");
    onDone();
  }
  if (!open)
    return <button onClick={() => setOpen(true)} className="mt-3 text-xs text-lime/40 underline">Report &amp; block</button>;
  return (
    <div className="mt-4 space-y-2 text-left">
      <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={2}
        placeholder="What happened? (optional)" className="input text-sm" />
      <div className="flex gap-3">
        <button onClick={submit} disabled={busy} className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-ink">
          {busy ? "Sending…" : "Report & block"}
        </button>
        <button onClick={() => setOpen(false)} className="text-sm text-lime/50">Cancel</button>
      </div>
      <p className="text-xs text-lime/40">They&apos;ll disappear from your matches and can never match with you again.</p>
      {error && <p className="text-xs text-coral">{error}</p>}
    </div>
  );
}

function DeleteAccount() {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function del() {
    setBusy(true);
    const { error } = await supabase.rpc("delete_my_account");
    if (error) { setBusy(false); return setError("Couldn't delete. Try again."); }
    await supabase.auth.signOut();
  }
  if (!confirming)
    return <button onClick={() => setConfirming(true)} className="text-xs text-lime/30 underline">Delete my profile</button>;
  return (
    <div className="glass max-w-sm p-5">
      <p className="text-sm">This permanently deletes your card, contact info and matches. It can&apos;t be undone.</p>
      <div className="mt-3 flex justify-center gap-3">
        <button onClick={del} disabled={busy} className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-ink">
          {busy ? "Deleting…" : "Delete forever"}
        </button>
        <button onClick={() => setConfirming(false)} className="text-sm text-lime/50">Keep it</button>
      </div>
      {error && <p className="mt-2 text-xs text-coral">{error}</p>}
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
