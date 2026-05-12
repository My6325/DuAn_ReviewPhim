import StarRating from "./StarRating.jsx";
import CommentBox from "./CommentBox.jsx";
import ReactionButtons from "./ReactionButtons.jsx";

export default function ReviewCard({ review }) {
  if (!review) {
    return null;
  }

  return (
    <article className="page-card review-card">
      <div className="review-card__meta">
        <strong>{review.user?.username ?? "Anonymous"}</strong>
        <StarRating value={review.rating ?? 0} />
      </div>
      <p>{review.content}</p>
      <ReactionButtons targetId={review.id} targetType="review" />
      <CommentBox reviewId={review.id} />
    </article>
  );
}
