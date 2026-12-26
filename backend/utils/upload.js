
import { v2 as cloudinary } from 'cloudinary';
import multer from 'multer';
import { fail } from './http.js';

export const image = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, f, cb) =>
    /^image\/(jpeg|png|webp|gif)$/.test(f.mimetype)
      ? cb(null, true)
      : cb(Object.assign(
          new Error('Use a JPG, PNG, WEBP or GIF image'),
          { status: 400 }
        )),
}).single('image');

export const toCloud = (file) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream(
      {
        folder: 'socialsphere',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          console.error('Cloudinary Full Error:');
          console.dir(error, { depth: 8 });

          return reject(fail(502, 'Image upload failed'));
        }

        resolve(result.secure_url);
      }
    ).end(file.buffer);
  });
};

