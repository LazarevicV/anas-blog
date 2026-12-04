/** Oblik slike iz medijske biblioteke koji se šalje klijentu (type, ne interface: mora biti JSON objekat). */
export type UploadedMedia = {
  id: string;
  url: string;
  width: number;
  height: number;
  alt: string;
  caption: string | null;
  blurDataUrl: string | null;
  format: string;
  bytes: number;
};

export type MediaListItem = UploadedMedia & { createdAt: string };
