import { Link } from 'react-router-dom';
import { CloudOff } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found-page platform-not-found">
      <span className="not-found-code"><CloudOff size={54} /></span>
      <h1>We couldn't find that page</h1>
      <p>The link may be incorrect, or the page may have moved.</p>
      <Link className="platform-btn platform-btn-primary" to="/dashboard">Back to dashboard</Link>
    </main>
  );
}
