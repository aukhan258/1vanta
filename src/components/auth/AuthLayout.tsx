import Link from "next/link";
import {
  Check,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export default function AuthLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="auth-layout">
      <section className="auth-story">
        <div className="auth-story-top">
          <Link className="brand brand-light" href="/login" aria-label="1vanto home">
            <span className="brand-mark">1</span>
            <span>vanto</span>
          </Link>
          <span className="auth-top-note">THE WORKSPACE THAT WORKS FOR YOU</span>
        </div>

        <div className="auth-story-content">
          <span className="eyebrow eyebrow-light">
            <Sparkles size={14} strokeWidth={2.2} />
            A clearer way to work
          </span>
          <h1>
            Your people.
            <br />
            Your work.
            <br />
            <span>In one place.</span>
          </h1>
          <p>
            A calmer home for your team to do their best work. Everything you need,
            nothing you don&apos;t.
          </p>
          <div className="auth-benefits">
            <div>
              <span className="benefit-icon"><Check size={15} /></span>
              <span>Thoughtful tools for your team</span>
            </div>
            <div>
              <span className="benefit-icon"><Check size={15} /></span>
              <span>One secure place for your work</span>
            </div>
            <div>
              <span className="benefit-icon"><Check size={15} /></span>
              <span>Room to grow, at your own pace</span>
            </div>
          </div>
        </div>

        <div className="auth-story-footer">
          <div className="avatar-stack" aria-hidden="true">
            <span>OL</span><span>MC</span><span>AR</span><span>+2</span>
          </div>
          <span>Made for teams that care about the details.</span>
        </div>
        <div className="story-orb story-orb-one" />
        <div className="story-orb story-orb-two" />
      </section>

      <section className="auth-panel">
        <div className="auth-panel-top">
          <Link className="mobile-brand brand" href="/login">
            <span className="brand-mark">1</span><span>vanto</span>
          </Link>
          <span className="secure-label"><ShieldCheck size={15} /> Secure workspace</span>
        </div>
        {children}
        <footer className="auth-panel-footer">
          <span>© {new Date().getFullYear()} 1vanto</span>
          <span><ShieldCheck size={14} /> Your workspace, your rules</span>
        </footer>
      </section>
    </main>
  );
}
