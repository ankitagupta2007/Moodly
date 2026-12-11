import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CURATED_BOARDS, CURATED_GALLERY_ITEMS } from '../data/curatedGallery';
import {
  addElementToBoardDoc,
  assignFavoriteCollectionDoc,
  createBoardWithElements,
  createCollectionDoc,
  createFavoriteDoc,
  createGalleryImageDoc,
  createPaletteDoc,
  deleteBoardAndElements,
  deleteCollectionDoc,
  deleteFavoriteDoc,
  deletePaletteDoc,
  fetchBoardElements,
  fetchPublicBoards,
  fetchUserAndPublicImages,
  fetchUserBoards,
  fetchUserCollections,
  fetchUserFavorites,
  fetchUserPalettes,
  makeSafeId,
  saveBoardCanvasState,
  updateBoardMetadata,
} from '../services/firestoreService';
import type {
  BoardElement,
  BoardVisibility,
  ColorPalette,
  Favorite,
  FavoriteCollection,
  GalleryItem,
  MoodBoard,
} from '../types/moodly';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_STORAGE_KEY = 'moodly_guest_workspace_v1';

interface GuestStorageShape {
  boards: MoodBoard[];
  elementsByBoard: Record<string, BoardElement[]>;
  uploadedImages: GalleryItem[];
  favorites: Favorite[];
  collections: FavoriteCollection[];
  palettes: ColorPalette[];
}

function readGuestStorage(): GuestStorageShape {
  if (typeof window === 'undefined') {
    return { boards: [], elementsByBoard: {}, uploadedImages: [], favorites: [], collections: [], palettes: [] };
  }
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GuestStorageShape>;
      return {
        boards: Array.isArray(parsed.boards) ? parsed.boards : [],
        elementsByBoard: parsed.elementsByBoard || {},
        uploadedImages: Array.isArray(parsed.uploadedImages) ? parsed.uploadedImages : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        collections: Array.isArray(parsed.collections) ? parsed.collections : [],
        palettes: Array.isArray(parsed.palettes) ? parsed.palettes : [],
      };
    }
  } catch {
    // Ignore corrupt local cache
  }
  return { boards: [], elementsByBoard: {}, uploadedImages: [], favorites: [], collections: [], palettes: [] };
}

function writeGuestStorage(state: GuestStorageShape) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

interface StudioContextValue {
  loadingData: boolean;
  userBoards: MoodBoard[];
  publicBoards: MoodBoard[];
  curatedBoards: Array<{ board: MoodBoard; elements: BoardElement[] }>;
  allGalleryImages: GalleryItem[];
  favorites: Favorite[];
  collections: FavoriteCollection[];
  palettes: ColorPalette[];
  isFavorited: (imageId: string) => boolean;
  toggleFavorite: (item: GalleryItem) => Promise<void>;
  assignFavoriteToCollection: (favoriteId: string, collectionId: string) => Promise<void>;
  createCollection: (name: string, description: string, coverImage?: string) => Promise<FavoriteCollection>;
  deleteCollection: (collectionId: string) => Promise<void>;
  createBoard: (
    input: {
      title: string;
      description: string;
      coverImage: string;
      theme: string;
      visibility: BoardVisibility;
      canvasBg?: string;
    },
    initialElements?: Array<Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>>
  ) => Promise<MoodBoard>;
  updateBoard: (
    boardId: string,
    updates: {
      title: string;
      description: string;
      coverImage: string;
      theme: string;
      visibility: BoardVisibility;
    }
  ) => Promise<void>;
  duplicateBoard: (board: MoodBoard, sourceElements?: BoardElement[]) => Promise<MoodBoard>;
  deleteBoard: (boardId: string) => Promise<void>;
  loadBoardElements: (board: MoodBoard) => Promise<BoardElement[]>;
  saveCanvas: (
    boardId: string,
    canvasBg: string,
    elements: BoardElement[],
    previousIds: string[],
    coverImage?: string
  ) => Promise<void>;
  addImageToBoard: (boardId: string, item: { imageUrl: string; title: string }) => Promise<void>;
  addPaletteToBoard: (boardId: string, colors: string[]) => Promise<void>;
  uploadGalleryImage: (input: {
    imageUrl: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    aspectRatio: GalleryItem['aspectRatio'];
    palette: string[];
    visibility: BoardVisibility;
  }) => Promise<GalleryItem>;
  savePalette: (input: { name: string; style: string; colors: string[] }) => Promise<ColorPalette>;
  deletePalette: (paletteId: string) => Promise<void>;
  clearLocalWorkspace: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const { authReady, user } = useAuth();
  const { showToast } = useToast();

