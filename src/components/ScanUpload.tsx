"use client";

import { useState } from "react";
import { parseScan } from "@/lib/scan";
import type { Card, Shared } from "@/lib/traits";

// Reads Audio Twin screenshots on the device (no upload) and fills the form.
export default function ScanUpload({ countries, onResult }: {
  countries: { code: string; name: string }[];
  onResult: (twin: Partial<Card>, shared: Partial<Shared>) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function scan(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    setMsg("Getting the scanner ready…");
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      const twin: Partial<Card> = {};
      const shared: Partial<Shared> = {};
      let found = 0;
      const list = files.slice(0, 4);
      for (let i = 0; i < list.length; i++) {
        setMsg(list.length > 1 ? `Reading screenshot ${i + 1} of ${list.length}…` : "Reading your screenshot…");
        const { data } = await worker.recognize(list[i]);
        const r = parseScan(data.text, countries);
        Object.assign(twin, r.twin);
        Object.assign(shared, r.shared);
        found += r.found;
      }
      await worker.terminate();
      onResult(twin, shared);
      const missingConnected = !shared.artist1 && !shared.genre;
      const missingCard = !twin.country && !twin.age;
      setMsg(
        found === 0
          ? "Couldn't read that one. Try a clearer screenshot of the Audio Twin screen, or fill it in below."
          : `Filled in ${found} field${found === 1 ? "" : "s"}. Double-check them below.` +
            (missingConnected ? " Add the \"How you're connected\" screenshot too." : "") +
            (missingCard ? " Add the screenshot with your twin's location, age and sign too." : ""),
      );
    } catch {
      setMsg("The scanner couldn't load. Check your connection, or fill it in below.");
    }
    setBusy(false);
  }

  return (
    <div className="glass p-6 text-center">
      <h3 className="display text-xl font-extrabold">Skip the typing</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-lime/70">
        Upload your Audio Twin screenshots: the card with their location, and &quot;How you&apos;re connected&quot;.
        They&apos;re read on your phone and never uploaded.
      </p>
      <label className={`btn mt-5 inline-block cursor-pointer ${busy ? "pointer-events-none opacity-60" : ""}`}>
        {busy ? "Scanning…" : "Upload screenshots"}
        <input type="file" accept="image/*" multiple className="hidden" disabled={busy}
          onChange={(e) => {
            // Copy first: clearing the input empties its live FileList.
            const picked = Array.from(e.target.files ?? []);
            e.target.value = "";
            scan(picked);
          }} />
      </label>
      {msg && <p className="mt-4 text-sm text-lime/80" aria-live="polite">{msg}</p>}
    </div>
  );
}
