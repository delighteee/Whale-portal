"use client";

import { useSyncExternalStore } from "react";
import { formatSessionDate, type SessionDateProps } from "@/lib/session-date";

const subscribe = () => () => {};
const localZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;

export function LocalSessionDate({ initialLabel, ...props }: SessionDateProps & { initialLabel: string }) {
  const zone = useSyncExternalStore(subscribe, localZone, () => undefined);
  return <time dateTime={props.start}>{zone ? formatSessionDate({ ...props, zone }) : initialLabel}</time>;
}
