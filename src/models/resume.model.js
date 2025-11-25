import mongoose from "mongoose";

const resumeSchema = new mongoose.Schema(
  {
    resumeData: { type: Object, required: true }, 
    createdBy: { type: String, required: true }, 
    resumeName: { type: String, required: true }, 
  },
  { timestamps: true }
);

export const Resume =  mongoose.models.resume || mongoose.model("Resume", resumeSchema);
