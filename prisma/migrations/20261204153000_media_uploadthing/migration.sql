-- Prelazak sa Cloudinary-ja na UploadThing: publicId -> storageKey, novi podrazumevani provider.
ALTER TABLE "MediaAsset" RENAME COLUMN "publicId" TO "storageKey";
ALTER INDEX "MediaAsset_publicId_key" RENAME TO "MediaAsset_storageKey_key";
ALTER TABLE "MediaAsset" ALTER COLUMN "provider" SET DEFAULT 'uploadthing';
