import Link from "next/link";

export default function NotFound() {
  return <div className="container detail-page"><h1>Business not found</h1><p>This listing is unavailable or has not been approved.</p><Link className="button" href="/#directory">Back to directory</Link></div>;
}
