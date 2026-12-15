import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Film, SearchX } from "lucide-react";
import { getAllVideos } from "../api/video.api";
import { getErrorMessage } from "../utils/formatters";
import VideoGrid from "../components/video/VideoGrid";
import EmptyState from "../components/common/EmptyState";
import Pagination from "../components/common/Pagination";

function HomeFeed({ query, page, onPageChange, onClearSearch }) {
    const [videos, setVideos] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalVideos, setTotalVideos] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchVideos = async () => {
            try {
                const res = await getAllVideos({ page, limit: 12, query });
                if (!isMounted) return;
                setVideos(res.videos || []);
                setTotalPages(res.totalPages || 1);
                setTotalVideos(res.totalVideos || 0);
            } catch (err) {
                if (isMounted) {
                    setError(getErrorMessage(err, "Failed to load videos."));
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        fetchVideos();

        return () => {
            isMounted = false;
        };
    }, [query, page]);

    return (
        <div className="mx-auto max-w-7xl">
            {query && (
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm text-zinc-400">
                        Search results for{" "}
                        <span className="font-semibold text-white">&ldquo;{query}&rdquo;</span>
                        {!isLoading && ` (${totalVideos})`}
                    </p>
                    <button
                        type="button"
                        onClick={onClearSearch}
                        className="text-xs font-medium text-blue-400 hover:text-blue-300"
                    >
                        Clear search
                    </button>
                </div>
            )}

            {error ? (
                <EmptyState
                    icon={Film}
                    title="Could not load videos"
                    description={error}
                    actionLabel="Try again"
                    onAction={() => window.location.reload()}
                />
            ) : !isLoading && videos.length === 0 ? (
                query ? (
                    <EmptyState
                        icon={SearchX}
                        title="No matching videos"
                        description={`Nothing matched "${query}". Try a different search term.`}
                        actionLabel="Back to all videos"
                        onAction={onClearSearch}
                    />
                ) : (
                    <EmptyState
                        icon={Film}
                        title="No videos uploaded yet"
                        description="Be the first creator to share a video on MediaStack."
                        actionLabel="Upload a video"
                        actionTo="/upload"
                    />
                )
            ) : (
                <>
                    <VideoGrid videos={videos} isLoading={isLoading} skeletonCount={12} />
                    {!isLoading && (
                        <Pagination
                            currentPage={page}
                            totalPages={totalPages}
                            onPageChange={onPageChange}
                        />
                    )}
                </>
            )}
        </div>
    );
}

export default function Home() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    const query = searchParams.get("q") || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

    const handlePageChange = (nextPage) => {
        const nextParams = new URLSearchParams(searchParams);
        if (nextPage <= 1) {
            nextParams.delete("page");
        } else {
            nextParams.set("page", String(nextPage));
        }
        setSearchParams(nextParams);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleClearSearch = () => {
        navigate("/");
    };

    return (
        <HomeFeed
            key={`${query}-${page}`}
            query={query}
            page={page}
            onPageChange={handlePageChange}
            onClearSearch={handleClearSearch}
        />
    );
}
