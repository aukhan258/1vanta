"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FilePenLine, LoaderCircle, MessageSquare, Plus, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import {
  deleteWebsitePost,
  getWebsiteById,
  getWebsitePosts,
  type Website,
  type WebsitePost,
} from "@/lib/auth-api";
import { useAppSelector } from "@/store/hooks";

function formatPostDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function WebsitePostsPage({ websiteId }: { websiteId: string }) {
  const role = useAppSelector((state) => state.users.currentUser?.role.name);
  const canManage = role === "admin" || role === "team_member";
  const [website, setWebsite] = useState<Website | null>(null);
  const [posts, setPosts] = useState<WebsitePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([getWebsiteById(websiteId), getWebsitePosts(websiteId)])
      .then(([loadedWebsite, data]) => {
        if (!active) return;
        setWebsite(loadedWebsite);
        setPosts(data.posts);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Could not load website posts.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [websiteId]);

  async function handleDelete(post: WebsitePost) {
    const confirmation = await Swal.fire({
      icon: "warning",
      title: `Delete "${post.title}"?`,
      text: "This post, its revisions, and its comments will be removed.",
      showCancelButton: true,
      confirmButtonText: "Delete post",
      cancelButtonText: "Keep post",
      customClass: {
        popup: "vanto-alert",
        confirmButton: "vanto-alert-button",
        cancelButton: "vanto-alert-cancel",
      },
      buttonsStyling: false,
    });
    if (!confirmation.isConfirmed) return;

    setPendingId(post.id);
    setError(null);
    try {
      await deleteWebsitePost(websiteId, post.id);
      setPosts((current) => current.filter((item) => item.id !== post.id));
    } catch (deleteError: unknown) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete this post.");
    } finally {
      setPendingId(null);
    }
  }

  if (loading) {
    return <div className="website-pages-state" role="status"><LoaderCircle className="website-creation-spinner" size={18} /> Loading posts...</div>;
  }
  if (!website || error && posts.length === 0) {
    return <div className="website-pages-state website-pages-load-error" role="alert"><p>{error ?? "This website could not be found."}</p></div>;
  }

  return (
    <div className="dashboard-page website-detail-page">
      <div className="page-heading-row">
        <div>
          <div className="eyebrow page-eyebrow"><span className="eyebrow-dot" /> WEBSITE CONTENT</div>
          <h1>Posts</h1>
          <p>Write and publish articles for {website.name}.</p>
        </div>
        <div className="website-post-heading-actions">
          <Link className="secondary-button" href={`/websites/${websiteId}/posts/comments`}>
            <MessageSquare size={15} /> Comments
          </Link>
          {canManage && (
            <Link className="primary-button heading-action" href={`/websites/${websiteId}/posts/new`}>
              <Plus size={16} /> New post
            </Link>
          )}
        </div>
      </div>

      {error && <p className="website-page-action-error" role="alert">{error}</p>}

      <section className="content-card website-pages-card">
        <header className="website-pages-heading">
          <div>
            <span className="card-kicker">BLOG CONTENT</span>
            <h2>{website.name}<span className="table-count">{posts.length}</span></h2>
          </div>
          <a className="website-pages-view-all" href={`${website.url.replace(/\/+$/, "")}/blog`} rel="noopener noreferrer" target="_blank">
            View blog
          </a>
        </header>
        {posts.length > 0 ? (
          <div className="website-pages-table-scroll">
            <table className="website-pages-table website-posts-table">
              <thead>
                <tr><th scope="col">Post</th><th scope="col">Categories</th><th scope="col">Updated</th><th scope="col">Status</th><th scope="col">Actions</th></tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td>
                      <div className="website-pages-page-name">
                        <span className="website-page-icon"><FilePenLine size={16} /></span>
                        <div className="website-post-table-title">
                          <strong>{post.title}</strong>
                          <small>/blog/{post.slug}</small>
                        </div>
                      </div>
                    </td>
                    <td>{post.categories.length ? post.categories.join(", ") : "—"}</td>
                    <td className="website-pages-modified">{formatPostDate(post.updatedAt)}</td>
                    <td><span className={`website-page-status website-page-status-${post.status}`}>{post.status === "scheduled" ? "Scheduled" : post.status}</span></td>
                    <td>
                      <div className="website-page-actions">
                        {canManage && (
                          <Link className="website-page-action" href={`/websites/${websiteId}/posts/${post.id}/edit`}>Edit</Link>
                        )}
                        {post.status === "published" && (
                          <a className="website-page-action" href={`${website.url.replace(/\/+$/, "")}/blog/${encodeURIComponent(post.slug)}`} rel="noopener noreferrer" target="_blank">View</a>
                        )}
                        {canManage && (
                          <button
                            aria-label={`Delete ${post.title}`}
                            className="website-page-action website-page-action-danger"
                            disabled={pendingId === post.id}
                            onClick={() => void handleDelete(post)}
                            type="button"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="website-pages-empty-state">
            <span className="website-page-empty-icon"><FilePenLine size={20} /></span>
            <strong>No posts yet</strong>
            <p>Create your first article to start the blog.</p>
            {canManage && <Link className="secondary-button" href={`/websites/${websiteId}/posts/new`}><Plus size={14} /> Create a post</Link>}
          </div>
        )}
      </section>
    </div>
  );
}
