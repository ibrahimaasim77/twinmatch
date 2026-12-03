import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy · TwinMatch" };

const sections: [string, React.ReactNode][] = [
  ["What we collect", <>
    No email or sign-up. We store the details you copy from your Audio Twin card, the same details about yourself
    (country, nearest city, age, star sign, listening time, join date, the artists and genre you share), a display
    name, and the contact handle you choose.
  </>],
  ["Screenshots", <>If you use &quot;Upload screenshots&quot;, they&apos;re read on your own device to fill in the form. The images are never uploaded or stored.</>],
  ["Your account", <>When you save your card we create an anonymous account tied to this browser, so you can come back and check for your twin. Clearing your browser data or switching browsers means starting over.</>],
  ["Why", <>Only to find the one person whose card matches yours. We don&apos;t sell or share your data, run ads, or use it for anything else.</>],
  ["Who sees what", <>
    Nobody can browse profiles. Your name, contact handle and city are shown <strong>only</strong> to someone whose card
    matches yours 100% in both directions. Everything else stays private.
  </>],
  ["Where it lives", <>Your data is stored with our database provider, Supabase, on servers in the United States. The site is hosted by Vercel.</>],
  ["Visit stats", <>We count page visits with Vercel Web Analytics, which doesn&apos;t use cookies or follow you around other sites.</>],
  ["Report & block", <>If a match makes you uncomfortable, use &quot;Report &amp; block&quot;. They disappear from your matches and can never match with you again.</>],
  ["Deleting your data", <>
    On the same browser you used, tap &quot;Delete my profile&quot; at the bottom of the page. It permanently removes your account, card,
    contact info and matches straight away.
  </>],
  ["Age", <>TwinMatch is for people 18 and over.</>],
  ["Not affiliated", <>TwinMatch is a fan-made project and isn&apos;t affiliated with, endorsed by, or connected to any music streaming service.</>],
];

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-20 text-lime">
      <Link href="/" className="text-sm text-lime/60 underline">← Back</Link>
      <h1 className="headline mt-8 text-5xl">Privacy</h1>
      <p className="mt-4 text-lime/70">The short version: we only use your info to find your twin, and only your twin ever sees how to reach you.</p>
      <div className="mt-12 space-y-9">
        {sections.map(([h, body]) => (
          <section key={h}>
            <h2 className="headline text-2xl">{h}</h2>
            <p className="mt-2 leading-relaxed text-lime/80">{body}</p>
          </section>
        ))}
      </div>
      <p className="mt-16 text-xs text-lime/40">Last updated December 2026.</p>
    </main>
  );
}
