"use client";

import { useMemo, useState, useTransition } from "react";
import { CATEGORIES, type WatchStatus, type WatchlistItem } from "@/lib/categories";
import { logoutAction } from "@/app/actions/auth";
import {
  addWatchlistAction,
  updateWatchlistAction,
  toggleStatusAction,
  deleteWatchlistAction,
} from "@/app/actions/watchlist";

type Props = {
  username: string;
  initialItems: WatchlistItem[];
};

export function WatchlistClient({ username, initialItems }: Props) {
  const [activeTab, setActiveTab] = useState<WatchStatus>("watchlist");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState<"newest" | "title" | "year">("newest");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WatchlistItem | null>(null);
  const [randomPick, setRandomPick] = useState<WatchlistItem | null>(null);
  const [formError, setFormError] = useState("");
  const [isPending, startTransition] = useTransition();

  const normalizedItems = useMemo(
    () =>
      initialItems.map((item) => ({
        ...item,
        status: (item.status === "watched" ? "watched" : "watchlist") as WatchStatus,
      })),
    [initialItems]
  );

  const watchlistCount = useMemo(
    () => normalizedItems.filter((i) => i.status === "watchlist").length,
    [normalizedItems]
  );

  const watchedCount = useMemo(
    () => normalizedItems.filter((i) => i.status === "watched").length,
    [normalizedItems]
  );

  const tabItems = useMemo(
    () => normalizedItems.filter((i) => i.status === activeTab),
    [normalizedItems, activeTab]
  );

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = tabItems.filter((item) => {
      const matchCat =
        selectedCategory === "All Categories" || item.category === selectedCategory;
      const matchSearch =
        !term ||
        item.title.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term) ||
        String(item.release_year ?? "").includes(term) ||
        (item.notes ?? "").toLowerCase().includes(term);
      return matchCat && matchSearch;
    });

    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "year") {
      return [...list].sort(
        (a, b) => (b.release_year ?? 0) - (a.release_year ?? 0)
      );
    }
    return list;
  }, [tabItems, search, selectedCategory, sortBy]);

  function switchTab(tab: WatchStatus) {
    setActiveTab(tab);
    setRandomPick(null);
  }

  function openAddModal() {
    setEditingItem(null);
    setFormError("");
    setIsModalOpen(true);
  }

  function openEditModal(item: WatchlistItem) {
    setEditingItem(item);
    setFormError("");
    setIsModalOpen(true);
  }

  function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setFormError("");

    startTransition(async () => {
      const res = editingItem
        ? await updateWatchlistAction(formData)
        : await addWatchlistAction(formData);

      if (res?.error) {
        setFormError(res.error);
      } else {
        setIsModalOpen(false);
        setEditingItem(null);
      }
    });
  }

  function handleToggleStatus(item: WatchlistItem) {
    const nextStatus: WatchStatus =
      item.status === "watched" ? "watchlist" : "watched";
    startTransition(async () => {
      await toggleStatusAction(item.id, nextStatus);
      if (randomPick?.id === item.id) setRandomPick(null);
    });
  }

  function handleDelete(item: WatchlistItem) {
    if (!confirm(`Delete "${item.title}"?`)) return;
    startTransition(async () => {
      await deleteWatchlistAction(item.id);
      if (randomPick?.id === item.id) setRandomPick(null);
    });
  }

  function handleRandomPick() {
    if (filteredItems.length === 0) return;
    const picked =
      filteredItems[Math.floor(Math.random() * filteredItems.length)];
    setRandomPick(picked);
  }

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* Sticky Netflix-Style Navbar */}
      <header className="sticky top-0 z-30 bg-gradient-to-b from-black/95 to-[#141414]/90 backdrop-blur-md border-b border-white/10">
        <div className="w-full px-4 sm:px-6 lg:px-10 py-3.5 flex items-center justify-between gap-4">
          {/* Left: Brand + Inline Nav Links */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5 select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/popflix-logo.png"
                alt="PopFlix"
                className="w-7 h-7 rounded-md"
              />
              <span className="text-xl sm:text-2xl font-black tracking-wider text-[#E50914]">
                POPFLIX
              </span>
            </div>

            <nav className="hidden sm:flex items-center gap-5">
              <button
                onClick={() => switchTab("watchlist")}
                className={`text-sm font-semibold transition cursor-pointer flex items-center gap-2 py-1 border-b-2 ${
                  activeTab === "watchlist"
                    ? "text-white border-[#E50914]"
                    : "text-neutral-400 border-transparent hover:text-neutral-200"
                }`}
              >
                <span>My Watchlist</span>
                <span className="text-[11px] bg-white/10 text-neutral-300 px-1.5 py-0.5 rounded">
                  {watchlistCount}
                </span>
              </button>

              <button
                onClick={() => switchTab("watched")}
                className={`text-sm font-semibold transition cursor-pointer flex items-center gap-2 py-1 border-b-2 ${
                  activeTab === "watched"
                    ? "text-white border-[#E50914]"
                    : "text-neutral-400 border-transparent hover:text-neutral-200"
                }`}
              >
                <span>Watched</span>
                <span className="text-[11px] bg-white/10 text-neutral-300 px-1.5 py-0.5 rounded">
                  {watchedCount}
                </span>
              </button>
            </nav>
          </div>

          {/* Right: Actions & User */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {activeTab === "watchlist" && (
              <button
                onClick={handleRandomPick}
                disabled={filteredItems.length === 0}
                className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 disabled:opacity-35 text-white rounded-md transition cursor-pointer whitespace-nowrap"
                title="Surprise Me"
              >
                🎲 <span className="hidden sm:inline">Surprise Me</span>
                <span className="sm:hidden">Random</span>
              </button>
            )}

            <button
              onClick={openAddModal}
              className="px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold bg-[#E50914] hover:bg-[#F40612] text-white rounded-md transition cursor-pointer whitespace-nowrap"
            >
              + Add
            </button>

            <div className="hidden md:flex items-center gap-2 pl-2 border-l border-white/15">
              <span className="w-7 h-7 rounded bg-[#E50914]/25 border border-[#E50914]/50 text-[#ff6b72] text-xs font-bold flex items-center justify-center uppercase">
                {username.slice(0, 1)}
              </span>
              <span className="text-xs text-neutral-300 font-medium">
                {username}
              </span>
            </div>

            <form action={logoutAction}>
              <button
                type="submit"
                className="px-2 sm:px-2.5 py-1.5 text-xs text-neutral-400 hover:text-white transition cursor-pointer whitespace-nowrap"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Subtle Cinema Hero Banner */}
      <div
        className="border-b border-white/5"
        style={{
          background:
            "radial-gradient(ellipse 80% 100% at 50% 0%, rgba(229, 9, 20, 0.16), transparent 75%)",
        }}
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 pt-7 pb-6">
          {/* Mobile Tabs */}
          <div className="flex sm:hidden gap-2 mb-5">
            <button
              onClick={() => switchTab("watchlist")}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition cursor-pointer ${
                activeTab === "watchlist"
                  ? "bg-[#E50914] text-white"
                  : "bg-[#222222] text-neutral-400"
              }`}
            >
              Watchlist ({watchlistCount})
            </button>
            <button
              onClick={() => switchTab("watched")}
              className={`flex-1 py-2 text-xs font-bold rounded-md transition cursor-pointer ${
                activeTab === "watched"
                  ? "bg-[#E50914] text-white"
                  : "bg-[#222222] text-neutral-400"
              }`}
            >
              Watched ({watchedCount})
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E50914] mb-1">
                {activeTab === "watchlist" ? "Up Next" : "Archive"}
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {activeTab === "watchlist" ? "My Watchlist" : "Watched Library"}
              </h1>
            </div>
            <p className="text-xs text-neutral-400">
              Showing{" "}
              <span className="text-white font-semibold">
                {filteredItems.length}
              </span>{" "}
              of {tabItems.length} titles
            </p>
          </div>
        </div>
      </div>

      <main className="w-full px-4 sm:px-6 lg:px-10 py-6">
        {/* Random Pick Spotlight */}
        {randomPick && (
          <div className="mb-6 bg-gradient-to-r from-[#2A0A0D] via-[#1F1516] to-[#1B1B1B] border border-[#E50914]/40 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#E50914] mb-1">
                🎲 Featured Pick Tonight
              </p>
              <p className="text-lg sm:text-xl font-extrabold text-white">
                {randomPick.title}
              </p>
              <p className="text-xs text-neutral-300 mt-1">
                {randomPick.category}
                {randomPick.release_year ? ` • ${randomPick.release_year}` : ""}
                {randomPick.notes ? ` • ${randomPick.notes}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => handleToggleStatus(randomPick)}
                disabled={isPending}
                className="px-3.5 py-2 text-xs font-bold bg-white text-black hover:bg-neutral-200 rounded-md transition cursor-pointer"
              >
                ✓ Mark Watched
              </button>
              <button
                onClick={() => setRandomPick(null)}
                className="px-3 py-2 text-xs text-neutral-400 hover:text-white transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row gap-2.5 mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles, categories, or notes..."
            className="flex-1 px-4 py-2.5 text-sm bg-[#1F1F1F] border border-white/10 rounded-lg text-white placeholder-neutral-500 focus:outline-none focus:border-white/40 transition"
          />

          <div className="grid grid-cols-2 sm:flex gap-2.5">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto px-3 py-2.5 text-sm bg-[#1F1F1F] border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/40 cursor-pointer"
            >
              <option value="All Categories">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "newest" | "title" | "year")
              }
              className="w-full sm:w-auto px-3 py-2.5 text-sm bg-[#1F1F1F] border border-white/10 rounded-lg text-white focus:outline-none focus:border-white/40 cursor-pointer"
            >
              <option value="newest">Newest Added</option>
              <option value="year">Release Year</option>
              <option value="title">Title (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Netflix-Style Dark List */}
        {filteredItems.length === 0 ? (
          <div className="bg-[#1B1B1B] border border-white/10 rounded-xl p-12 text-center">
            <p className="text-base font-bold text-white">
              {activeTab === "watchlist"
                ? "Your watchlist is empty"
                : "No watched titles yet"}
            </p>
            <p className="text-sm text-neutral-400 mt-1.5 mb-5">
              {activeTab === "watchlist"
                ? "Add a movie or series you want to watch next."
                : "Mark titles as watched from your watchlist or add one directly."}
            </p>
            <button
              onClick={openAddModal}
              className="px-5 py-2.5 text-sm font-bold bg-[#E50914] hover:bg-[#F40612] text-white rounded-md transition cursor-pointer"
            >
              {activeTab === "watchlist" ? "+ Add to Watchlist" : "+ Add Watched"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="group bg-[#1B1B1B] border border-white/10 hover:border-[#E50914]/60 hover:bg-[#242424] rounded-xl p-4 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition"
              >
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 sm:mt-0 ${
                      item.status === "watched"
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                        : "bg-white/5 text-neutral-300 border border-white/10 group-hover:bg-[#E50914] group-hover:text-white group-hover:border-[#E50914] transition"
                    }`}
                  >
                    {item.status === "watched" ? "✓" : "▶"}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-sm sm:text-base text-white leading-snug break-words">
                      {item.title}
                      {item.release_year && (
                        <span className="text-xs font-medium text-neutral-400 ml-1.5">
                          ({item.release_year})
                        </span>
                      )}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="text-[11px] font-semibold bg-white/10 text-neutral-300 px-2 py-0.5 rounded whitespace-nowrap">
                        {item.category}
                      </span>
                      {item.notes && (
                        <span className="text-xs text-neutral-400 break-words">
                          {item.notes}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/5 sm:pt-0 sm:border-t-0 shrink-0">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    disabled={isPending}
                    className={`flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer whitespace-nowrap ${
                      item.status === "watchlist"
                        ? "bg-white text-black hover:bg-neutral-200"
                        : "bg-white/10 text-neutral-200 hover:bg-white/20"
                    }`}
                    title={
                      item.status === "watchlist"
                        ? "Mark as Watched"
                        : "Move back to Watchlist"
                    }
                  >
                    {item.status === "watchlist" ? "✓ Watched" : "↩ Watchlist"}
                  </button>
                  <button
                    onClick={() => openEditModal(item)}
                    className="px-3 py-1.5 text-xs font-medium text-neutral-300 bg-white/5 hover:bg-white/15 border border-white/10 rounded-md transition cursor-pointer whitespace-nowrap"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={isPending}
                    className="px-3 py-1.5 text-xs font-medium text-red-400 bg-[#E50914]/10 hover:bg-[#E50914]/25 border border-[#E50914]/30 rounded-md transition cursor-pointer whitespace-nowrap"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Netflix-Style Dark Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#181818] border border-white/15 rounded-xl p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-5">
              {editingItem ? "Edit Title" : "Add Movie / Series"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              {editingItem && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1.5">
                  Title *
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={editingItem?.title ?? ""}
                  placeholder="e.g. Stranger Things"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#262626] border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1.5">
                    Category
                  </label>
                  <select
                    name="category"
                    defaultValue={editingItem?.category ?? CATEGORIES[0]}
                    className="w-full px-3 py-2.5 text-sm bg-[#262626] border border-white/10 rounded-md text-white focus:outline-none focus:border-white"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue={editingItem?.status ?? activeTab}
                    className="w-full px-3 py-2.5 text-sm bg-[#262626] border border-white/10 rounded-md text-white focus:outline-none focus:border-white"
                  >
                    <option value="watchlist">Watchlist</option>
                    <option value="watched">Watched</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1.5">
                    Year
                  </label>
                  <input
                    name="release_year"
                    type="number"
                    min={1888}
                    max={2100}
                    defaultValue={editingItem?.release_year ?? ""}
                    placeholder="2024"
                    className="w-full px-3 py-2.5 text-sm bg-[#262626] border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 uppercase tracking-wider mb-1.5">
                  Short Note (optional)
                </label>
                <input
                  name="notes"
                  type="text"
                  defaultValue={editingItem?.notes ?? ""}
                  placeholder="e.g. 2007 • Recommended by a friend"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#262626] border border-white/10 rounded-md text-white placeholder-neutral-500 focus:outline-none focus:border-white"
                />
              </div>

              {formError && (
                <p className="text-sm text-red-300 bg-[#E50914]/15 border border-[#E50914]/40 rounded-md px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-neutral-300 bg-white/5 hover:bg-white/15 border border-white/10 rounded-md transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 text-sm font-bold bg-[#E50914] hover:bg-[#F40612] disabled:opacity-50 text-white rounded-md transition cursor-pointer"
                >
                  {isPending ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
