import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth.js";
import angryIcon from "../assets/icons/angry.png";
import hahaIcon from "../assets/icons/haha.png";
import heartIcon from "../assets/icons/heart.png";
import likeIcon from "../assets/icons/like.png";
import sadIcon from "../assets/icons/sad.png";
import { reactionApi } from "../services/api.js";

const reactions = ["like", "love", "haha", "sad", "angry"];
const reactionIcons = {
  angry: angryIcon,
  haha: hahaIcon,
  like: likeIcon,
  love: heartIcon,
  sad: sadIcon,
};

export default function ReactionButtons({ targetId, targetType }) {
  const auth = useAuth();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadReactions() {
      if (!targetId || !targetType) {
        return;
      }

      try {
        const data = await reactionApi.list(targetType, targetId);
        if (!ignore) {
          setItems(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      }
    }

    loadReactions();

    return () => {
      ignore = true;
    };
  }, [targetId, targetType]);

  const counts = useMemo(() => {
    return items.reduce((accumulator, item) => {
      accumulator[item.reaction_type] = (accumulator[item.reaction_type] ?? 0) + 1;
      return accumulator;
    }, {});
  }, [items]);

  async function handleReact(reactionType) {
    if (!auth?.isAuthenticated) {
      return;
    }

    setError("");
    setSubmitting(reactionType);

    try {
      await reactionApi.upsert({
        reaction_type: reactionType,
        target_id: targetId,
        target_type: targetType,
      });
      const data = await reactionApi.list(targetType, targetId);
      setItems(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting("");
    }
  }

  return (
    <div className="reaction-panel">
      <div className="reaction-buttons">
        {reactions.map((reaction) => (
          <button
            disabled={!auth?.isAuthenticated || submitting === reaction}
            key={reaction}
            type="button"
            onClick={() => handleReact(reaction)}
          >
            <img className="reaction-icon" src={reactionIcons[reaction]} alt="" />
            <span>{reaction}</span>
            <strong>{counts[reaction] ?? 0}</strong>
          </button>
        ))}
      </div>
      {!auth?.isAuthenticated && (
        <p className="muted">
          <Link to="/login">Login</Link> to react.
        </p>
      )}
      {error && <p className="form-error compact-message">{error}</p>}
    </div>
  );
}
