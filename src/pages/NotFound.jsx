import { Link } from "react-router-dom";
import { PlaySquare } from "lucide-react";

export default function NotFound() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#0f0f0f] px-4 text-center text-zinc-100">
            <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-600/15 text-red-500">
                <PlaySquare className="h-6 w-6" />
            </span>
            <h1 className="text-4xl font-bold text-white">404</h1>
            <p className="mt-2 text-sm text-zinc-400">
                The page you&apos;re looking for doesn&apos;t exist.
            </p>
            <Link
                to="/"
                className="mt-6 rounded-full bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
            >
                Back to Home
            </Link>
        </div>
    );
}