  const [loadingData, setLoadingData] = useState(true);
  const [userBoards, setUserBoards] = useState<MoodBoard[]>([]);
  const [publicBoards, setPublicBoards] = useState<MoodBoard[]>([]);
  const [guestElementsMap, setGuestElementsMap] = useState<Record<string, BoardElement[]>>({});
  const [uploadedImages, setUploadedImages] = useState<GalleryItem[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [collections, setCollections] = useState<FavoriteCollection[]>([]);
  const [palettes, setPalettes] = useState<ColorPalette[]>([]);

  // Persist guest workspace automatically when signed out
  useEffect(() => {
    if (!authReady || user) return;
    writeGuestStorage({
      boards: userBoards,
      elementsByBoard: guestElementsMap,
      uploadedImages,
      favorites,
      collections,
      palettes,
    });
  }, [authReady, user, userBoards, guestElementsMap, uploadedImages, favorites, collections, palettes]);

  // Load workspace from Firestore (signed-in) or localStorage (guest)
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    async function hydrate() {
      setLoadingData(true);
      try {
        if (user) {
          const [myBoards, pubBoards, cloudImages, myFavs, myCols, myPalettes] = await Promise.all([
            fetchUserBoards(user.uid),
            fetchPublicBoards(),
            fetchUserAndPublicImages(user.uid),
            fetchUserFavorites(user.uid),
            fetchUserCollections(user.uid),
            fetchUserPalettes(user.uid),
          ]);
          if (cancelled) return;
          setUserBoards(myBoards);
          setPublicBoards(pubBoards);
          setUploadedImages(cloudImages);
          setFavorites(myFavs);
          setCollections(myCols);
          setPalettes(myPalettes);
        } else {
          const guest = readGuestStorage();
          if (cancelled) return;
          if (guest.boards.length === 0 && Object.keys(guest.elementsByBoard).length === 0) {
            // Seed a starter personal board locally so first-time guests see an active editable board immediately
            const starter = CURATED_BOARDS[0];
            const starterId = makeSafeId('board');
            const now = new Date().toISOString();
            const clonedBoard: MoodBoard = {
              ...starter.board,
              id: starterId,
              userId: 'guest',
              title: 'My Dream Room',
              visibility: 'private',
              isCuratedTemplate: false,
              createdAt: now,
              updatedAt: now,
            };
            const clonedEls = starter.elements.map((el) => ({
              ...el,
              id: makeSafeId('el'),
              boardId: starterId,
              userId: 'guest',
            }));
            setUserBoards([clonedBoard]);
            setGuestElementsMap({ [starterId]: clonedEls });
          } else {
            setUserBoards(guest.boards);
            setGuestElementsMap(guest.elementsByBoard);
          }
          setUploadedImages(guest.uploadedImages);
          setFavorites(guest.favorites);
          setCollections(guest.collections);
          setPalettes(guest.palettes);
          try {
            const pubBoards = await fetchPublicBoards();
            if (!cancelled) setPublicBoards(pubBoards);
          } catch {
            // Public read might be offline; ignore gracefully
          }
        }
      } catch (err) {
        console.error('Error hydrating workspace:', err);
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const allGalleryImages: GalleryItem[] = [...uploadedImages, ...CURATED_GALLERY_ITEMS];

  const isFavorited = useCallback(
    (imageId: string) => favorites.some((f) => f.imageId === imageId),
    [favorites]
  );

  const toggleFavorite = async (item: GalleryItem) => {
    const existing = favorites.find((f) => f.imageId === item.id);
    if (existing) {
      if (user) {
        await deleteFavoriteDoc(existing.id);
      }
      setFavorites((prev) => prev.filter((f) => f.id !== existing.id));
      showToast({ type: 'info', title: 'Removed from Favorites' });
      return;
    }

    if (user) {
      const created = await createFavoriteDoc(user.uid, {
        imageId: item.id,
        title: item.title,
        category: item.category,
        imageUrl: item.imageUrl,
      });
      setFavorites((prev) => [created, ...prev]);
    } else {
      const created: Favorite = {
        id: makeSafeId('fav'),
        userId: 'guest',
        imageId: item.id,
        collectionId: '',
        title: item.title,
        category: item.category,
        imageUrl: item.imageUrl,
        createdAt: new Date().toISOString(),
      };
      setFavorites((prev) => [created, ...prev]);
    }
    showToast({ type: 'success', title: 'Saved to Favorites', description: item.title });
  };

  const assignFavoriteToCollection = async (favoriteId: string, collectionId: string) => {
    if (user) {
      await assignFavoriteCollectionDoc(favoriteId, collectionId);
    }
    setFavorites((prev) =>
      prev.map((f) => (f.id === favoriteId ? { ...f, collectionId } : f))
    );
    showToast({ type: 'success', title: 'Updated collection' });
  };

  const createCollection = async (name: string, description: string, coverImage?: string) => {
    if (user) {
      const created = await createCollectionDoc(user.uid, { name, description, coverImage });
      setCollections((prev) => [created, ...prev]);
      showToast({ type: 'success', title: `Collection "${created.name}" created` });
      return created;
    }
    const now = new Date().toISOString();
    const created: FavoriteCollection = {
      id: makeSafeId('col'),
      userId: 'guest',
      name: name.trim() || 'Saved Collection',
      description: description.trim(),
      coverImage: coverImage || '',
      createdAt: now,
      updatedAt: now,
    };
    setCollections((prev) => [created, ...prev]);
    showToast({ type: 'success', title: `Collection "${created.name}" created` });
    return created;
  };

  const deleteCollection = async (collectionId: string) => {
    if (user) {
      await deleteCollectionDoc(collectionId);
    }
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    setFavorites((prev) =>
      prev.map((f) => (f.collectionId === collectionId ? { ...f, collectionId: '' } : f))
    );
    showToast({ type: 'info', title: 'Collection deleted' });
  };

  const createBoard: StudioContextValue['createBoard'] = async (input, initialElements = []) => {
    const canvasBg = input.canvasBg || '#FAF9F6';
    if (user) {
      const { board } = await createBoardWithElements(
        user.uid,
        { ...input, canvasBg },
        initialElements
      );
      setUserBoards((prev) => [board, ...prev]);
      if (board.visibility === 'public') {
        setPublicBoards((prev) => [board, ...prev]);
      }
      showToast({ type: 'success', title: `Created "${board.title}"` });
      return board;
    }

    const boardId = makeSafeId('board');
    const now = new Date().toISOString();
    const board: MoodBoard = {
      id: boardId,
      userId: 'guest',
      title: input.title.trim() || 'Untitled Mood Board',
      description: input.description.trim(),
      coverImage: input.coverImage,
      theme: input.theme || 'Minimalist',
      visibility: input.visibility,
      canvasBg,
      elementCount: initialElements.length,
      createdAt: now,
      updatedAt: now,
    };
    const elements: BoardElement[] = initialElements.map((el) => ({
      ...el,
      id: makeSafeId('el'),
      boardId,
      userId: 'guest',
      createdAt: now,
      updatedAt: now,
    }));
    setUserBoards((prev) => [board, ...prev]);
    setGuestElementsMap((prev) => ({ ...prev, [boardId]: elements }));
    showToast({ type: 'success', title: `Created "${board.title}"` });
    return board;
  };

  const updateBoard: StudioContextValue['updateBoard'] = async (boardId, updates) => {
    if (user) {
      await updateBoardMetadata(boardId, updates);
    }
    const now = new Date().toISOString();
    setUserBoards((prev) =>
      prev.map((b) => (b.id === boardId ? { ...b, ...updates, updatedAt: now } : b))
    );
    showToast({ type: 'success', title: 'Mood board updated' });
  };

  const loadBoardElements = async (board: MoodBoard): Promise<BoardElement[]> => {
    const curated = CURATED_BOARDS.find((c) => c.board.id === board.id);
    if (curated) {
      return curated.elements;
    }
    if (user && board.userId === user.uid) {
      return await fetchBoardElements(board.id);
    }
    if (board.visibility === 'public' && board.userId !== 'guest') {
      return await fetchBoardElements(board.id);
    }
    return guestElementsMap[board.id] || [];
  };

  const duplicateBoard: StudioContextValue['duplicateBoard'] = async (board, sourceElements) => {
    const elementsToCopy = sourceElements ?? (await loadBoardElements(board));
    const stripped = elementsToCopy.map(({ id: _id, boardId: _b, userId: _u, createdAt: _c, updatedAt: _up, ...rest }) => rest);
    return createBoard(
      {
        title: `${board.title} (Copy)`.slice(0, 95),
        description: board.description || '',
        coverImage: board.coverImage || '',
        theme: board.theme || 'Minimalist',
        visibility: 'private',
        canvasBg: board.canvasBg || '#FAF9F6',
      },
      stripped
    );
  };

  const deleteBoard = async (boardId: string) => {
    if (user) {
      await deleteBoardAndElements(boardId);
    }
    setUserBoards((prev) => prev.filter((b) => b.id !== boardId));
    setPublicBoards((prev) => prev.filter((b) => b.id !== boardId));
    setGuestElementsMap((prev) => {
      const next = { ...prev };
      delete next[boardId];
      return next;
    });
    showToast({ type: 'info', title: 'Mood board deleted' });
  };

  const saveCanvas: StudioContextValue['saveCanvas'] = async (
    boardId,
    canvasBg,
    elements,
    previousIds,
    coverImage
  ) => {
    const now = new Date().toISOString();
    if (user) {
      await saveBoardCanvasState(boardId, user.uid, canvasBg, elements, previousIds, coverImage);
    } else {
      setGuestElementsMap((prev) => ({ ...prev, [boardId]: elements }));
    }
    setUserBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? {
              ...b,
              canvasBg,
              elementCount: elements.length,
              coverImage: coverImage ?? b.coverImage,
              updatedAt: now,
            }
          : b
      )
    );
  };

  const addImageToBoard = async (boardId: string, item: { imageUrl: string; title: string }) => {
    const board = userBoards.find((b) => b.id === boardId);
    if (!board) return;
    const offset = ((board.elementCount || 0) % 6) * 32;
    const newEl: Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'> = {
      type: 'image',
      imageUrl: item.imageUrl,
      caption: item.title,
      x: 100 + offset,
      y: 100 + offset,
      width: 260,
      height: 320,
      rotation: 0,
      zIndex: (board.elementCount || 0) + 1,
    };

    if (user) {
      await addElementToBoardDoc(boardId, user.uid, newEl, board.elementCount || 0);
    } else {
      const now = new Date().toISOString();
      const created: BoardElement = {
        ...newEl,
        id: makeSafeId('el'),
        boardId,
        userId: 'guest',
        createdAt: now,
        updatedAt: now,
      };
      setGuestElementsMap((prev) => ({
        ...prev,
        [boardId]: [...(prev[boardId] || []), created],
      }));
    }

    setUserBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? {
              ...b,
              elementCount: (b.elementCount || 0) + 1,
              coverImage: b.coverImage || item.imageUrl,
              updatedAt: new Date().toISOString(),
            }
          : b
      )
    );
    showToast({ type: 'success', title: `Added to "${board.title}"` });
  };

  const addPaletteToBoard = async (boardId: string, colors: string[]) => {
    const board = userBoards.find((b) => b.id === boardId);
    if (!board) return;
    const offset = ((board.elementCount || 0) % 5) * 28;
    const newEl: Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'> = {
      type: 'swatch',
      swatchColors: colors.slice(0, 8),
      x: 120 + offset,
      y: 140 + offset,
      width: 300,
      height: 92,
      rotation: 0,
      zIndex: (board.elementCount || 0) + 1,
    };

    if (user) {
      await addElementToBoardDoc(boardId, user.uid, newEl, board.elementCount || 0);
    } else {
      const now = new Date().toISOString();
      const created: BoardElement = {
        ...newEl,
        id: makeSafeId('el'),
        boardId,
        userId: 'guest',
        createdAt: now,
        updatedAt: now,
      };
      setGuestElementsMap((prev) => ({
        ...prev,
        [boardId]: [...(prev[boardId] || []), created],
      }));
    }
    setUserBoards((prev) =>
      prev.map((b) =>
        b.id === boardId
          ? { ...b, elementCount: (b.elementCount || 0) + 1, updatedAt: new Date().toISOString() }
          : b
      )
    );
    showToast({ type: 'success', title: `Color palette added to "${board.title}"` });
  };

  const uploadGalleryImage: StudioContextValue['uploadGalleryImage'] = async (input) => {
    if (user) {
      const created = await createGalleryImageDoc(user.uid, input);
      setUploadedImages((prev) => [created, ...prev]);
      showToast({ type: 'success', title: 'Image uploaded to gallery' });
      return created;
    }
    const created: GalleryItem = {
      id: makeSafeId('img'),
      ownerId: 'guest',
      imageUrl: input.imageUrl,
      title: input.title,
      description: input.description,
      category: input.category,
      tags: input.tags,
      aspectRatio: input.aspectRatio,
      palette: input.palette,
      visibility: input.visibility,
      createdAt: new Date().toISOString(),
      isUserUpload: true,
    };
    setUploadedImages((prev) => [created, ...prev]);
    showToast({ type: 'success', title: 'Image uploaded to your studio' });
    return created;
  };

  const savePalette: StudioContextValue['savePalette'] = async (input) => {
    if (user) {
      const created = await createPaletteDoc(user.uid, input);
      setPalettes((prev) => [created, ...prev]);
      showToast({ type: 'success', title: `Palette "${created.name}" saved` });
      return created;
    }
    const created: ColorPalette = {
      id: makeSafeId('pal'),
      userId: 'guest',
      name: input.name.trim() || 'Custom Palette',
      style: input.style,
      colors: input.colors.slice(0, 8),
      createdAt: new Date().toISOString(),
    };
    setPalettes((prev) => [created, ...prev]);
    showToast({ type: 'success', title: `Palette "${created.name}" saved` });
    return created;
  };

  const deletePalette = async (paletteId: string) => {
    if (user) {
      await deletePaletteDoc(paletteId);
    }
    setPalettes((prev) => prev.filter((p) => p.id !== paletteId));
    showToast({ type: 'info', title: 'Palette deleted' });
  };

  const clearLocalWorkspace = () => {
    localStorage.removeItem(GUEST_STORAGE_KEY);
    if (!user) {
      setUserBoards([]);
      setGuestElementsMap({});
      setUploadedImages([]);
      setFavorites([]);
      setCollections([]);
      setPalettes([]);
    }
    showToast({ type: 'info', title: 'Local studio cache cleared' });
  };

  return (
    <StudioContext.Provider
      value={{
        loadingData,
        userBoards,
        publicBoards,
        curatedBoards: CURATED_BOARDS,
        allGalleryImages,
        favorites,
        collections,
        palettes,
        isFavorited,
        toggleFavorite,
        assignFavoriteToCollection,
        createCollection,
        deleteCollection,
        createBoard,
        updateBoard,
        duplicateBoard,
        deleteBoard,
        loadBoardElements,
        saveCanvas,
        addImageToBoard,
        addPaletteToBoard,
        uploadGalleryImage,
        savePalette,
        deletePalette,
        clearLocalWorkspace,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) throw new Error('useStudio must be used inside StudioProvider');
  return ctx;
}
