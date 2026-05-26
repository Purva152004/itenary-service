const fs = require("fs");
const { cloudinary, hasCloudinaryConfig } = require("../config/cloudinary");

const uploadToCloudinary = async (filePath) => {
  if (!hasCloudinaryConfig()) {
    return null;
  }

  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder: "travel-ai-itinerary",
      resource_type: "auto"
    });

    return result;
  } catch (error) {
    console.error(`Cloudinary upload failed, using local file instead: ${error.message}`);
    return null;
  }
};

const removeLocalFile = (filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return;
    }

    fs.unlinkSync(filePath);
  } catch (error) {
    console.error(`Local file cleanup failed: ${error.message}`);
  }
};

module.exports = {
  uploadToCloudinary,
  removeLocalFile
};