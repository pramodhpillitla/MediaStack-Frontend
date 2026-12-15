import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Loader2, MessageSquare, Trash2, User } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import {
    addComment,
    deleteComment,
    getVideoComments,
} from "../../api/comment.api";
import { getErrorMessage, timeAgo } from "../../utils/formatters";

export default function CommentSection({ videoId }) {
    const { user } = useAuth();
    const location = useLocation();

    const [comments, setComments] = useState([]);
    const [totalComments, setTotalComments] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [content, setContent] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadInitialComments = async () => {
            try {
                const res = await getVideoComments(videoId, { page: 1, limit: 10 });
                if (!isMounted) return;
                setComments(res.comments || []);
                setTotalComments(res.totalComments || 0);
                setCurrentPage(res.currentPage || 1);
                setTotalPages(res.totalPages || 1);
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Failed to load comments."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadInitialComments();

        return () => {
            isMounted = false;
        };
    }, [videoId]);

    const handleLoadMore = async () => {
        if (isLoadingMore || currentPage >= totalPages) return;
        const nextPage = currentPage + 1;
        setIsLoadingMore(true);
        setError("");
        try {
            const res = await getVideoComments(videoId, { page: nextPage, limit: 10 });
            setComments((prev) => [...prev, ...(res.comments || [])]);
            setCurrentPage(res.currentPage || nextPage);
            setTotalPages(res.totalPages || totalPages);
            setTotalComments(res.totalComments ?? totalComments);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to load more comments."));
        } finally {
            setIsLoadingMore(false);
        }
    };

    const handleAddComment = async (event) => {
        event.preventDefault();
        const trimmed = content.trim();
        if (!trimmed || isSubmitting) return;

        setIsSubmitting(true);
        setError("");
        try {
            const created = await addComment(videoId, trimmed);
            const hydratedComment = {
                ...created,
                owner: {
                    _id: user._id,
                    username: user.username,
                    fullName: user.fullName,
                    avatar: user.avatar,
                },
            };
            setComments((prev) => [hydratedComment, ...prev]);
            setTotalComments((prev) => prev + 1);
            setContent("");
        } catch (err) {
            setError(getErrorMessage(err, "Failed to post comment."));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (deletingId) return;
        setDeletingId(commentId);
        setError("");
        try {
            await deleteComment(commentId);
            setComments((prev) => prev.filter((item) => item._id !== commentId));
            setTotalComments((prev) => Math.max(0, prev - 1));
        } catch (err) {
            setError(getErrorMessage(err, "Failed to delete comment."));
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="mt-6 border-t border-zinc-800/80 pt-6">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-white">
                <MessageSquare className="h-4 w-4 text-zinc-400" />
                {totalComments} {totalComments === 1 ? "Comment" : "Comments"}
            </h2>

            {error && (
                <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Comment Composer */}
            {user ? (
                <form onSubmit={handleAddComment} className="mb-6 flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800">
                        {user.avatar ? (
                            <img
                                src={user.avatar}
                                alt={user.username}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <User className="h-4 w-4 text-zinc-400" />
                        )}
                    </div>
                    <div className="flex-1">
                        <textarea
                            rows={2}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Add a comment..."
                            className="w-full resize-none rounded-xl border border-zinc-800 bg-[#161616] px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none"
                        />
                        <div className="mt-2 flex justify-end gap-2">
                            {content.trim() && (
                                <button
                                    type="button"
                                    onClick={() => setContent("")}
                                    className="rounded-full px-3.5 py-1.5 text-xs font-medium text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                                >
                                    Cancel
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={!content.trim() || isSubmitting}
                                className="flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                                Comment
                            </button>
                        </div>
                    </div>
                </form>
            ) : (
                <div className="mb-6 rounded-xl border border-zinc-800 bg-[#161616] px-4 py-3 text-sm text-zinc-400">
                    <Link
                        to="/login"
                        state={{ from: location }}
                        className="font-medium text-blue-400 hover:text-blue-300"
                    >
                        Sign in
                    </Link>{" "}
                    to join the conversation.
                </div>
            )}

            {/* Comment List */}
            {isLoading ? (
                <div className="space-y-4">
                    {Array.from({ length: 3 }).map((_, idx) => (
                        <div key={idx} className="flex animate-pulse gap-3">
                            <div className="h-9 w-9 shrink-0 rounded-full bg-zinc-800" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 w-32 rounded bg-zinc-800" />
                                <div className="h-4 w-3/4 rounded bg-zinc-800/80" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : comments.length === 0 ? (
                <p className="text-sm text-zinc-500">No comments yet. Be the first to comment!</p>
            ) : (
                <div className="space-y-5">
                    {comments.map((comment) => {
                        const owner = comment.owner || {};
                        const isOwner = user && owner._id === user._id;
                        const channelPath = owner.username ? `/c/${owner.username}` : "#";

                        return (
                            <div key={comment._id} className="flex items-start gap-3">
                                <Link
                                    to={channelPath}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-zinc-800"
                                >
                                    {owner.avatar ? (
                                        <img
                                            src={owner.avatar}
                                            alt={owner.username || "User"}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <User className="h-4 w-4 text-zinc-400" />
                                    )}
                                </Link>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 text-xs">
                                        <Link
                                            to={channelPath}
                                            className="font-semibold text-zinc-200 hover:text-white"
                                        >
                                            @{owner.username || "user"}
                                        </Link>
                                        <span className="text-zinc-500">
                                            {timeAgo(comment.createdAt)}
                                        </span>
                                    </div>
                                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-200">
                                        {comment.content}
                                    </p>
                                </div>

                                {isOwner && (
                                    <button
                                        type="button"
                                        disabled={deletingId === comment._id}
                                        onClick={() => handleDeleteComment(comment._id)}
                                        aria-label="Delete comment"
                                        className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-red-400 disabled:opacity-50"
                                    >
                                        {deletingId === comment._id ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Trash2 className="h-4 w-4" />
                                        )}
                                    </button>
                                )}
                            </div>
                        );
                    })}

                    {currentPage < totalPages && (
                        <button
                            type="button"
                            disabled={isLoadingMore}
                            onClick={handleLoadMore}
                            className="mt-2 inline-flex items-center gap-2 rounded-full border border-zinc-700 px-4 py-2 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
                        >
                            {isLoadingMore && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                            Load more comments
                        </button>
                    )}
                </div>
            )}
        </section>
    );
}
