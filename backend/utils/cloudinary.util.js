const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

// Validate cloud name (cannot contain underscores)
if (cloudName && cloudName.includes('_')) {
  console.warn('⚠️  WARNING: Cloudinary cloud name contains underscores which are not allowed!');
  console.warn('⚠️  Current cloud name:', cloudName);
  console.warn('⚠️  Please update CLOUDINARY_CLOUD_NAME in .env file');
  console.warn('⚠️  Cloud names can only contain: lowercase letters, numbers, and hyphens');
  console.warn('⚠️  Check your actual cloud name at: https://console.cloudinary.com/console');
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

console.log('☁️  Cloudinary configured with cloud name:', cloudName);

// Upload image to Cloudinary
exports.uploadImage = async (fileBuffer, folder = 'library') => {
  try {
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'auto',
          transformation: [
            { width: 800, height: 1200, crop: 'limit' },
            { quality: 'auto' }
          ]
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve({
              url: result.secure_url,
              publicId: result.public_id
            });
          }
        }
      );
      uploadStream.end(fileBuffer);
    });
  } catch (error) {
    throw new Error('Failed to upload image to Cloudinary');
  }
};

// Delete image from Cloudinary
exports.deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    throw new Error('Failed to delete image from Cloudinary');
  }
};

module.exports.cloudinary = cloudinary;

