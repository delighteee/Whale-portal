"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

export function MediaPreview({ classes }: { classes: { id: string; title: string }[] }) {
  const urls = useRef({ video: "", slides: "" });
  const [classId, setClassId] = useState("");
  const [files, setFiles] = useState({ video: "", slides: "" });
  const [error, setError] = useState("");
  useEffect(() => () => {
    URL.revokeObjectURL(urls.current.video);
    URL.revokeObjectURL(urls.current.slides);
  }, []);

  function preview(kind: "video" | "slides", event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    const allowed = kind === "video" ? /\.mp4$/i : /\.pdf$/i;
    URL.revokeObjectURL(urls.current[kind]);
    urls.current[kind] = file && allowed.test(file.name) ? URL.createObjectURL(file) : "";
    setFiles({ ...urls.current });
    setError(file && !urls.current[kind] ? `Choose ${kind === "video" ? "an MP4 recording" : "a PDF slide deck"}.` : "");
  }

  return <div className="staff-form">
    <p>Download the MP4 from Zoho Meeting and review it with the class slides. Files stay in this browser during preview.</p>
    <div className="staff-field">
      <label htmlFor="preview-class">Class</label>
      <select id="preview-class" value={classId} onChange={(event) => setClassId(event.target.value)} disabled={!classes.length}>
        <option value="" disabled>Select a class</option>
        {classes.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
    </div>
    <label>Zoho Meeting recording<input type="file" accept=".mp4,video/mp4" disabled={!classId} onChange={(event) => preview("video", event)} /></label>
    {files.video && <video className="staff-video" src={files.video} controls playsInline preload="metadata" aria-label="Local recording preview" />}
    <label>Slide deck<input type="file" accept=".pdf,application/pdf" disabled={!classId} onChange={(event) => preview("slides", event)} /></label>
    {files.slides && <a className="inline-link" href={files.slides} target="_blank" rel="noopener noreferrer">Open local slides (PDF)</a>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
