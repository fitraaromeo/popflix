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
  const [sortBy, setSortBy] = useState<"newest" | "title">("newest");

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
        (item.notes ?? "").toLowerCase().includes(term);
      return matchCat && matchSearch;
    });

    if (sortBy === "title") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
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
    <div className="min-h-screen bg-[#F7F8FA] text-gray-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🍿</span>
            <div>
              <h1 className="text-lg font-bold leading-tight">PopFlix</h1>
              <p className="text-xs text-gray-500">Hi, {username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === "watchlist" && (
              <button
                onClick={handleRandomPick}
                disabled={filteredItems.length === 0}
                className="px-3 py-2 text-xs sm:text-sm font-medium bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-40 rounded-lg cursor-pointer"
              >
                🎲 Pick Random
              </button>
            )}
            <button
              onClick={openAddModal}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
            >
              + Add
            </button>
            <form action={logoutAction}>
              <button
                type="submit"
                className="px-3 py-2 text-xs sm:text-sm text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Menu Tabs: Watchlist & Watched */}
        <div className="inline-flex bg-white border border-gray-200 rounded-xl p-1 mb-5">
          <button
            onClick={() => switchTab("watchlist")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2 ${
              activeTab === "watchlist"
                ? "bg-rose-600 text-white"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <span>Watchlist</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-md ${
                activeTab === "watchlist"
                  ? "bg-rose-500 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {watchlistCount}
            </span>
          </button>

          <button
            onClick={() => switchTab("watched")}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2 ${
              activeTab === "watched"
                ? "bg-rose-600 text-white"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
            }`}
          >
            <span>Watched</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-md ${
                activeTab === "watched"
                  ? "bg-rose-500 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {watchedCount}
            </span>
          </button>
        </div>

        {/* Random Pick Banner */}
        {randomPick && (
          <div className="mb-5 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-rose-600">
                🎲 Tonight&apos;s Random Pick
              </p>
              <p className="font-bold text-gray-900">{randomPick.title}</p>
              <p className="text-xs text-gray-600">
                {randomPick.category}
                {randomPick.notes ? ` • ${randomPick.notes}` : ""}
              </p>
            </div>
            <button
              onClick={() => setRandomPick(null)}
              className="text-xs text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or category..."
            className="flex-1 px-3.5 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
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
            onChange={(e) => setSortBy(e.target.value as "newest" | "title")}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
          >
            <option value="newest">Newest</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>

        {/* Count Info */}
        <p className="text-xs text-gray-500 mb-3">
          Showing{" "}
          <span className="font-semibold text-gray-700">
            {filteredItems.length}
          </span>{" "}
          of {tabItems.length} {activeTab === "watchlist" ? "watchlist" : "watched"} items
        </p>

        {/* Items List */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <p className="font-semibold text-gray-800">
              {activeTab === "watchlist"
                ? "Your watchlist is empty"
                : "No watched movies yet"}
            </p>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              {activeTab === "watchlist"
                ? "Add a movie or series you want to watch next."
                : "Mark items as watched from your watchlist or add one directly."}
            </p>
            <button
              onClick={openAddModal}
              className="px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
            >
              {activeTab === "watchlist" ? "+ Add to Watchlist" : "+ Add Watched"}
            </button>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100 overflow-hidden">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/70 transition"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">
                    {item.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs font-medium bg-gray-100 text-gray-700 px-2 py-0.5 rounded-md">
                      {item.category}
                    </span>
                    {item.notes && (
                      <span className="text-xs text-gray-500 truncate">
                        {item.notes}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    disabled={isPending}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border cursor-pointer ${
                      item.status === "watchlist"
                        ? "text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100"
                        : "text-gray-600 border-gray-200 bg-white hover:bg-gray-100"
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
                    className="px-2.5 py-1 text-xs font-medium text-gray-600 border border-gray-200 hover:bg-gray-100 rounded-md cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    disabled={isPending}
                    className="px-2.5 py-1 text-xs font-medium text-rose-600 border border-rose-200 hover:bg-rose-50 rounded-md cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingItem ? "Edit Item" : "Add Movie / Series"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              {editingItem && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title *
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={editingItem?.title ?? ""}
                  placeholder="e.g. Queen of Tears"
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    name="category"
                    defaultValue={editingItem?.category ?? CATEGORIES[0]}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Status
                  </label>
                  <select
                    name="status"
                    defaultValue={editingItem?.status ?? activeTab}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
                  >
                    <option value="watchlist">Watchlist</option>
                    <option value="watched">Watched</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Short Note (optional)
                </label>
                <input
                  name="notes"
                  type="text"
                  defaultValue={editingItem?.notes ?? ""}
                  placeholder="e.g. Recommended by a friend"
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
                />
              </div>

              {formError && (
                <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium border border-gray-200 hover:bg-gray-50 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg cursor-pointer"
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
