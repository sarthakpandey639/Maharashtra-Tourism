"use client";

import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

export default function BookmarkButton({ slug, name }) {
    const { user, toggleBookmark } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const isSaved = Boolean(user?.bookmarks?.includes(slug));

    const handleClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!user) {
            const currentPath =
                typeof window !== "undefined"
                    ? `${window.location.pathname}${window.location.search}`
                    : pathname;
            router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
            return;
        }
        await toggleBookmark(slug);
    };
    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={isSaved ? `Remove ${name} from bookmarks` : `Bookmark ${name}`}
            title={isSaved ? "Saved to bookmarks" : "Bookmark this place"}
            className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full backdrop-blur transition ${isSaved
                ? "bg-leaf text-forest shadow"
                : "bg-forest/75 text-white hover:bg-forest"
                }`}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill={isSaved ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
        </button>
    );
}
