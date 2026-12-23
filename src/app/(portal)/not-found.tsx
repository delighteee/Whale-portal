import Link from "next/link";

export default function NotFound() {
  return <div className="page-header">
    <h1 className="error-message">Page unavailable</h1><p>Check the link or return to your portal.</p>
    <Link href="/" className="button">Back to overview</Link>
  </div>;
}
