import { useEffect, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { updateVideo } from "../../api/video.api";
import { getErrorMessage } from "../../utils/formatters";

export default function EditVideoModal({ video, onClose, onUpdated }) {
    const [title, setTitle] = useState(video.title || "");
    const [description, setDescription] = useState(video.description || "");
    const [thumbnailFile, setThumbnailFile] = useState(null);
    const [thumbnailPreview, setThumbnailPreview] = useState("");
    const [error, setError] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        return () => {
            if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
        };
    }, [thumbnailPreview]);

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
            setError("Title and description cannot be empty.");
            return;
        }

        let payload;
        if (thumbnailFile) {
            const formData = new FormData();
            formData.append("title", title.trim());
            formData.append("description", description.trim());
            formData.append("thumbnail", thumbnailFile);
            payload = formData;
        } else {
            payload = {
                title: title.trim(),
                description: description.trim(),
            };
        }

        setIsSaving(true);
        try {
            const updated = await updateVideo(video._id, payload);
            onUpdated(updated);
            onClose();
        } catch (err) {
            setError(getErrorMessage(err, "Failed to update video."));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="fixed inset-0 bg-black/70 backdrop-blur-xs"
                onClick={isSaving ? undefined : onClose}
            />
            <div className="relative z-10 w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#181818] p-6 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">Edit video details</h2>
                    <button
                        type="button"
                        disabled={isSaving}
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-50"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="edit-title"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Title
                        </label>
                        <input
                            id="edit-title"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="h-11 w-full rounded-xl border border-zinc-700 bg-[#0f0f0f] px-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="edit-description"
                            className="mb-1.5 block text-sm font-medium text-zinc-300"
                        >
                            Description
                        </label>
                        <textarea
                            id="edit-description"
                            rows={4}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full resize-none rounded-xl border border-zinc-700 bg-[#0f0f0f] p-3.5 text-sm text-zinc-100 focus:border-blue-500 focus:outline-none"
                        />
                    </div>

                    <div>
                        <p className="mb-1.5 text-sm font-medium text-zinc-300">
                            Thumbnail (optional)
                        </p>
                        <label
                            htmlFor="edit-thumbnail"
                            className="group relative flex aspect-video w-48 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-zinc-700 bg-[#0f0f0f]"
                        >
                            <img
                                src={thumbnailPreview || video.thumbnail}
                                alt={video.title}
                                className="h-full w-full object-cover transition group-hover:opacity-75"
                            />
                            <span className="absolute inset-0 flex items-center justify-center gap-1.5 bg-black/50 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                                <ImagePlus className="h-4 w-4" />
                                Replace
                            </span>
                            <input
                                id="edit-thumbnail"
                                type="file"
                                accept="image/*"
                                onChange={handleThumbnailChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            disabled={isSaving}
                            onClick={onClose}
                            className="rounded-full border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:opacity-60"
                        >
                            {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                            Save changes
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
