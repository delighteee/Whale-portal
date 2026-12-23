"use client";

import { useState, type FormEvent } from "react";

type RosterPreview = { count: number; errors: string[] };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function RosterPreview({ cohorts }: { cohorts: string[] }) {
  const [result, setResult] = useState<RosterPreview>();
  const [pending, setPending] = useState(false);

  async function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const file = new FormData(event.currentTarget).get("roster");
    if (!(file instanceof File) || !file.size) return;
    if (file.size > 1024 * 1024) {
      setResult({ count: 0, errors: ["Choose a CSV file under 1 MB."] });
      return;
    }

    setPending(true);
    setResult(undefined);
    try {
      const [{ default: Papa }, text] = await Promise.all([import("papaparse"), file.text()]);
      const parsed = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
      const [first, ...records] = parsed.data;
      const headers = first?.map((value) => value.trim().toLowerCase());
      const emailIndex = headers?.indexOf("email") ?? -1;
      const cohortIndex = headers?.indexOf("cohort") ?? -1;
      if (!headers || emailIndex < 0 || cohortIndex < 0 ||
          headers.lastIndexOf("email") !== emailIndex || headers.lastIndexOf("cohort") !== cohortIndex) {
        setResult({ count: 0, errors: ['Use one "email" column and one "cohort" column.'] });
        return;
      }
      if (parsed.errors.length) {
        setResult({ count: 0, errors: ["The file contains malformed CSV. Check quoted values and try again."] });
        return;
      }

      const knownCohorts = new Set(cohorts.map((name) => name.trim().toLowerCase()));
      const seen = new Set<string>();
      const errors: string[] = [];
      records.forEach((record, index) => {
        const email = record[emailIndex]?.trim().toLowerCase();
        const cohort = record[cohortIndex]?.trim().toLowerCase();
        const key = JSON.stringify([email, cohort]);
        const label = `Record ${index + 2}`;
        if (record.length !== headers.length) errors.push(`${label}: wrong number of columns.`);
        else if (!email || email.length > 254 || !emailPattern.test(email)) errors.push(`${label}: enter a valid email.`);
        else if (!knownCohorts.has(cohort)) errors.push(`${label}: use an existing cohort name.`);
        else if (seen.has(key)) errors.push(`${label}: duplicate email and cohort.`);
        else seen.add(key);
      });
      setResult({ count: seen.size, errors: records.length ? errors : ["Add at least one enrollment row."] });
    } catch {
      setResult({ count: 0, errors: ["The file couldn’t be read. Choose it again and retry."] });
    } finally {
      setPending(false);
    }
  }

  return <form className="staff-form" onSubmit={review}>
    <p>Use the columns <code>email</code> and <code>cohort</code>. The check runs in this browser and leaves enrollment unchanged.</p>
    <label>Roster CSV<input type="file" name="roster" accept=".csv,text/csv" required disabled={pending}
      onChange={() => setResult(undefined)} /></label>
    <button className="button" disabled={pending}>{pending ? "Checking…" : "Check roster"}</button>
    {result && <div className="staff-preview">
      <strong role="status">{result.count} valid {result.count === 1 ? "record" : "records"}</strong>
      {result.errors.length > 0 && <div role="alert">
        <strong>{result.errors.length} {result.errors.length === 1 ? "issue" : "issues"}</strong>
        <ul>{result.errors.slice(0, 20).map((error) => <li key={error}>{error}</li>)}
          {result.errors.length > 20 && <li>{result.errors.length - 20} more issues.</li>}</ul>
      </div>}
    </div>}
  </form>;
}
