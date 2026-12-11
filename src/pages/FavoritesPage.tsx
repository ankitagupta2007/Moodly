import { useMemo, useState } from 'react';
import { FolderPlus, Heart, Plus, Trash2 } from 'lucide-react';
import { CategoryChip } from '../components/CategoryChip';
import { EmptyState } from '../components/EmptyState';
import { SearchBar } from '../components/SearchBar';
import { useStudio } from '../context/StudioContext';
import type { AppRoute, GalleryItem } from '../types/moodly';

interface FavoritesPageProps {
  onNavigate: (route: AppRoute) => void;
  onAddToBoard: (item: GalleryItem) => void;
  onPreviewImage: (item: GalleryItem) => void;
}

export function FavoritesPage({
  onNavigate,
  onAddToBoard,
  onPreviewImage,
}: FavoritesPageProps) {
  const {
    favorites,
    collections,
    allGalleryImages,
    toggleFavorite,
    createCollection,
    deleteCollection,
    assignFavoriteToCollection,
  } = useStudio();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCollectionId, setSelectedCollectionId] = useState('all');
  const [newColName, setNewColName] = useState('');
  const [creatingCol, setCreatingCol] = useState(false);

  const categories = useMemo(() => {
    const cats = new Set<string>(['All']);
    favorites.forEach((f) => cats.add(f.category));
    return Array.from(cats);
  }, [favorites]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return favorites.filter((fav) => {
      if (selectedCollectionId !== 'all' && fav.collectionId !== selectedCollectionId) {
        return false;
      }
      if (selectedCategory !== 'All' && fav.category !== selectedCategory) return false;
      if (!q) return true;
      return `${fav.title} ${fav.category}`.toLowerCase().includes(q);
    });
  }, [favorites, selectedCollectionId, selectedCategory, search]);

  const toGalleryItem = (fav: typeof favorites[number]): GalleryItem => {
    const found = allGalleryImages.find((g) => g.id === fav.imageId);
    if (found) return found;
    return {
      id: fav.imageId,
      ownerId: fav.userId,
      imageUrl: fav.imageUrl,
      title: fav.title,
      category: fav.category,
      tags: [],
      aspectRatio: '3:4',
      palette: [],
      visibility: 'private',
      createdAt: fav.createdAt,
    };
  };

  return (
    <div className="space-y-8 pb-16">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <div>
          <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
            Personal Library · {favorites.length} Saved
          </p>
          <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
            Favorites &amp; Collections
          </h1>
        </div>

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search saved inspiration..."
          className="w-full md:w-64"
        />
      </div>

      {/* Collections Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif-editorial text-xl font-semibold text-[#242321] dark:text-[#F4F1EC]">
            Collections
          </h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newColName.trim()) return;
              setCreatingCol(true);
              try {
                await createCollection(newColName.trim(), '');
                setNewColName('');
              } finally {
                setCreatingCol(false);
              }
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              maxLength={80}
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="New collection name..."
              className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-xs text-[#242321] dark:text-[#F4F1EC] focus:outline-none focus:border-[#C5A6A0]"
            />
            <button
              type="submit"
              disabled={!newColName.trim() || creatingCol}
              className="px-3 py-1.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CategoryChip
            label={`All Saved (${favorites.length})`}
            active={selectedCollectionId === 'all'}
            onClick={() => setSelectedCollectionId('all')}
          />
          {collections.map((col) => {
            const count = favorites.filter((f) => f.collectionId === col.id).length;
            return (
              <div key={col.id} className="inline-flex items-center gap-1">
                <CategoryChip
                  label={`${col.name} (${count})`}
                  active={selectedCollectionId === col.id}
                  onClick={() => setSelectedCollectionId(col.id)}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (selectedCollectionId === col.id) setSelectedCollectionId('all');
                    void deleteCollection(col.id);
                  }}
                  aria-label={`Delete collection ${col.name}`}
                  className="p-1 text-[#85817B] hover:text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Category Filter */}
      {categories.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => (
            <CategoryChip
              key={cat}
              label={cat}
              active={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
            />
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-6 h-6" />}
          title="No saved inspiration yet"
          description="Tap Save on any image across Discover, Explore, or the Gallery to collect it here and organize into folders."
          actionLabel="Explore Visuals"
          onAction={() => onNavigate('explore')}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((fav) => {
            const gItem = toGalleryItem(fav);
            return (
              <article
                key={fav.id}
                className="rounded-2xl overflow-hidden bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] flex flex-col justify-between"
              >
                <div
                  onClick={() => onPreviewImage(gItem)}
                  className="aspect-[4/5] bg-[#EFECE6] dark:bg-[#262320] overflow-hidden cursor-pointer"
                >
                  <img
                    src={fav.imageUrl}
                    alt={fav.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] truncate">
                      {fav.title}
                    </h3>
                    <p className="text-xs text-[#85817B] dark:text-[#A59F97]">
                      {fav.category}
                    </p>
                  </div>

                  {collections.length > 0 && (
                    <select
                      aria-label={`Assign ${fav.title} to collection`}
                      value={fav.collectionId || ''}
                      onChange={(e) => assignFavoriteToCollection(fav.id, e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#FAF9F6] dark:bg-[#141312] border border-[#EBE8E2] dark:border-[#2E2B27] text-xs text-[#242321] dark:text-[#F4F1EC]"
                    >
                      <option value="">Unassigned</option>
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => onAddToBoard(gItem)}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-xs font-medium inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FolderPlus className="w-3.5 h-3.5" />
                      <span>Add to Board</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(gItem)}
                      aria-label={`Remove ${fav.title} from favorites`}
                      className="p-2 rounded-xl border border-[#EBE8E2] dark:border-[#2E2B27] text-[#85817B] hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
