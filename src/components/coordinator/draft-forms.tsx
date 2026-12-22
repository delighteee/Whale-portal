"use client";

import { useState, type FormEvent } from "react";

type Choice = { id: string; name: string };
type ClassChoice = { id: string; cohort_id: string; title: string };
const value = (data: FormData, field: string) => String(data.get(field) ?? "").trim();

export function AssignmentDraft({ cohorts, classes }: { cohorts: Choice[]; classes: ClassChoice[] }) {
  const [cohortId, setCohortId] = useState("");
  const [targeted, setTargeted] = useState(false);
  const [draft, setDraft] = useState<{ title: string; instructions: string; audience: string; due: string; file?: string; classTitle?: string }>();
  const matching = classes.filter((session) => session.cohort_id === cohortId);

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const cohortName = cohorts.find((cohort) => cohort.id === cohortId)?.name;
    const attachment = data.get("attachment");
    setDraft({
      title: value(data, "title"),
      instructions: value(data, "instructions"),
      audience: targeted ? `${value(data, "recipients")} (${cohortName})` : cohortName ?? "",
      due: value(data, "due"),
      file: attachment instanceof File ? attachment.name : undefined,
      classTitle: matching.find((session) => session.id === data.get("class"))?.title,
    });
  }

  return <form className="staff-form" onSubmit={review}>
    <p>Review the assignment and its intended audience before publishing tools are connected.</p>
    <label>Title<input name="title" required maxLength={150} /></label>
    <label>Instructions<textarea name="instructions" rows={4} required maxLength={5000} /></label>
    <div className="staff-fields">
      <div className="staff-field"><label htmlFor="assignment-cohort">Cohort</label>
      <select id="assignment-cohort" name="cohort" value={cohortId} onChange={(event) => setCohortId(event.target.value)} required>
        <option value="">Select a cohort</option>
        {cohorts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></div>
      <div className="staff-field"><label htmlFor="assignment-class">Linked class <span>(optional)</span></label>
      <select id="assignment-class" key={cohortId} name="class">
        <option value="">No linked class</option>
        {matching.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
      </select></div>
      <div className="staff-field"><label htmlFor="assignment-audience">Audience</label>
      <select id="assignment-audience" name="audience" onChange={(event) => setTargeted(event.target.value === "selected")}>
        <option value="cohort">Whole cohort</option><option value="selected">Selected fellows</option>
      </select></div>
      <label>Due date <span>(optional)</span><input type="date" name="due" /></label>
    </div>
    {targeted && <label>Fellow emails <span>(comma-separated)</span><input type="email" name="recipients" multiple required /></label>}
    <label>PDF attachment <span>(optional)</span><input type="file" name="attachment" accept=".pdf,application/pdf" /></label>
    <button className="button">Preview assignment</button>
    {draft && <div className="staff-preview" role="status">
      <strong>{draft.title}</strong>
      <p className="kicker">Audience: {draft.audience}</p>
      {draft.classTitle && <p>Class: {draft.classTitle}</p>}
      <p className="instructions">{draft.instructions}</p>
      {draft.due && <p>Due {draft.due}</p>}
      {draft.file && <p>Attachment: {draft.file}</p>}
    </div>}
  </form>;
}

export function ScheduleDraft({ cohorts, instructors }: {
  cohorts: Choice[];
  instructors: (Choice & { time_zone: string })[];
}) {
  const [instructorId, setInstructorId] = useState("");
  const [result, setResult] = useState<{ title: string; detail: string; error?: boolean }>();
  const instructor = instructors.find((item) => item.id === instructorId);

  function review(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const start = value(data, "start");
    const end = value(data, "end");
    const join = value(data, "join");
    if (start >= end || (join && !join.startsWith("https://"))) {
      setResult({
        title: "Check the schedule details",
        detail: start >= end ? "Choose an end time after the start time." : "Use an HTTPS link for the meeting.",
        error: true,
      });
      return;
    }
    const cohort = cohorts.find((item) => item.id === data.get("cohort"));
    setResult({
      title: value(data, "title"),
      detail: `${start.replace("T", " ")} to ${end.replace("T", " ")} · ${instructor?.time_zone} · ${cohort?.name}`,
    });
  }

  return <form className="staff-form" onSubmit={review}>
    <p>Preview the timing in the instructor’s time zone. This preview does not check availability or reserve a slot.</p>
    <label>Class title<input name="title" required maxLength={150} /></label>
    <div className="staff-fields">
      <div className="staff-field"><label htmlFor="schedule-cohort">Cohort</label>
      <select id="schedule-cohort" name="cohort" required defaultValue="">
        <option value="">Select a cohort</option>
        {cohorts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
      </select></div>
      <div className="staff-field"><label htmlFor="schedule-instructor">Instructor</label>
      <select id="schedule-instructor" name="instructor" value={instructorId} onChange={(event) => setInstructorId(event.target.value)} required>
        <option value="">Select an instructor</option>
        {instructors.map(({ id, name, time_zone }) => <option key={id} value={id}>{name} ({time_zone})</option>)}
      </select></div>
      <label>Start time<input type="datetime-local" name="start" required /></label>
      <label>End time<input type="datetime-local" name="end" required /></label>
    </div>
    <label>Zoho join link <span>(optional)</span><input type="url" name="join" placeholder="https://" /></label>
    <button className="button">Preview class time</button>
    {result && <div className="staff-preview" role={result.error ? "alert" : "status"}>
      <strong>{result.title}</strong><p>{result.detail}</p>
    </div>}
  </form>;
}
