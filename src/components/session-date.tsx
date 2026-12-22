import { formatSessionDate, type SessionDateProps } from "@/lib/session-date";
import { LocalSessionDate } from "./local-session-date";

export function SessionDate(props: SessionDateProps) {
  return <LocalSessionDate {...props} initialLabel={formatSessionDate(props)} />;
}
