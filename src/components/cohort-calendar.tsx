"use client";

import { useEffect, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import listPlugin from "@fullcalendar/list";
import type { ClassSession } from "@/lib/types";

export function CohortCalendar({ sessions, now }: { sessions: ClassSession[]; now: string }) {
  const calendar = useRef<FullCalendar>(null);
  useEffect(() => {
    const narrowScreen = window.matchMedia("(max-width: 780px)");
    function applyDefaultView() {
      const api = calendar.current?.getApi();
      const view = narrowScreen.matches ? "listMonth" : "dayGridMonth";
      if (api && api.view.type !== view) api.changeView(view);
    }
    const frame = window.requestAnimationFrame(applyDefaultView);
    narrowScreen.addEventListener("change", applyDefaultView);
    return () => {
      window.cancelAnimationFrame(frame);
      narrowScreen.removeEventListener("change", applyDefaultView);
    };
  }, []);

  const events = sessions.map((session) => ({
    id: session.id,
    title: session.status === "cancelled" ? `${session.title} (cancelled)` : session.title,
    start: session.starts_at,
    end: session.ends_at,
    url: `/classes/${session.id}`,
    color: session.status === "cancelled" ? "var(--ink-soft)" : "var(--ink)",
  }));

  return <div className="calendar-surface">
    <FullCalendar
      ref={calendar}
      plugins={[dayGridPlugin, listPlugin]}
      initialView="dayGridMonth"
      initialDate={now}
      now={now}
      timeZone="local"
      headerToolbar={{ left: "prev,next today", center: "title", right: "dayGridMonth,listMonth" }}
      buttonText={{ month: "Month", list: "Agenda", today: "Today" }}
      eventTimeFormat={{ hour: "numeric", minute: "2-digit", timeZoneName: "short" }}
      displayEventEnd
      height="auto"
      events={events}
      noEventsText="No classes this month"
    />
  </div>;
}
