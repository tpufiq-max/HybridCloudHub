import { LoaderCircle } from 'lucide-react';

export default function LoadingFallback() {
  return <main className="route-loading"><LoaderCircle className="spin" size={22} /><span>Loading workspace…</span></main>;
}
