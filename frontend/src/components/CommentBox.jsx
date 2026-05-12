import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";
import { commentApi } from "../services/api.js";
import ReactionButtons from "./ReactionButtons.jsx";

function CommentItem({ comment, onReply }) {
  return (
    <article className="comment-item">
      <div className="comment-item__meta">
        <strong>{comment.user?.username ?? "Anonymous"}</strong>
        <span className="muted">{comment.created_at ? new Date(comment.created_at).toLocaleString() : ""}</span>
      </div>
      <p>{comment.content}</p>
      <div className="comment-item__actions">
        <button className="link-button" type="button" onClick={() => onReply(comment)}>
          Reply
        </button>
        <ReactionButtons targetId={comment.id} targetType="comment" />
      </div>
      {comment.replies?.length > 0 && (
        <div className="comment-replies">
          {comment.replies.map((reply) => (
            <CommentItem comment={reply} key={reply.id} onReply={onReply} />
          ))}
        </div>
      )}
    </article>
  );
}

export default function CommentBox({ reviewId }) {
  const auth = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function loadComments() {
    if (!reviewId) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await commentApi.byReview(reviewId);
      setComments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reviewId]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await commentApi.create({
        content,
        parent_id: replyTo?.id ?? null,
        review_id: reviewId,
      });
      setContent("");
      setReplyTo(null);
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="comment-box">
      <h3>Comments</h3>
      {auth?.isAuthenticated ? (
        <form className="form-stack compact-form" onSubmit={handleSubmit}>
          {replyTo && (
            <p className="muted">
              Replying to {replyTo.user?.username ?? "comment"}{" "}
              <button className="link-button" type="button" onClick={() => setReplyTo(null)}>
                Cancel
              </button>
            </p>
          )}
          <textarea
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write a comment..."
            required
            rows={3}
            value={content}
          />
          <button disabled={submitting} type="submit">
            {submitting ? "Posting..." : replyTo ? "Post reply" : "Post comment"}
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login">Login</Link> to comment.
        </p>
      )}

      {error && <p className="form-error">{error}</p>}
      {loading ? (
        <p className="muted">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="muted">No comments yet.</p>
      ) : (
        <div className="comment-list">
          {comments.map((comment) => (
            <CommentItem comment={comment} key={comment.id} onReply={setReplyTo} />
          ))}
        </div>
      )}
    </section>
  );
}
