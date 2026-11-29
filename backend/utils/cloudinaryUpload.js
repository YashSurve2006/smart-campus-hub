import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary from '../config/cloudinary.js';
import { env } from './env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localUploadsRoot = path.join(__dirname, '..', 'uploads', 'local');

function safeName(original) {
    const base = (original || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}-${base}`;
}

function sanitizeFolder(folder = 'misc') {
    return String(folder)
        .replace(/\\/g, '/')
        .split('/')
        .filter((seg) => seg && seg !== '.' && seg !== '..')
        .map((seg) => seg.replace(/[^a-zA-Z0-9._-]/g, '_'))
        .join('/') || 'misc';
}

export async function uploadToCloudinary(fileBuffer, originalName, folder) {
    const safeFolder = sanitizeFolder(folder);
    const publicId = safeName(originalName);

    // Local disk fallback when Cloudinary credentials are not configured
    if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
        const targetDir = path.join(localUploadsRoot, safeFolder);
        await fs.mkdir(targetDir, { recursive: true });
        await fs.writeFile(path.join(targetDir, publicId), fileBuffer);

        return {
            cloudUrl: `/api/files/local/${safeFolder}/${publicId}`,
            publicId: `${safeFolder}/${publicId}`,
            folder: safeFolder,
            bytes: fileBuffer.length,
            format: originalName.split('.').pop() || 'bin'
        };
    }

    // Use real Cloudinary when configured
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: safeFolder,
                public_id: publicId,
                resource_type: 'auto'
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve({
                        cloudUrl: result.secure_url,
                        publicId: result.public_id,
                        folder: result.folder || safeFolder,
                        bytes: result.bytes,
                        format: result.format || 'bin'
                    });
                }
            }
        );
        stream.end(fileBuffer);
    });
}

export async function deleteFromCloudinary(publicId) {
    if (!publicId) return;

    if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
        const normalized = String(publicId).replace(/\\/g, '/').replace(/^\/+/, '');
        const targetPath = path.resolve(localUploadsRoot, normalized);
        if (targetPath.startsWith(path.resolve(localUploadsRoot))) {
            await fs.unlink(targetPath).catch(() => {});
        }
        return;
    }

    await cloudinary.uploader.destroy(publicId);
}
