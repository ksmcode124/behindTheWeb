import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { UploadThingError } from 'uploadthing/server';
import { getCurrentUser } from '@/lib/auth';

const f = createUploadthing();

const ensureAdmin = async () => {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'admin' && user.role !== 'superadmin')) {
    throw new UploadThingError('Unauthorized');
  }
  return { userId: user.id };
};

export const ourFileRouter = {
  imageUploader: f({
    image: { maxFileSize: '1MB', maxFileCount: 1 },
  })
    .middleware(ensureAdmin)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl ?? file.url };
    }),

  avatarUploader: f({
    image: { maxFileSize: '1MB', maxFileCount: 1 },
  })
    .middleware(ensureAdmin)
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl ?? file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
