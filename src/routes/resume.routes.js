import { Router } from "express"
import { 
    getResumeData,
    saveResumeData, 
    selectedResumeData, 
    updateResumeData,
    deleteResume,
    atsChecker
} from "../controllers/resume.controller.js"
import { imageUpload, resumeUpload } from "../middlewares/multer.middleware.js";

const router = Router()

// router.route("/saveResumeData").post(saveResumeData)
router.route("/saveResumeData").post(imageUpload.single('profileImg'), saveResumeData);
router.route("/getResumeData").get(getResumeData)
router.route("/selectedResumeData/:id").get(selectedResumeData)
router.route("/updateResumeData/:id").put(imageUpload.single('profileImg'), updateResumeData)
router.route("/deleteResume/:id").delete(deleteResume)

router.route("/uploadResume").post(resumeUpload.single('resume_file'), atsChecker)



export default router