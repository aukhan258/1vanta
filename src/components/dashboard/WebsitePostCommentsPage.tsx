"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LoaderCircle, MessageSquare, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import {
  deleteWebsitePostComment,
  getWebsiteById,
  getWebsitePostComments,
  moderateWebsitePostComment,
  type Website,
  type WebsitePostComment,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";

export default function WebsitePostCommentsPage({ websiteId }: { websiteId: string }) {
  const role = useAppSelector((state) => state.users.currentUser?.role.name);
  const canManage = role === "admin" || role === "team_member";
  const [website, setWebsite] = useState<Website | null>(null);
  const [comments, setComments] = useState<WebsitePostComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getWebsiteById(websiteId), getWebsitePostComments(websiteId)])
      .then(([loadedWebsite, loadedComments]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setComments(loadedComments);
      })
      .catch((loadError: unknown) => {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load comments.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [websiteId]);

  async function setStatus(comment: WebsitePostComment, status: WebsitePostComment["status"]) {
    setPendingId(comment.id);
    setError(null);
    try {
      await moderateWebsitePostComment(websiteId, comment.id, status);
      setComments((current) => current.map((item) => item.id === comment.id ? { ...item, status } : item));
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Could not update comment status.");
    } finally {
      setPendingId(null);
    }
  }

  async function removeComment(comment: WebsitePostComment) {
    const result = await Swal.fire({
      icon: "warning",
      title: "Delete this comment?",
      text: "The comment will be permanently removed.",
      showCancelButton: true,
      confirmButtonText: "Delete comment",
      cancelButtonText: "Keep comment",
      customClass: { popup: "vanto-alert", confirmButton: "vanto-alert-button", cancelButton: "vanto-alert-cancel" },
      buttonsStyling: false,
    });
    if (!result.isConfirmed) return;
    setPendingId(comment.id);
    setError(null);
    try {
      await deleteWebsitePostComment(websiteId, comment.id);
      setComments((current) => current.filter((item) => item.id !== comment.id));
    } catch (actionError: unknown) {
      setError(actionError instanceof Error ? actionError.message : "Could not delete this comment.");
    } finally {
      setPendingId(null);
    }
  }

  if (loading) {
    return <div className="website-pages-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading comments...</div>;
  }
  if (!website) {
    return <div className="website-pages-state website-pages-load-error" role="alert"><p>{error ?? "This website could not be found."}</p></div>;
  }

  return (
    <div className="dashboard-page website-detail-page">
      <div className="page-heading-row">
        <div>
          <Link className="page-seo-back-link" href={`/websites/${websiteId}/posts`}><ArrowLeft size={14} /> All posts</Link>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE CONTENT</div>
          <h1>Comments</h1>
          <p>Approve, flag, or remove comments for {website.name}.</p>
        </div>
      </div>
      {error && <p className="website-page-action-error" role="alert">{error}</p>}
      <section className="content-card website-pages-card website-post-comments-card">
        <header className="website-pages-heading"><div><span className="card-kicker">MODERATION QUEUE</span><h2><MessageSquare size={17} /> {website.name}<span className="table-count">{comments.length}</span></h2></div></header>
        {comments.length === 0 ? (
          <div className="website-pages-empty-state"><span className="website-page-empty-icon"><MessageSquare size={19} /></span><strong>No comments yet</strong><p>Reader comments will appear here for moderation.</p></div>
        ) : (
          <div className="website-post-comment-list">
            {comments.map((comment) => (
              <article className="website-post-comment" key={comment.id}>
                <header>
                  <div><strong>{comment.authorName}</strong><a href={`mailto:${comment.authorEmail}`}>{comment.authorEmail}</a></div>
                  <span className={`website-page-status website-page-status-${comment.status}`}>{comment.status}</span>
                </header>
                <p>{comment.body}</p>
                <small>
                  {comment.postTitle ? <>On <Link href={`/websites/${websiteId}/posts/${comment.postId}/edit`}>{comment.postTitle}</Link> · </> : ""}
                  {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : "Date unavailable"}
                </small>
                {canManage && (
                  <div className="website-page-actions">
                    {comment.status !== "approved" && <button className="website-page-action" disabled={pendingId === comment.id} onClick={() => void setStatus(comment, "approved")} type="button">Approve</button>}
                    {comment.status !== "spam" && <button className="website-page-action" disabled={pendingId === comment.id} onClick={() => void setStatus(comment, "spam")} type="button">Mark spam</button>}
                    {comment.status !== "pending" && <button className="website-page-action" disabled={pendingId === comment.id} onClick={() => void setStatus(comment, "pending")} type="button">Set pending</button>}
                    <button aria-label="Delete comment" className="website-page-action website-page-action-danger" disabled={pendingId === comment.id} onClick={() => void removeComment(comment)} type="button"><Trash2 size={13} /></button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
