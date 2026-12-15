import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Film, ImagePlus, Loader2, UploadCloud } from "lucide-react";
import { uploadVideo } from "../api/video.api";
import { getErrorMessage } from "../utils/formatters";

export default function Upload() {
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [videoFile, setVideoFile] = useState(null);
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [videoPreview, setVideoPreview] = useState("");
    const [thumbnailPreview, setThumbnailPreview] = useState("");

    const [uploadProgress, setUploadProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (videoPreview) URL.revokeObjectURL(videoPreview);
        };
    }, [videoPreview]);

    useEffect(() => {
        return () => {
            if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
        };
    }, [thumbnailPreview]);

    const handleVideoChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (videoPreview) URL.revokeObjectURL(videoPreview);
        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));
    };

    const handleThumbnailChange = (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
        setThumbnailFile(file);
        setThumbnailPreview(URL.createObjectURL(file));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        if (!title.trim() || !description.trim()) {
            setError("Title and description are required.");
            return;
        }
        if (!videoFile) {
            setError("Please select a video file to upload.");
            return;
        }
        if (!thumbnailFile) {
            setError("Please select a thumbnail image.");
            return;
        }

        const formData = new FormData();
        formData.append("title", title.trim());
        formData.append("description", description.trim());
        formData.append("video", videoFile);
        formData.append("thumbnail", thumbnailFile);

        setIsUploading(true);
        setUploadProgress(0);

        try {
            const created = await uploadVideo(formData, (progressEvent) => {
                if (!progressEvent.total) return;
                const percent = Math.round(
                    (progressEvent.loaded * 100) / progressEvent.total
                );
                setUploadProgress(percent);
            });
            navigate(`/watch/${created._id}`, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err, "Video upload failed. Please try again."));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="mx-auto max-w-4xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-white">Upload video</h1>
                <p className="mt-1 text-sm text-zinc-400">
                    Share a new video with your audience on MediaStack
                </p>
            </div>

            {error && (
                <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-zinc-800 bg-[#161616] p-6"
            >
                <div className="grid gap-6 md:grid-cols-2">
                    {/* Video Picker */}
                    <div>
                        <p className="mb-2 text-sm font-medium text-zinc-300">Video file *</p>
                        <label
                            htmlFor="video-file"
                            className="flex aspect-video cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-700 bg-[#0f0f0f] transition hover:border-zinc-500"
                        >
                            {videoPreview ? (
                                <video
                                    src={videoPreview}
                                    controls
                                    className="h-full w-full bg-black"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2 px-4 text-center text-zinc-400">
                                    <Film className="h-8 w-8 text-zinc-500" />
                                    <span className="text-sm font-medium text-zinc-200">
                                        Choose video file
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        MP4, WebM, MOV supported
                                    </span>
                                </div>
                            )}
                            <input
                                id="video-file"
                                type="file"
                                accept="video/*"
                                disabled={isUploading}
                                onChange={handleVideoChange}
                                className="hidden"
                            />
                        </label>
                        {videoFile && (
                            <p className="mt-1.5 truncate text-xs text-zinc-400">
                                Selected: {videoFile.name}
                            </p>
                        )}
                    </div>

                    {/* Thumbnail Picker */}
                    <div>
                        <p className="mb-2 text-sm font-medium text-zinc-300">Thumbnail *</p>
                        <label
                            htmlFor="thumbnail-file"
                            className="flex aspect-video cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-zinc-700 bg-[#0f0f0f] transition hover:border-zinc-500"
                        >
                            {thumbnailPreview ? (
                                <img
                                    src={thumbnailPreview}
                                    alt="Thumbnail preview"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2 px-4 text-center text-zinc-400">
                                    <ImagePlus className="h-8 w-8 text-zinc-500" />
                                    <span className="text-sm font-medium text-zinc-200">
                                        Choose thumbnail image
                                    </span>
                                    <span className="text-xs text-zinc-500">
                                        16:9 JPG, PNG, or WebP recommended
                                    </span>
                                </div>
                            )}
                            <input
                                id="thumbnail-file"
                                type="file"
                                accept="image/*"
                                disabled={isUploading}
                                onChange={handleThumbnailChange}
                                className="hidden"
                            />
                        </label>
                        {thumbnailFile && (
                            <p className="mt-1.5 truncate text-xs text-zinc-400">
                                Selected: {thumbnailFile.name}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label
                        htmlFor="upload-title"
                        className="mb-1.5 block text-sm font-medium text-zinc-300"
                    >
                        Title *
                    </label>
                    <input
                        id="upload-title"
                        type="text"
                        disabled={isUploading}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Give your video a descriptive title"
                        className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none disabled:opacity-60"
                    />
                </div>

                <div>
                    <label
                        htmlFor="upload-description"
                        className="mb-1.5 block text-sm font-medium text-zinc-300"
                    >
                        Description *
                    </label>
                    <textarea
                        id="upload-description"
                        rows={4}
                        disabled={isUploading}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell viewers about your video"
                        className="w-full resize-none rounded-xl border border-zinc-700 bg-[#0f0f0f] p-3.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-blue-500 focus:outline-none disabled:opacity-60"
                    />
                </div>

                {isUploading && (
                    <div className="space-y-2 rounded-xl border border-zinc-800 bg-[#121212] p-4">
                        <div className="flex items-center justify-between text-xs text-zinc-300">
                            <span>
                                {uploadProgress < 100
                                    ? "Uploading file to server..."
                                    : "Processing and uploading to Cloudinary..."}
                            </span>
                            <span className="font-semibold">{uploadProgress}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                                className="h-full rounded-full bg-red-600 transition-all duration-200"
                                style={{ width: `${uploadProgress}%` }}
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={isUploading}
                        className="inline-flex items-center gap-2 rounded-full bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isUploading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <UploadCloud className="h-4 w-4" />
                                Publish video
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
