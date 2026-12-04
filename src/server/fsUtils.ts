import fs from 'fs';
import path from 'path';

/**
 * Moves a file using instant `rename` when source and destination are on the same filesystem,
 * falling back to copy + unlink only on cross-device (`EXDEV`) moves.
 */
export function moveFileSyncFast(sourcePath: string, destinationPath: string): void {
  const resolvedSrc = path.resolve(sourcePath);
  const resolvedDest = path.resolve(destinationPath);
  if (resolvedSrc === resolvedDest) return;

  fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
  try {
    fs.renameSync(sourcePath, destinationPath);
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EXDEV') {
      fs.copyFileSync(sourcePath, destinationPath);
      fs.unlinkSync(sourcePath);
    } else {
      throw err;
    }
  }
}

/**
 * Async version of `moveFileSyncFast`: instant `rename` on same filesystem,
 * copy + unlink fallback only on `EXDEV`.
 */
export async function moveFileFast(
  sourcePath: string,
  destinationPath: string
): Promise<void> {
  const resolvedSrc = path.resolve(sourcePath);
  const resolvedDest = path.resolve(destinationPath);
  if (resolvedSrc === resolvedDest) return;

  fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
  try {
    await fs.promises.rename(sourcePath, destinationPath);
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EXDEV') {
      await fs.promises.copyFile(sourcePath, destinationPath);
      await fs.promises.unlink(sourcePath);
    } else {
      throw err;
    }
  }
}
