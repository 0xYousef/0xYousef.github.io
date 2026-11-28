export const environment = {
    production: true,
    emailjs: {
      serviceId: 'service_lkn5dsh',
      templateId: 'template_qkb921c',
      publicKey: 'gj10JR08zf56xDfDt'
    },
    // Cloudinary image CDN. Only the cloud name goes here: it is public by design.
    // NEVER put the API key or secret in this file; they are only used by scripts/cloudinary-upload.mjs.
    // Leave cloudName empty to serve images from src/assets instead.
    cloudinary: {
      cloudName: '',
      folder: 'portfolio',
    },
  };
