import { Activity, Cloud, Cpu, Server, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import brandMark from '../assets/hybrid-cloud-mark.svg';

export default function AuthShell({ children }) {
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <Link to="/login" className="platform-brand auth-visual-brand">
          <span className="platform-brand-mark"><img src={brandMark} alt="" /></span>
          <span><strong>Hybrid Cloud</strong><small>DEPLOYMENT PLATFORM</small></span>
        </Link>
        <div className="auth-visual-copy">
          <h1>One control plane for every environment.</h1>
          <p>Connect local infrastructure and cloud resources, deploy with confidence, and keep every workload in view.</p>
          <div className="auth-visual-features">
            <span><Server size={15} /> Unified infrastructure</span>
            <span><Activity size={15} /> Live observability</span>
            <span><ShieldCheck size={15} /> Secure by design</span>
          </div>
          <div className="auth-visual-diagram" aria-hidden="true">
            <div className="diagram-node"><Cpu size={21} /><span>Compute</span></div>
            <div className="diagram-line" />
            <div className="diagram-hub"><Cloud size={28} /><span>Hybrid Cloud</span></div>
            <div className="diagram-line" />
            <div className="diagram-node"><Server size={21} /><span>Applications</span></div>
          </div>
        </div>
        <div className="auth-visual-foot">A unified deployment and monitoring workspace for modern teams.</div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-card">{children}</div>
      </section>
    </main>
  );
}
