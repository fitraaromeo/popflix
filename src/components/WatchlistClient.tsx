"use client";

import { useMemo, useState, useTransition } from "react";
import { CATEGORIES, type WatchlistItem } from "@/lib/categories";
import { logoutAction } from "@/app/actions/auth";
import {
  addWatchlistAction,
  updateWatchlistAction,
  deleteWatchlistAction,
} from "@/app/actions/watchlist";

type Props = {
  username: string;
  initialItems: WatchlistItem[];
};

export function WatchlistClient({ username, initialItems }: Props) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua Kategori");
  const [sortBy, setSortBy] = useState<"newest" | "title">("newest");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<WatchlistItem | null>(null);
  const [randomPick, setRandomPick] = useState<WatchlistItem | null>(null);
  const [formError, setFormError] = useState("");
  const [isPending, startTransition] = useTransition();

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = initialItems.filter((item) => {
      const matchCat =
        selectedCategory === "Semua Kategori" || item.category === selectedCategory;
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
  }, [initialItems, search, selectedCategory, sortBy]);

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

  function handleDelete(item: WatchlistItem) {
    if (!confirm(`Hapus "${item.title}" dari Watchlist?`)) return;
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
              <p className="text-xs text-gray-500">Halo, {username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRandomPick}
              disabled={filteredItems.length === 0}
              className="px-3 py-2 text-xs sm:text-sm font-medium bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-40 rounded-lg cursor-pointer"
            >
              🎲 Pilih Acak
            </button>
            <button
              onClick={openAddModal}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
            >
              + Tambah
            </button>
            <form action={logoutAction}>
              <button
                type="submit"
                className="px-3 py-2 text-xs sm:text-sm text-gray-500 hover:text-gray-800 cursor-pointer"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Random Pick Banner */}
        {randomPick && (
          <div className="mb-5 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-rose-600">
                🎲 Rekomendasi Acak Untukmu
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
              Tutup
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul atau kategori..."
            className="flex-1 px-3.5 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
          />

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
          >
            <option value="Semua Kategori">Semua Kategori</option>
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
            <option value="newest">Terbaru</option>
            <option value="title">Judul (A–Z)</option>
          </select>
        </div>

        {/* Count Info */}
        <p className="text-xs text-gray-500 mb-3">
          Menampilkan <span className="font-semibold text-gray-700">{filteredItems.length}</span> dari{" "}
          {initialItems.length} Watchlist
        </p>

        {/* Watchlist List */}
        {filteredItems.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-xl p-10 text-center">
            <p className="font-semibold text-gray-800">Belum ada film di Watchlist</p>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              Tambahkan judul film atau series pertamamu sekarang.
            </p>
            <button
              onClick={openAddModal}
              className="px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 text-white rounded-lg cursor-pointer"
            >
              + Tambah Watchlist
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

                <div className="flex items-center gap-2 shrink-0">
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
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal Tambah / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900 mb-4">
              {editingItem ? "Edit Watchlist" : "Tambah ke Watchlist"}
            </h2>

            <form onSubmit={handleSave} className="space-y-4">
              {editingItem && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul *
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={editingItem?.title ?? ""}
                  placeholder="Contoh: Queen of Tears"
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Kategori
                </label>
                <select
                  name="category"
                  defaultValue={editingItem?.category ?? "Drakor"}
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
                  Keterangan singkat (opsional)
                </label>
                <input
                  name="notes"
                  type="text"
                  defaultValue={editingItem?.notes ?? ""}
                  placeholder="Contoh: Rekomendasi teman"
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
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 text-sm font-semibold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg cursor-pointer"
                >
                  {isPending ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}