import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AddToBoardModal } from './components/AddToBoardModal';
import { CreateBoardDialog } from './components/CreateBoardDialog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ImageLightbox } from './components/ImageLightbox';
import { MobileNavigation } from './components/MobileNavigation';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastNotification } from './components/ToastNotification';
import { UploadDialog } from './components/UploadDialog';
import { AuthProvider, useAuth } from './context/AuthContext';
import { StudioProvider, useStudio } from './context/StudioContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { BoardEditorPage } from './pages/BoardEditorPage';
import { ColorStudioPage } from './pages/ColorStudioPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { ExplorePage } from './pages/ExplorePage';
import { FavoritesPage } from './pages/FavoritesPage';
import { GalleryPage } from './pages/GalleryPage';
import { MusePage } from './pages/MusePage';
import { MyBoardsPage } from './pages/MyBoardsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import type { AppRoute, GalleryItem, MoodBoard } from './types/moodly';

type PendingAddTarget =
  | { kind: 'image'; item: GalleryItem }
  | { kind: 'palette'; colors: string[]; name: string };

function StudioShell() {
  const { settings } = useAuth();
  const {
    userBoards,
    curatedBoards,
    publicBoards,
    allGalleryImages,
    isFavorited,
    toggleFavorite,
    createBoard,
    updateBoard,
    duplicateBoard,
    addImageToBoard,
    addPaletteToBoard,
    uploadGalleryImage,
  } = useStudio();

  const [route, setRoute] = useState<AppRoute>('discover');
  const [activeBoard, setActiveBoard] = useState<MoodBoard | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Dialog states
  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<MoodBoard | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [pendingAdd, setPendingAdd] = useState<PendingAddTarget | null>(null);

  // Sync active board reference if metadata updates
  useEffect(() => {
    if (!activeBoard) return;
    const updated =
      userBoards.find((b) => b.id === activeBoard.id) ||
      curatedBoards.find((c) => c.board.id === activeBoard.id)?.board ||
      publicBoards.find((b) => b.id === activeBoard.id);
    if (updated) {
      setActiveBoard(updated);
    }
  }, [userBoards, curatedBoards, publicBoards, activeBoard]);

  const navigate = (nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (nextRoute !== 'editor') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openBoard = (board: MoodBoard) => {
    setActiveBoard(board);
    setRoute('editor');
  };

  const handleDuplicateAndOpen = async (board: MoodBoard) => {
    const cloned = await duplicateBoard(board);
    openBoard(cloned);
  };

  const lightboxIndex = useMemo(() => {
    if (!lightboxItem) return -1;
    return allGalleryImages.findIndex((i) => i.id === lightboxItem.id);
  }, [lightboxItem, allGalleryImages]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#141312] text-[#242321] dark:text-[#F4F1EC]">
      <Navbar
        activeRoute={route}
        onNavigate={navigate}
        onOpenCreateBoard={() => {
          setEditingBoard(null);
          setCreateBoardOpen(true);
        }}
        onToggleMobileMenu={() => setMobileMenuOpen(true)}
      />

      <div className="flex flex-1 min-h-0">
        <Sidebar
          activeRoute={route}
          onNavigate={navigate}
          searchQuery={searchQuery}
          onSearchChange={(q) => {
            setSearchQuery(q);
            if (q && route !== 'explore') {
              setRoute('explore');
            }
          }}
          onOpenUpload={() => setUploadOpen(true)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="flex-1 min-w-0 px-4 md:px-8 pt-6 pb-20 lg:pb-8">
          <motion.div
            key={route + (activeBoard?.id || '')}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16 }}
            className="max-w-7xl mx-auto h-full"
          >
            {route === 'discover' && (
              <DiscoverPage
                onNavigate={navigate}
                onOpenCreateBoard={() => {
                  setEditingBoard(null);
                  setCreateBoardOpen(true);
                }}
                onOpenBoard={openBoard}
                onDuplicateBoard={handleDuplicateAndOpen}
                onPreviewImage={setLightboxItem}
                onAddToBoard={(item) => setPendingAdd({ kind: 'image', item })}
              />
            )}

            {route === 'explore' && (
              <ExplorePage
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onPreviewImage={setLightboxItem}
                onAddToBoard={(item) => setPendingAdd({ kind: 'image', item })}
              />
            )}

            {route === 'boards' && (
              <MyBoardsPage
                onOpenBoard={openBoard}
                onOpenCreateBoard={() => {
                  setEditingBoard(null);
                  setCreateBoardOpen(true);
                }}
                onEditBoard={(b) => {
                  setEditingBoard(b);
                  setCreateBoardOpen(true);
                }}
                onDuplicateBoard={handleDuplicateAndOpen}
                onNavigate={navigate}
              />
            )}

            {route === 'editor' && activeBoard && (
              <BoardEditorPage
                board={activeBoard}
                onBack={() => navigate('boards')}
                onClonedToEditable={(newBoard) => openBoard(newBoard)}
              />
            )}

            {route === 'gallery' && (
              <GalleryPage
                onOpenUpload={() => setUploadOpen(true)}
                onPreviewImage={setLightboxItem}
                onAddToBoard={(item) => setPendingAdd({ kind: 'image', item })}
              />
            )}

            {route === 'colors' && (
              <ColorStudioPage
                onAddPaletteToBoard={(colors, name) =>
                  setPendingAdd({ kind: 'palette', colors, name })
                }
              />
            )}

            {route === 'muse' && (
              <MusePage
                onSearchKeyword={(kw) => {
                  setSearchQuery(kw);
                  navigate('explore');
                }}
                onBoardCreated={(board) => openBoard(board)}
              />
            )}

            {route === 'favorites' && (
              <FavoritesPage
                onNavigate={navigate}
                onAddToBoard={(item) => setPendingAdd({ kind: 'image', item })}
                onPreviewImage={setLightboxItem}
              />
            )}

            {route === 'profile' && (
              <ProfilePage
                onNavigate={navigate}
                onOpenBoard={openBoard}
                onDuplicateBoard={handleDuplicateAndOpen}
              />
            )}

            {route === 'settings' && <SettingsPage />}
          </motion.div>
        </main>
      </div>

      {route !== 'editor' && (
        <MobileNavigation activeRoute={route} onNavigate={navigate} />
      )}

      {/* Global Dialogs */}
      <CreateBoardDialog
        open={createBoardOpen}
        editingBoard={editingBoard}
        defaultVisibility={settings?.defaultVisibility || 'private'}
        onClose={() => {
          setCreateBoardOpen(false);
          setEditingBoard(null);
        }}
        onSubmit={async (data) => {
          if (editingBoard) {
            await updateBoard(editingBoard.id, data);
          } else {
            const created = await createBoard(data, [
              {
                type: 'heading',
                text: data.title,
                x: 80,
                y: 60,
                width: 420,
                height: 76,
                rotation: 0,
                zIndex: 1,
                color: data.canvasBg === '#1E1B18' ? '#F4F1EC' : '#242321',
                fontFamily: 'Cormorant Garamond',
                fontSize: 42,
              },
            ]);
            openBoard(created);
          }
        }}
      />

      <UploadDialog
        open={uploadOpen}
        boards={userBoards}
        onClose={() => setUploadOpen(false)}
        onUpload={async (data) => {
          const created = await uploadGalleryImage(data);
          if (data.targetBoardId) {
            await addImageToBoard(data.targetBoardId, {
              imageUrl: created.imageUrl,
              title: created.title,
            });
          }
        }}
      />

      <AddToBoardModal
        open={Boolean(pendingAdd)}
        title={
          pendingAdd?.kind === 'image'
            ? pendingAdd.item.title
            : pendingAdd?.name || 'Color Palette'
        }
        boards={userBoards}
        onClose={() => setPendingAdd(null)}
        onSelectBoard={async (boardId) => {
          if (!pendingAdd) return;
          if (pendingAdd.kind === 'image') {
            await addImageToBoard(boardId, {
              imageUrl: pendingAdd.item.imageUrl,
              title: pendingAdd.item.title,
            });
          } else {
            await addPaletteToBoard(boardId, pendingAdd.colors);
          }
        }}
        onCreateNewBoard={async (name) => {
          if (!pendingAdd) return;
          if (pendingAdd.kind === 'image') {
            await createBoard(
              {
                title: name,
                description: '',
                coverImage: pendingAdd.item.imageUrl,
                theme: pendingAdd.item.category,
                visibility: settings?.defaultVisibility || 'private',
                canvasBg: '#FAF9F6',
              },
              [
                {
                  type: 'image',
                  imageUrl: pendingAdd.item.imageUrl,
                  caption: pendingAdd.item.title,
                  x: 120,
                  y: 120,
                  width: 280,
                  height: 360,
                  rotation: 0,
                  zIndex: 1,
                },
              ]
            );
          } else {
            await createBoard(
              {
                title: name,
                description: '',
                coverImage: '',
                theme: 'Color Inspiration',
                visibility: settings?.defaultVisibility || 'private',
                canvasBg: pendingAdd.colors[0] || '#FAF9F6',
              },
              [
                {
                  type: 'swatch',
                  swatchColors: pendingAdd.colors,
                  x: 120,
                  y: 140,
                  width: 320,
                  height: 96,
                  rotation: 0,
                  zIndex: 1,
                },
              ]
            );
          }
        }}
      />

      <ImageLightbox
        item={lightboxItem}
        hasPrev={lightboxIndex > 0}
        hasNext={lightboxIndex >= 0 && lightboxIndex < allGalleryImages.length - 1}
        saved={lightboxItem ? isFavorited(lightboxItem.id) : false}
        onClose={() => setLightboxItem(null)}
        onPrev={() => {
          if (lightboxIndex > 0) setLightboxItem(allGalleryImages[lightboxIndex - 1]);
        }}
        onNext={() => {
          if (lightboxIndex >= 0 && lightboxIndex < allGalleryImages.length - 1) {
            setLightboxItem(allGalleryImages[lightboxIndex + 1]);
          }
        }}
        onToggleSave={toggleFavorite}
        onAddToBoard={(item) => setPendingAdd({ kind: 'image', item })}
      />

      <ToastNotification />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <StudioProvider>
              <StudioShell />
            </StudioProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
