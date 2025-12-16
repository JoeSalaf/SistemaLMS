const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadToCloudinary = async (buffer, folder, resourceType = 'auto') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
        allowed_formats: ['pdf', 'jpg', 'jpeg', 'png', 'gif', 'mp4', 'avi', 'mov']
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );
    uploadStream.end(buffer);
  });
};
const getPreviewUrl = (publicId, resourceType = 'raw') => {
  if (resourceType === 'raw') {
    // Para PDFs, usar flag para que NO fuerce descarga
    return cloudinary.url(publicId, {
      resource_type: 'raw',
      secure: true,
      // Cloudinary interpretará esto como "no forzar descarga"
      transformation: []
    });
  }
  
  // Para imágenes y videos, URL normal
  return cloudinary.url(publicId, {
    resource_type: resourceType,
    secure: true
  });
};

const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });
    return result;
  } catch (error) {
    throw error;
  }
};


module.exports = {
  cloudinary,
  uploadToCloudinary,
  deleteFromCloudinary,
  getPreviewUrl
};
