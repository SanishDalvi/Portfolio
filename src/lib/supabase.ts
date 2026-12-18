import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const PORTFOLIO_BUCKET = 'portfolio-media';
export const PORTFOLIO_TABLE = 'portfolio_config';

/**
 * Compresses an image client-side before uploading to Supabase Storage.
 */
function compressImageFile(file: File, maxDim = 1400): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const isPng = file.type === 'image/png';
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else resolve(file);
          },
          isPng ? 'image/png' : 'image/jpeg',
          isPng ? undefined : 0.88
        );
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Strictly uploads an image to the `portfolio-media` Supabase Storage bucket
 * and returns its public URL. Throws on missing auth, missing bucket, or RLS errors.
 */
export async function uploadPortfolioImage(
  file: File,
  folder: 'id' | 'projects' | 'gallery' | 'capabilities' | 'certificates',
  maxDim = 1400
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured in .env');
  }

  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
  if (sessionErr || !sessionData.session) {
    throw new Error('Not signed in to Supabase Auth.');
  }

  const compressed = await compressImageFile(file, maxDim);
  const ext = compressed.type === 'image/png' ? 'png' : 'jpg';
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.[^.]+$/, '');
  const path = `${folder}/${Date.now()}-${safeName}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(PORTFOLIO_BUCKET)
    .upload(path, compressed, {
      contentType: compressed.type,
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed (${PORTFOLIO_BUCKET}): ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(PORTFOLIO_BUCKET)
    .getPublicUrl(path);

  return publicUrlData.publicUrl;
}
