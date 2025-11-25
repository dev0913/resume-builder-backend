
import PDF from "pdf-parse/lib/pdf-parse.js";
import { Resume } from "../models/resume.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteFromCloudinary, updateOnCloudinary, uploadOnCloudinary } from "../utils/Cloudinary.js";
import fs from 'fs';
import path from 'path';
import { atsResponse } from "../utils/GeminiAI.js";


const saveResumeData = async (req, res) => {

  const { userId, resumeName } = req.body;




  const resumeData = JSON.parse(req.body.resumeData);

  if (!userId) {
    throw new ApiError(401, "Created By Not Found!")
  }

  if (req.file) {
    const localFilePath = req.file?.path;

    const cloudinaryResponse = await uploadOnCloudinary(localFilePath);

    console.log("cloudinaryResponse", cloudinaryResponse)

    if (!cloudinaryResponse) {
      throw new ApiError(500, "Failed to upload image to Cloudinary");
    }


    resumeData.personalDetails.profileImg = cloudinaryResponse.secure_url;
  } else {

    resumeData.personalDetails.profileImg = '';
  }




  const resume = new Resume({
    resumeData: resumeData,
    createdBy: userId,
    resumeName: resumeName
  });

  await resume.save();

  return res
    .status(200)
    .json(
      new ApiResponse(200, resume, "Form data saved successfully"));

};

const getResumeData = asyncHandler(async (req, res) => {

  const { createdBy } = req.query; // Expect userId as a query parameter

  if (!createdBy) {
    throw new ApiError(401, "User Resume Id Not Found!")
  }

  // Find resumes where createdBy equals the provided userId
  const resumes = await Resume.find({ createdBy: createdBy });
  return res
    .status(200)
    .json(new ApiResponse(200, { resumeData: resumes }, "Resumes Fetched Successfully!"));

})

const selectedResumeData = asyncHandler(async (req, res) => {

  const { id } = req.params;
  if (!id) {
    throw new ApiError(401, "Resume Id Not Found!")
  }

  const resume = await Resume.findOne({ _id: id });
  return res
    .status(200)
    .json(new ApiResponse(200, resume, "Resume Fetched Successfully!"));

})

const updateResumeData = asyncHandler(async (req, res) => {

  const { id } = req.params;

  // Validate the resume ID
  if (!id) {
    throw new ApiError(401, "Resume ID not found!");
  }

  // console.log(req.body)
  const { resumeName } = req.body;

  const resumeData = JSON.parse(req.body.resumeData)


  // console.log("resumeData", resumeData)
  if (!resumeData && !resumeName) {
    throw new ApiError(400, "Both Field Are Required!");
  }

  const existingResume = await Resume.findById(id);
  if (!existingResume) {
    throw new ApiError(404, "Resume not found!");
  }

  if (req.file) {
    const localFilePath = req.file.path;

    let newUpload;
    const oldImageUrl = existingResume.resumeData?.personalDetails?.profileImg;

    console.log("Old Image URL:", oldImageUrl);

    if (oldImageUrl && typeof oldImageUrl === "string") {
      // ✅ Use Cloudinary update if old image exists
      newUpload = await updateOnCloudinary(oldImageUrl, localFilePath);
    } else {
      // ✅ Upload new image if no previous image
      newUpload = await uploadOnCloudinary(localFilePath);
    }

    // 🔥 Check for Cloudinary errors
    if (!newUpload || !newUpload.secure_url) {
      throw new ApiError(500, "Failed to upload image to Cloudinary");
    }

    console.log("Cloudinary upload response:", newUpload);

    // ✅ Update the image URL in resume data
    resumeData.personalDetails.profileImg = newUpload.secure_url;
  }


  const updateResume = await Resume.findByIdAndUpdate(
    id,
    {
      $set: {
        resumeData: resumeData,
        resumeName: resumeName,
      },
    },
    { new: true }
  );


  if (!updateResume) {
    throw new ApiError(404, "Resume not found!");
  }

  // Send the updated resume as the response
  res.status(200).json(new ApiResponse(200, updateResume, "Resume Updated Successfully!"));
})


const deleteResume = asyncHandler(async (req, res) => {

  const { id } = req.params;

  if (!id) {
    throw new ApiError(401, "Resume Id Not Found!");


  }

  const existingResume = await Resume.findById({ _id: id })

  const existingFile = existingResume.resumeData?.personalDetails?.profileImg

  if (existingFile) {
    const parts = existingFile.split("/");
    const publicIdWithExtension = parts[parts.length - 1];
    const publicId = publicIdWithExtension.split(".")[0];  // 
    const deleteFile = deleteFromCloudinary(publicId)
    console.log("SuccessFully deleted File")
  }

  const deleteResume = await Resume.findByIdAndDelete({ _id: id })

  if (!deleteResume) {
    throw new ApiError(500, "Resume Not found or Already Deleted!")
  }

  res.status(200).json(new ApiResponse(200, deleteResume, "Resume Deleted Successfully!"));

})


const atsChecker = asyncHandler(async (req, res) => {





  try {
    // 1. Check if file is uploaded
    if (!req.file) {
      throw new ApiError(400, "No resume file uploaded")
    }

    const resumeFilePath = req.file.path

    console.log(resumeFilePath)

    // 3. Ensure the file exists before reading
    if (!fs.existsSync(resumeFilePath)) {
      return res.status(400).json({ error: 'File not found on server' });
    }
    const resumeBuffer = fs.readFileSync(resumeFilePath);

    let resumeData = ""

  await PDF(resumeBuffer).then(function (data) {
      console.log(data.text);
      resumeData = data.text  // This will give you the extracted text
    }).catch(function (error) {
      console.error('Error parsing PDF:', error);
    });

    const resumeText = resumeData

    const { JD } = req.body;



    if (!JD) {
      throw new ApiError(400, "Job description is required")
    }

    const atsFeedback = await atsResponse(resumeText, JD);

    console.log(atsFeedback)
    
    


    res.status(200).json(new ApiResponse(200, atsFeedback, "ATS analysis completed successfully"));

    // 7. (Optional) Delete temp uploaded file after processing
    fs.unlinkSync(resumeFilePath);
  }

  catch (error) {
    console.error('Error in ATS Checker:', error);
    res.status(500).json({ error: error.message || 'Something went wrong during ATS processing' });
  }

  
})




export {
  saveResumeData,
  getResumeData,
  selectedResumeData,
  updateResumeData,
  deleteResume,
  atsChecker
}