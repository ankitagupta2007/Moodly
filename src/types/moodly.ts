export type AppRoute =
  | 'discover'
  | 'explore'
  | 'boards'
  | 'editor'
  | 'gallery'
  | 'colors'
  | 'muse'
  | 'favorites'
  | 'profile'
  | 'settings';

export type ThemePreference = 'light' | 'dark' | 'system';

export type BoardVisibility = 'public' | 'private';

export type CanvasElementType =
  | 'image'
  | 'text'
  | 'note'
  | 'swatch'
  | 'shape'
  | 'decorative'
  | 'caption'
  | 'heading';

export type ShapeKind = 'arch' | 'circle' | 'frame' | 'pill-frame' | 'line';

export type PaletteStyle =
  | 'Pastel'
  | 'Neutral'
  | 'Earthy'
  | 'Vintage'
  | 'Monochrome'
  | 'Warm'
  | 'Cool'
  | 'Bold';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserPrivateSettings {
  userId: string;
  email?: string;
  themePreference: ThemePreference;
  defaultVisibility: BoardVisibility;
  notificationsEnabled: boolean;
  updatedAt: string;
}

export interface MoodBoard {
  id: string;
  userId: string;
  title: string;
  description?: string;
  coverImage?: string;
  theme?: string;
  visibility: BoardVisibility;
  canvasBg: string;
  elementCount: number;
  createdAt: string;
  updatedAt: string;
  isCuratedTemplate?: boolean;
  authorName?: string;
}

export interface BoardElement {
  id: string;
  boardId: string;
  userId: string;
  type: CanvasElementType;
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
  shapeKind?: ShapeKind | string;
  swatchColors?: string[];
  caption?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  ownerId: string;
  imageUrl: string;
  title: string;
  description?: string;
  category: string;
  tags: string[];
  aspectRatio: '3:4' | '4:5' | '1:1' | '4:3' | '16:9';
  palette: string[];
  visibility: BoardVisibility;
  createdAt: string;
  popularity?: number;
  isUserUpload?: boolean;
  authorName?: string;
}

export interface Favorite {
  id: string;
  userId: string;
  imageId: string;
  collectionId?: string;
  title: string;
  category: string;
  imageUrl: string;
  createdAt: string;
}

export interface FavoriteCollection {
  id: string;
  userId: string;
  name: string;
  description?: string;
  coverImage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ColorPalette {
  id: string;
  userId: string;
  name: string;
  style: PaletteStyle | string;
  colors: string[];
  createdAt: string;
}

export interface MuseResponse {
  boardTitle: string;
  aestheticInterpretation: string;
  moodDescription: string;
  colorPalette: Array<{ hex: string; name: string; role: string }>;
  imageKeywords: string[];
  recommendedVisualElements: string[];
  typographySuggestions: {
    headingFont: string;
    bodyFont: string;
    pairingRationale: string;
  };
  relatedCategories: string[];
  suggestedBoardStructure: Array<{
    zone: string;
    elementType: 'image' | 'heading' | 'note' | 'swatch' | 'quote';
    content: string;
  }>;
  noteQuote: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
