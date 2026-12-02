import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiChevronDown,
  FiSearch,
  FiUserCheck,
  FiUserPlus,
  FiUsers,
  FiX,
} from "react-icons/fi";
import {
  followUnfollowUser,
  getFollowSuggestions,
} from "../../profile/apis/friends&followers.api";

interface Suggestion {
  _id: string;
  name: string;
  username: string;
  photo?: string;
  followersCount?: number;
}

interface SuggestedFriendsProps {
  /** On small screens the card can be collapsed to save space */
  collapsible?: boolean;
}

// When searching we ask for a large batch so names that are not in the
// currently visible list can still be found.
const SEARCH_LIMIT = 200;

function matches(f: Suggestion, term: string) {
  const t = term.toLowerCase();
  return (
    f.name?.toLowerCase().includes(t) || f.username?.toLowerCase().includes(t)
  );
}

export default function SuggestedFriends({ collapsible = false }: SuggestedFriendsProps) {
  const [friends, setFriends] = useState<Suggestion[]>([]);
  const [results, setResults] = useState<Suggestion[]>([]);
  const [followed, setFollowed] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(5);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(!collapsible);

  const term = search.trim();

  // Default list (paged with "View more")
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await getFollowSuggestions(limit);
        if (!cancelled) setFriends(res.data.suggestions ?? []);
      } catch (error: any) {
        if (!cancelled)
          toast.error(error?.response?.data?.message ?? "Something went wrong");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [limit]);

  // Search across all suggestions (debounced)
  useEffect(() => {
    if (!term) {
      setResults([]);
      setSearching(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await getFollowSuggestions(SEARCH_LIMIT, term);
        const list: Suggestion[] = res.data.suggestions ?? [];
        if (!cancelled) setResults(list.filter((f) => matches(f, term)));
      } catch (error: any) {
        if (!cancelled)
          toast.error(error?.response?.data?.message ?? "Something went wrong");
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [term]);

  async function handleFollow(id: string) {
    try {
      await followUnfollowUser(id);
      setFollowed((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? "Something went wrong");
    }
  }

  const isSearching = term.length > 0;
  // Show instant local matches while the server search is still running
  const shown = isSearching
    ? searching && results.length === 0
      ? friends.filter((f) => matches(f, term))
      : results
    : friends;
  const busy = isSearching ? searching && shown.length === 0 : loading;

  return (
    <section className="rounded-2xl bg-white p-4 shadow-md">
      {/* Title */}
      <button
        type="button"
        onClick={() => collapsible && setOpen((o) => !o)}
        className={`flex w-full items-center justify-between gap-2 text-left ${
          collapsible ? "cursor-pointer" : "cursor-default"
        }`}
        aria-expanded={open}
      >
        <h3 className="flex items-center gap-2 text-lg font-bold text-[#00298d]">
          <FiUsers size={20} /> Suggested Friends
        </h3>
        <span className="flex items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-sm font-semibold text-gray-600">
            {isSearching ? shown.length : friends.length}
          </span>
          {collapsible && (
            <FiChevronDown
              className={`text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            />
          )}
        </span>
      </button>

      {open && (
        <>
          {/* Search */}
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 ring-blue-200 transition focus-within:bg-white focus-within:ring-2">
            <FiSearch className="shrink-0 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or username..."
              className="w-full border-0 bg-transparent p-0 text-sm outline-none focus:ring-0"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-gray-500 hover:bg-gray-200"
              >
                <FiX size={14} />
              </button>
            )}
          </div>

          <ul className="mt-3 flex max-h-[60vh] flex-col gap-3 overflow-y-auto">
            {busy && (
              <li className="p-4 text-center text-gray-500">
                {isSearching ? "Searching..." : "Loading..."}
              </li>
            )}

            {!busy && shown.length === 0 && (
              <li className="p-4 text-center text-gray-500">
                {isSearching ? `No users found for "${term}"` : "No suggestions"}
              </li>
            )}

            {shown.map((f) => {
              const isFollowed = followed.has(f._id);
              return (
                <li key={f._id} className="rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-3">
                    <Link to={`/profile/${f._id}`} className="shrink-0">
                      <img
                        src={f.photo}
                        alt={f.name}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    </Link>

                    <Link to={`/profile/${f._id}`} className="min-w-0 flex-1">
                      <p className="truncate font-bold">{f.name}</p>
                      <p className="truncate text-sm text-gray-500">@{f.username}</p>
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleFollow(f._id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                        isFollowed
                          ? "bg-gray-100 text-gray-600"
                          : "bg-blue-50 text-blue-600 hover:bg-blue-100"
                      }`}
                    >
                      {isFollowed ? <FiUserCheck size={16} /> : <FiUserPlus size={16} />}
                      {isFollowed ? "Following" : "Follow"}
                    </button>
                  </div>

                  <span className="mt-2 inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500">
                    {f.followersCount ?? 0} followers
                  </span>
                </li>
              );
            })}
          </ul>

          {/* View more (only for the default list) */}
          {!isSearching && (
            <button
              type="button"
              onClick={() => setLimit((l) => l + 5)}
              className="mt-3 w-full rounded-xl border border-gray-100 py-2.5 font-semibold transition hover:bg-gray-50"
            >
              View more
            </button>
          )}
        </>
      )}
    </section>
  );
}
