"use client";

import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CircleCheck,
  Clock3,
  FileText,
  MoreHorizontal,
  Plus,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import Swal from "sweetalert2";
import { useAppSelector } from "@/store/hooks";

const activities = [
  { initials: "MC", name: "Marcus Chen", action: "updated the project brief", time: "12 min ago", color: "mint" },
  { initials: "AR", name: "Ava Rodriguez", action: "joined the workspace", time: "1 hour ago", color: "peach" },
  { initials: "OL", name: "Olivia Bennett", action: "shared a new update", time: "3 hours ago", color: "lavender" },
];

export default function DashboardOverview() {
  const { currentUser: user, items: users, directoryLoaded } = useAppSelector((state) => state.users);
  const canViewPeople = user?.role.name === "owner" || user?.role.name === "admin";
  const visiblePeople = users.filter((person) =>
    user?.role.name === "owner"
      ? person.role.name === "admin"
      : person.role.name === "team_member",
  );
  const firstName = user?.firstName ?? "there";
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date()).toUpperCase();

  return (
    <div className="dashboard-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> {today}</div>
          <h1>Good morning, {firstName}<span className="greeting-wave">✳</span></h1>
          <p>Here&apos;s what&apos;s happening in your workspace today.</p>
        </div>
        {user?.role.name === "owner" ? (
          <Link className="primary-button heading-action" href="/users">
            <Users size={17} /> Manage people
          </Link>
        ) : user?.role.name === "admin" ? (
          <button className="primary-button heading-action" disabled title="Team creation is coming soon">
            <Plus size={17} /> Create a team
          </button>
        ) : null}
      </div>

      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="banner-eyebrow"><Sparkles size={14} /> A LITTLE SPACE TO DO GREAT THINGS</span>
          <h2>Your workspace is taking shape.</h2>
          <p>Bring your people together, make room for good ideas, and keep the work moving.</p>
          {canViewPeople && (
            <Link className="banner-link" href="/users">
              {user?.role.name === "owner" ? "Explore your workspace" : "View your team"} <ArrowRight size={16} />
            </Link>
          )}
        </div>
        <div className="banner-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-card art-card-back"><span /><span /><span /></div>
          <div className="art-card art-card-front"><div className="art-card-title"><i /> This week</div><div className="art-task"><i /> Project kick-off <b>✓</b></div><div className="art-task"><i /> Share first update <b>✓</b></div><div className="art-task art-task-muted"><i /> Plan team goals <b>·</b></div></div>
          <span className="art-spark art-spark-one">✳</span><span className="art-spark art-spark-two">✦</span>
        </div>
      </section>

      <section className="stat-grid" aria-label="Workspace summary">
        {canViewPeople && (
          <article className="stat-card">
            <div className="stat-card-top"><span className="stat-icon stat-icon-teal"><Users size={18} /></span><span className="stat-trend"><ArrowUpRight size={14} /> 12%</span></div>
            <div className="stat-value">{directoryLoaded ? visiblePeople.length : "—"}</div>
            <div className="stat-label">{user?.role.name === "owner" ? "Administrators" : "Team members"}</div>
            <div className="stat-foot"><span className="stat-foot-dot teal-dot" /> <span>{user?.role.name === "owner" ? "In your workspace" : "Assigned to your team"}</span></div>
          </article>
        )}
        <article className="stat-card">
          <div className="stat-card-top"><span className="stat-icon stat-icon-blue"><FileText size={18} /></span><span className="stat-trend"><ArrowUpRight size={14} /> 8%</span></div>
          <div className="stat-value">12</div>
          <div className="stat-label">Shared updates</div>
          <div className="stat-foot"><span className="stat-foot-dot blue-dot" /> <span>3 added this week</span></div>
        </article>
        <article className="stat-card">
          <div className="stat-card-top"><span className="stat-icon stat-icon-amber"><CircleCheck size={18} /></span><span className="stat-trend stat-trend-muted"><ArrowDownRight size={14} /> 2</span></div>
          <div className="stat-value">8<span className="stat-value-small">/12</span></div>
          <div className="stat-label">Things checked off</div>
          <div className="stat-foot"><span className="stat-foot-dot amber-dot" /> <span>Keep that momentum</span></div>
        </article>
        <article className="stat-card">
          <div className="stat-card-top"><span className="stat-icon stat-icon-purple"><Clock3 size={18} /></span><span className="stat-trend stat-trend-neutral">ON TRACK</span></div>
          <div className="stat-value">4.8<span className="stat-value-small">h</span></div>
          <div className="stat-label">Time back this week</div>
          <div className="stat-foot"><span className="stat-foot-dot purple-dot" /> <span>Less busywork, more focus</span></div>
        </article>
      </section>

      <div className="dashboard-lower-grid">
        <section className="content-card activity-card">
          <div className="card-heading">
            <div><span className="card-kicker">THE LATEST</span><h2>Workspace activity</h2></div>
            <button className="icon-button subtle-icon" aria-label="More activity options"><MoreHorizontal size={19} /></button>
          </div>
          <div className="activity-list">
            {activities.map((activity) => (
              <div className="activity-row" key={activity.name}>
                <span className={`activity-avatar avatar-${activity.color}`}>{activity.initials}</span>
                <div className="activity-copy"><p><strong>{activity.name}</strong> {activity.action}</p><span>{activity.time}</span></div>
                <button className="icon-button activity-more" aria-label={`More options for ${activity.name}`}><MoreHorizontal size={18} /></button>
              </div>
            ))}
          </div>
          <button className="view-all-button" onClick={() => void Swal.fire({
            icon: "info",
            title: "More activity is on its way",
            text: "Workspace activity will be connected to the Laravel API.",
            confirmButtonText: "Got it",
            customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button" },
            buttonsStyling: false,
          })}>
            View all activity <ArrowRight size={15} />
          </button>
        </section>

        <section className="content-card week-card">
          <div className="card-heading">
            <div><span className="card-kicker">A GOOD PLACE TO START</span><h2>Your week, at a glance</h2></div>
            <span className="calendar-icon"><CalendarDays size={18} /></span>
          </div>
          <div className="week-progress"><div className="week-progress-meta"><span>Weekly rhythm</span><strong>3 of 5 days</strong></div><div className="progress-track"><span style={{ width: "60%" }} /></div></div>
          <div className="week-days">
            {["M", "T", "W", "T", "F"].map((day, index) => (
              <div className={`week-day${index < 3 ? " week-day-done" : ""}${index === 2 ? " week-day-current" : ""}`} key={`${day}-${index}`}>
                <span>{day}</span><i>{index < 3 ? <CircleCheck size={15} /> : "·"}</i>
              </div>
            ))}
          </div>
          <div className="upcoming-item">
            <span className="upcoming-icon"><CalendarDays size={16} /></span>
            <div><span>UP NEXT</span><strong>Team check-in</strong></div>
            <span className="upcoming-date">Tomorrow</span>
          </div>
          <div className="week-card-footer"><span>Keep showing up. You&apos;re doing great.</span><span className="mini-spark">✳</span></div>
        </section>
      </div>

      <div className="dashboard-bottom-note" id="team-coming-soon">
        <div className="bottom-note-icon"><Users size={17} /></div>
        <div><strong>Your team, your way.</strong><span>Team setup is coming soon. Your workspace owner can manage admin access in the meantime.</span></div>
        {user?.role.name === "owner" && <Link href="/users">Manage people <ArrowRight size={14} /></Link>}
      </div>
    </div>
  );
}
