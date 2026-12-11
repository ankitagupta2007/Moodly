import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  BoardElement,
  BoardVisibility,
  ColorPalette,
  Favorite,
  FavoriteCollection,
  GalleryItem,
  MoodBoard,
  ThemePreference,
  UserPrivateSettings,
  UserProfile,
} from '../types/moodly';

function tsToIso(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function makeSafeId(prefix: string): string {
  const raw = typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
    : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${raw}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

// --- User Profile & Private Settings ---

export async function ensureUserDocuments(params: {
  uid: string;
  email?: string | null;
  displayName?: string | null;
  avatar?: string | null;
}): Promise<{ profile: UserProfile; settings: UserPrivateSettings }> {
  const { uid, email, displayName, avatar } = params;
  const userRef = doc(db, 'users', uid);
  const settingsRef = doc(db, 'users', uid, 'private', 'settings');

  let profileSnap;
  try {
    profileSnap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  let profile: UserProfile;
  if (!profileSnap.exists()) {
    const cleanUsername = (email?.split('@')[0] || displayName || 'creator')
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '')
      .slice(0, 28) || `creator_${uid.slice(0, 6)}`;

    const payload = {
      id: uid,
      username: cleanUsername.length >= 2 ? cleanUsername : `user_${uid.slice(0, 6)}`,
      displayName: (displayName || 'Moodly Creator').slice(0, 80),
      avatar: avatar && avatar.length <= 200000 ? avatar : '',
      bio: 'Collecting colors, textures, and quiet visual moments.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(userRef, payload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
    }
    const nowIso = new Date().toISOString();
    profile = {
      id: uid,
      username: payload.username,
      displayName: payload.displayName,
      avatar: payload.avatar,
      bio: payload.bio,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } else {
    const d = profileSnap.data();
    profile = {
      id: d.id,
      username: d.username,
      displayName: d.displayName,
      avatar: d.avatar || '',
      bio: d.bio || '',
      createdAt: tsToIso(d.createdAt),
      updatedAt: tsToIso(d.updatedAt),
    };
  }

  let settingsSnap;
  try {
    settingsSnap = await getDoc(settingsRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}/private/settings`);
  }

  let settings: UserPrivateSettings;
  if (!settingsSnap.exists()) {
    const settingsPayload = {
      userId: uid,
      email: (email || '').slice(0, 254),
      themePreference: 'light' as ThemePreference,
      defaultVisibility: 'private' as BoardVisibility,
      notificationsEnabled: true,
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(settingsRef, settingsPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${uid}/private/settings`);
    }
    settings = {
      userId: uid,
      email: settingsPayload.email,
      themePreference: 'light',
      defaultVisibility: 'private',
      notificationsEnabled: true,
      updatedAt: new Date().toISOString(),
    };
  } else {
    const s = settingsSnap.data();
    settings = {
      userId: s.userId,
      email: s.email || email || '',
      themePreference: s.themePreference || 'light',
      defaultVisibility: s.defaultVisibility || 'private',
      notificationsEnabled: Boolean(s.notificationsEnabled),
      updatedAt: tsToIso(s.updatedAt),
    };
  }

  return { profile, settings };
}

export async function updateUserProfileDoc(
  uid: string,
  updates: { username: string; displayName: string; bio: string; avatar: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      username: updates.username.trim().slice(0, 40),
      displayName: updates.displayName.trim().slice(0, 80),
      bio: updates.bio.trim().slice(0, 300),
      avatar: updates.avatar.slice(0, 200000),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateUserPrivateSettingsDoc(
  uid: string,
  updates: { themePreference: ThemePreference; defaultVisibility: BoardVisibility; notificationsEnabled: boolean }
): Promise<void> {
  const path = `users/${uid}/private/settings`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'settings'), {
      themePreference: updates.themePreference,
      defaultVisibility: updates.defaultVisibility,
      notificationsEnabled: updates.notificationsEnabled,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

// --- Mood Boards & Elements ---

export async function fetchUserBoards(uid: string): Promise<MoodBoard[]> {
  const path = 'boards';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        title: data.title,
        description: data.description || '',
        coverImage: data.coverImage || '',
        theme: data.theme || 'Minimalist',
        visibility: data.visibility,
        canvasBg: data.canvasBg || '#FAF9F6',
        elementCount: Number(data.elementCount || 0),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function fetchPublicBoards(): Promise<MoodBoard[]> {
  const path = 'boards';
  try {
    const q = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      orderBy('updatedAt', 'desc'),
      limit(24)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        title: data.title,
        description: data.description || '',
        coverImage: data.coverImage || '',
        theme: data.theme || 'Minimalist',
        visibility: data.visibility,
        canvasBg: data.canvasBg || '#FAF9F6',
        elementCount: Number(data.elementCount || 0),
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createBoardWithElements(
  uid: string,
  boardInput: {
    title: string;
    description: string;
    coverImage: string;
    theme: string;
    visibility: BoardVisibility;
    canvasBg: string;
  },
  initialElements: Array<Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>> = []
): Promise<{ board: MoodBoard; elements: BoardElement[] }> {
  const boardId = makeSafeId('board');
  const path = `boards/${boardId}`;
  const batch = writeBatch(db);
  const nowIso = new Date().toISOString();

  const boardPayload = {
    id: boardId,
    userId: uid,
    title: boardInput.title.trim().slice(0, 100) || 'Untitled Mood Board',
    description: boardInput.description.trim().slice(0, 500),
    coverImage: boardInput.coverImage.slice(0, 200000),
    theme: boardInput.theme.trim().slice(0, 60) || 'Minimalist',
    visibility: boardInput.visibility,
    canvasBg: boardInput.canvasBg.slice(0, 20) || '#FAF9F6',
    elementCount: initialElements.length,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(doc(db, 'boards', boardId), boardPayload);

  const createdElements: BoardElement[] = [];
  for (const el of initialElements.slice(0, 60)) {
    const elId = makeSafeId('el');
    const elPayload = sanitizeElementForWrite({
      ...el,
      id: elId,
      boardId,
      userId: uid,
    });
    batch.set(doc(db, 'boards', boardId, 'elements', elId), {
      ...elPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    createdElements.push({
      ...el,
      id: elId,
      boardId,
      userId: uid,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
  }

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }

  return {
    board: {
      id: boardId,
      userId: uid,
      title: boardPayload.title,
      description: boardPayload.description,
      coverImage: boardPayload.coverImage,
      theme: boardPayload.theme,
      visibility: boardPayload.visibility,
      canvasBg: boardPayload.canvasBg,
      elementCount: createdElements.length,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    elements: createdElements,
  };
}

export async function updateBoardMetadata(
  boardId: string,
  updates: {
    title: string;
    description: string;
    coverImage: string;
    theme: string;
    visibility: BoardVisibility;
  }
): Promise<void> {
  const path = `boards/${boardId}`;
  try {
    await updateDoc(doc(db, 'boards', boardId), {
      title: updates.title.trim().slice(0, 100),
      description: updates.description.trim().slice(0, 500),
      coverImage: updates.coverImage.slice(0, 200000),
      theme: updates.theme.trim().slice(0, 60),
      visibility: updates.visibility,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteBoardAndElements(boardId: string): Promise<void> {
  const path = `boards/${boardId}`;
  try {
    const elSnap = await getDocs(query(collection(db, 'boards', boardId, 'elements'), limit(200)));
    const batch = writeBatch(db);
    elSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, 'boards', boardId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchBoardElements(boardId: string): Promise<BoardElement[]> {
  const path = `boards/${boardId}/elements`;
  try {
    const q = query(collection(db, 'boards', boardId, 'elements'), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: data.id,
          boardId: data.boardId,
          userId: data.userId,
          type: data.type,
          imageUrl: data.imageUrl,
          text: data.text,
          x: Number(data.x ?? 80),
          y: Number(data.y ?? 80),
          width: Number(data.width ?? 220),
          height: Number(data.height ?? 220),
          rotation: Number(data.rotation ?? 0),
          zIndex: Number(data.zIndex ?? 1),
          color: data.color,
          bgColor: data.bgColor,
          fontFamily: data.fontFamily,
          fontSize: data.fontSize !== undefined ? Number(data.fontSize) : undefined,
          shapeKind: data.shapeKind,
          swatchColors: Array.isArray(data.swatchColors) ? data.swatchColors : undefined,
          caption: data.caption,
          createdAt: tsToIso(data.createdAt),
          updatedAt: tsToIso(data.updatedAt),
        } as BoardElement;
      })
      .sort((a, b) => a.zIndex - b.zIndex);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

function sanitizeElementForWrite(el: {
  id: string;
  boardId: string;
  userId: string;
  type: BoardElement['type'];
  imageUrl?: string;
  text?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  zIndex: number;
  color?: string;
  bgColor?: string;
  fontFamily?: string;
  fontSize?: number;
  shapeKind?: string;
  swatchColors?: string[];
  caption?: string;
}) {
  const out: Record<string, unknown> = {
    id: el.id,
    boardId: el.boardId,
    userId: el.userId,
    type: el.type,
    x: Math.max(-10000, Math.min(10000, Math.round(el.x))),
    y: Math.max(-10000, Math.min(10000, Math.round(el.y))),
    width: Math.max(20, Math.min(4000, Math.round(el.width))),
    height: Math.max(20, Math.min(4000, Math.round(el.height))),
    rotation: Math.max(-360, Math.min(360, Math.round(el.rotation))),
    zIndex: Math.max(0, Math.min(10000, Math.round(el.zIndex))),
  };
  if (el.imageUrl !== undefined) out.imageUrl = el.imageUrl.slice(0, 200000);
  if (el.text !== undefined) out.text = el.text.slice(0, 1000);
  if (el.color !== undefined) out.color = el.color.slice(0, 20);
  if (el.bgColor !== undefined) out.bgColor = el.bgColor.slice(0, 20);
  if (el.fontFamily !== undefined) out.fontFamily = el.fontFamily.slice(0, 40);
  if (el.fontSize !== undefined) out.fontSize = Math.max(8, Math.min(160, Number(el.fontSize)));
  if (el.shapeKind !== undefined) out.shapeKind = el.shapeKind.slice(0, 30);
  if (el.swatchColors !== undefined) out.swatchColors = el.swatchColors.slice(0, 8);
  if (el.caption !== undefined) out.caption = el.caption.slice(0, 200);
  return out;
}

export async function saveBoardCanvasState(
  boardId: string,
  uid: string,
  canvasBg: string,
  elements: BoardElement[],
  previousIds: string[],
  coverImage?: string
): Promise<void> {
  const path = `boards/${boardId}`;
  const batch = writeBatch(db);
  const currentIdSet = new Set(elements.map((e) => e.id));

  for (const prevId of previousIds) {
    if (!currentIdSet.has(prevId)) {
      batch.delete(doc(db, 'boards', boardId, 'elements', prevId));
    }
  }

  const prevIdSet = new Set(previousIds);
  for (const el of elements.slice(0, 200)) {
    const clean = sanitizeElementForWrite({ ...el, boardId, userId: uid });
    const ref = doc(db, 'boards', boardId, 'elements', el.id);
    if (prevIdSet.has(el.id)) {
      const updatePayload: Record<string, unknown> = {
        ...clean,
        updatedAt: serverTimestamp(),
      };
      delete updatePayload.id;
      delete updatePayload.boardId;
      delete updatePayload.userId;
      batch.update(ref, updatePayload);
    } else {
      batch.set(ref, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  }

  const boardUpdate: Record<string, unknown> = {
    canvasBg: canvasBg.slice(0, 20),
    elementCount: elements.length,
    updatedAt: serverTimestamp(),
  };
  if (coverImage !== undefined) {
    boardUpdate.coverImage = coverImage.slice(0, 200000);
  }
  batch.update(doc(db, 'boards', boardId), boardUpdate);

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function addElementToBoardDoc(
  boardId: string,
  uid: string,
  element: Omit<BoardElement, 'id' | 'boardId' | 'userId' | 'createdAt' | 'updatedAt'>,
  currentCount: number
): Promise<BoardElement> {
  const elId = makeSafeId('el');
  const nowIso = new Date().toISOString();
  const clean = sanitizeElementForWrite({
    ...element,
    id: elId,
    boardId,
    userId: uid,
  });

  const batch = writeBatch(db);
  batch.set(doc(db, 'boards', boardId, 'elements', elId), {
    ...clean,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'boards', boardId), {
    elementCount: Math.min(500, currentCount + 1),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `boards/${boardId}/elements/${elId}`);
  }

  return {
    ...element,
    id: elId,
    boardId,
    userId: uid,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

// --- Uploaded Gallery Images ---

export async function fetchUserAndPublicImages(uid?: string): Promise<GalleryItem[]> {
  const path = 'images';
  try {
    const publicQ = query(
      collection(db, path),
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const pubSnap = await getDocs(publicQ);
    const map = new Map<string, GalleryItem>();
    pubSnap.docs.forEach((d) => {
      const data = d.data();
      map.set(data.id, {
        id: data.id,
        ownerId: data.ownerId,
        imageUrl: data.imageUrl,
        title: data.title,
        description: data.description || '',
        category: data.category,
        tags: Array.isArray(data.tags) ? data.tags : [],
        aspectRatio: data.aspectRatio || '3:4',
        palette: Array.isArray(data.palette) ? data.palette : [],
        visibility: data.visibility,
        createdAt: tsToIso(data.createdAt),
        isUserUpload: true,
      });
    });

    if (uid) {
      const myQ = query(
        collection(db, path),
        where('ownerId', '==', uid),
        orderBy('createdAt', 'desc'),
        limit(30)
      );
      const mySnap = await getDocs(myQ);
      mySnap.docs.forEach((d) => {
        const data = d.data();
        map.set(data.id, {
          id: data.id,
          ownerId: data.ownerId,
          imageUrl: data.imageUrl,
          title: data.title,
          description: data.description || '',
          category: data.category,
          tags: Array.isArray(data.tags) ? data.tags : [],
          aspectRatio: data.aspectRatio || '3:4',
          palette: Array.isArray(data.palette) ? data.palette : [],
          visibility: data.visibility,
          createdAt: tsToIso(data.createdAt),
          isUserUpload: true,
        });
      });
    }

    return Array.from(map.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createGalleryImageDoc(
  uid: string,
  input: {
    imageUrl: string;
    title: string;
    description: string;
    category: string;
    tags: string[];
    aspectRatio: GalleryItem['aspectRatio'];
    palette: string[];
    visibility: BoardVisibility;
  }
): Promise<GalleryItem> {
  const imageId = makeSafeId('img');
  const path = `images/${imageId}`;
  const nowIso = new Date().toISOString();
  const payload = {
    id: imageId,
    ownerId: uid,
    imageUrl: input.imageUrl.slice(0, 200000),
    title: input.title.trim().slice(0, 120) || 'Uploaded Inspiration',
    description: input.description.trim().slice(0, 500),
    category: input.category.trim().slice(0, 60) || 'Photography',
    tags: input.tags.filter(Boolean).slice(0, 10),
    aspectRatio: input.aspectRatio,
    palette: input.palette.slice(0, 6),
    visibility: input.visibility,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'images', imageId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return {
    ...payload,
    createdAt: nowIso,
    isUserUpload: true,
  };
}

// --- Favorites & Collections ---

export async function fetchUserFavorites(uid: string): Promise<Favorite[]> {
  const path = 'favorites';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        imageId: data.imageId,
        collectionId: data.collectionId || '',
        title: data.title,
        category: data.category,
        imageUrl: data.imageUrl,
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createFavoriteDoc(
  uid: string,
  item: { imageId: string; title: string; category: string; imageUrl: string; collectionId?: string }
): Promise<Favorite> {
  const favId = makeSafeId('fav');
  const path = `favorites/${favId}`;
  const nowIso = new Date().toISOString();
  const payload = {
    id: favId,
    userId: uid,
    imageId: item.imageId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128),
    collectionId: (item.collectionId || '').slice(0, 128),
    title: item.title.slice(0, 120),
    category: item.category.slice(0, 60),
    imageUrl: item.imageUrl.slice(0, 200000),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'favorites', favId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
  return {
    ...payload,
    createdAt: nowIso,
  };
}

export async function assignFavoriteCollectionDoc(favoriteId: string, collectionId: string): Promise<void> {
  const path = `favorites/${favoriteId}`;
  try {
    await updateDoc(doc(db, 'favorites', favoriteId), {
      collectionId: collectionId.slice(0, 128),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteFavoriteDoc(favoriteId: string): Promise<void> {
  const path = `favorites/${favoriteId}`;
  try {
    await deleteDoc(doc(db, 'favorites', favoriteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function fetchUserCollections(uid: string): Promise<FavoriteCollection[]> {
  const path = 'collections';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        name: data.name,
        description: data.description || '',
        coverImage: data.coverImage || '',
        createdAt: tsToIso(data.createdAt),
        updatedAt: tsToIso(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createCollectionDoc(
  uid: string,
  input: { name: string; description: string; coverImage?: string }
): Promise<FavoriteCollection> {
  const colId = makeSafeId('col');
  const path = `collections/${colId}`;
  const nowIso = new Date().toISOString();
  const payload = {
    id: colId,
    userId: uid,
    name: input.name.trim().slice(0, 80) || 'Saved Collection',
    description: input.description.trim().slice(0, 300),
    coverImage: (input.coverImage || '').slice(0, 200000),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'collections', colId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
  return {
    ...payload,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function deleteCollectionDoc(collectionId: string): Promise<void> {
  const path = `collections/${collectionId}`;
  try {
    await deleteDoc(doc(db, 'collections', collectionId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

// --- Color Palettes ---

export async function fetchUserPalettes(uid: string): Promise<ColorPalette[]> {
  const path = 'palettes';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: data.id,
        userId: data.userId,
        name: data.name,
        style: data.style,
        colors: Array.isArray(data.colors) ? data.colors : [],
        createdAt: tsToIso(data.createdAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createPaletteDoc(
  uid: string,
  input: { name: string; style: string; colors: string[] }
): Promise<ColorPalette> {
  const palId = makeSafeId('pal');
  const path = `palettes/${palId}`;
  const nowIso = new Date().toISOString();
  const payload = {
    id: palId,
    userId: uid,
    name: input.name.trim().slice(0, 80) || 'Custom Palette',
    style: input.style.trim().slice(0, 40) || 'Neutral',
    colors: input.colors.slice(0, 8),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, 'palettes', palId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
  return {
    ...payload,
    createdAt: nowIso,
  };
}

export async function deletePaletteDoc(paletteId: string): Promise<void> {
  const path = `palettes/${paletteId}`;
  try {
    await deleteDoc(doc(db, 'palettes', paletteId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
