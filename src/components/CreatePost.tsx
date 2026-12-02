import { useEffect, useRef, useState } from "react";
import {
  FiCheck,
  FiChevronDown,
  FiGlobe,
  FiImage,
  FiLock,
  FiSend,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { createPost } from "../apis/posts.actions.api";
import type { Post } from "../interfaces/post.interface";

const privacyOptions = [
  { value: "public", label: "Public", hint: "Anyone can see this post", icon: FiGlobe },
  { value: "following", label: "Followers", hint: "Only your followers", icon: FiUsers },
  { value: "only_me", label: "Only me", hint: "Only you can see it", icon: FiLock },
] as const;

interface CreatePostProps {
  user: { name: string; photo?: string } | null;
  onCreated: (post: Post) => void;
}

export default function CreatePost({ user, onCreated }: CreatePostProps) {
  const me = user;
  const fileRef = useRef<HTMLInputElement>(null);

  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [privacy, setPrivacy] = useState("public");
  const [preview, setPreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const privacyRef = useRef<HTMLDivElement>(null);

  const current =
    privacyOptions.find((o) => o.value === privacy) ?? privacyOptions[0];
  const CurrentIcon = current.icon;

  // Close privacy menu on outside click / Escape
  useEffect(() => {
    if (!privacyOpen) return;
    function onClick(e: MouseEvent) {
      if (privacyRef.current && !privacyRef.current.contains(e.target as Node)) {
        setPrivacyOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setPrivacyOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [privacyOpen]);

  useEffect(() => {
    if (!image) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const canPost = (body.trim() || image) && !sending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canPost) return;

    setSending(true);
    try {
      const res = await createPost(body.trim(), image ?? undefined ,privacy);
      onCreated(res.data.post); 
      setBody("");
      setImage(null);
      toast.success("Post created");
    } catch (error: any) {
      toast.error(error?.response?.data?.message ?? "Something went wrong");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl bg-white p-4 shadow-md sm:p-5">
      {/* User + privacy */}
      <div className="flex items-center gap-3">
        <img
          src={me?.photo}
          alt={me?.name}
          className="h-11 w-11 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
        />
        <div className="min-w-0">
          <p className="truncate font-bold">{me?.name}</p>

          <div className="relative mt-0.5" ref={privacyRef}>
            <button
              type="button"
              onClick={() => setPrivacyOpen((o) => !o)}
              aria-haspopup="listbox"
              aria-expanded={privacyOpen}
              title="Choose who can see your post"
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                privacyOpen
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <CurrentIcon size={13} />
              {current.label}
              <FiChevronDown
                size={13}
                className={`transition-transform duration-200 ${privacyOpen ? "rotate-180" : ""}`}
              />
            </button>

            <ul
              role="listbox"
              className={`absolute left-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-3rem)] origin-top-left rounded-2xl border border-slate-100 bg-white p-2 shadow-xl transition duration-150 ${
                privacyOpen
                  ? "visible scale-100 opacity-100"
                  : "invisible scale-95 opacity-0"
              }`}
            >
              <li className="px-3 pt-1 pb-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                Who can see your post?
              </li>
              {privacyOptions.map(({ value, label, hint, icon: Icon }) => {
                const active = value === privacy;
                return (
                  <li key={value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onClick={() => {
                        setPrivacy(value);
                        setPrivacyOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active ? "bg-blue-50" : "hover:bg-slate-100"
                      }`}
                    >
                      <span
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${
                          active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        <Icon size={16} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-800">{label}</span>
                        <span className="block truncate text-xs text-slate-500">{hint}</span>
                      </span>
                      {active && <FiCheck className="shrink-0 text-blue-600" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={`What's on your mind, ${me?.name?.trim() ?? ""}?`}
        rows={4}
        className="mt-4 w-full resize-none rounded-2xl border-gray-300 bg-gray-50 p-3 outline-none sm:p-4"
      />

      {/* Image preview */}
      {preview && (
        <div className="relative mt-3 w-fit">
          <img src={preview} alt="preview" className="max-h-64 rounded-xl object-cover" />
          <button
            type="button"
            aria-label="Remove image"
            onClick={() => setImage(null)}
            className="absolute top-2 right-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white"
          >
            <FiX size={16} />
          </button>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setImage(file);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-green-600 hover:bg-gray-100"
        >
          <FiImage size={20} /> Photo
        </button>

        <button
          type="submit"
          disabled={!canPost}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-40 sm:px-6"
        >
          {sending ? "Posting..." : "Post"} <FiSend size={16} />
        </button>
      </div>
    </form>
  );
}

