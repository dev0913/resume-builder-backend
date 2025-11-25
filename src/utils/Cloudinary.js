import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs'

cloudinary.config({ 
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
    api_key: process.env.CLOUDINARY_API_KEY, 
    api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (localFilePath) => {

    try {
        
        if(!localFilePath) return null

        const response = await cloudinary.uploader.upload(localFilePath,{
                resource_type:"image"
            })

        fs.unlinkSync(localFilePath)
        return response

    } catch (error) {
        
        fs.unlinkSync(localFilePath)
        return null
    }
}

export const deleteFromCloudinary = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        // console.log("deleteCloudinary", result)
        if (result.result !== "ok") {
            // console.warn("Failed to delete image:", publicId);
            return null;
        }

        // console.log(`Deleted image: ${publicId}`);
        return result;

    } catch (error) {
        console.error("Cloudinary Deletion Error:", error);
        return null;
    }
};

// export const updateOnCloudinary = async (oldImageUrl, localFilePath) => {
//     try {
//         // Extract the public ID from the old image URL
//         if (oldImageUrl) {
//             const parts = oldImageUrl.split("/");
//             const publicIdWithExtension = parts[parts.length - 1];
//             const publicId = publicIdWithExtension.split(".")[0];  // Remove file extension

          
//             await deleteFromCloudinary(publicId);
//         }


//         const newUpload = await uploadOnCloudinary(localFilePath);
//         console.log("ProfileImg Uploaded Successfully!")
//         fs.unlinkSync(localFilePath)

//         return newUpload;

//     } catch (error) {
//         fs.unlinkSync(localFilePath)
//         console.error("Cloudinary Update Error:", error);
//         return null;
//     }
// };

export const updateOnCloudinary = async (oldImageUrl, localFilePath) => {
    try {
        // Delete old image if it exists
        if (oldImageUrl) {
            const parts = oldImageUrl.split("/");
            const publicIdWithExtension = parts[parts.length - 1];
            const publicId = publicIdWithExtension.split(".")[0];
            await deleteFromCloudinary(publicId);
        }

        const newUpload = await uploadOnCloudinary(localFilePath);
        console.log("ProfileImg Uploaded Successfully!");

        // ✅ Only delete the file if it exists
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return newUpload;

    } catch (error) {
        // ✅ Also check existence before deleting in the catch block
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        console.error("Cloudinary Update Error:", error);
        return null;
    }
};

export {uploadOnCloudinary}