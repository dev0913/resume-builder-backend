
import { User } from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { uploadOnCloudinary } from '../utils/Cloudinary.js'

const generateAccessAndRefreshTokens = async (userId) => {

    try {

        const user = await User.findById(userId)

        const refreshToken = await user.generateRefreshToken()
        const accessToken = await user.generateAccessToken()

        user.refreshToken = refreshToken;
        await user.save({ validateBeforeSave: false })

        return {
            refreshToken,
            accessToken
        }

    } catch (error) {
        throw new ApiError(500, "Internal Server Error")
    }
}

const registerUser = asyncHandler(async (req, res) => {

    const { fullName, email, password, contact } = req.body


    if (
        [fullName, email, password, contact].some((field) => field?.trim === "")
    ) {

        throw new ApiError(400, "All Fields are required!")
    }

    const existedUser = await User.findOne({ email })



    if (existedUser) {
        throw new ApiError(409, "User email already exists")
    }

    const avatarLocalPath = req.file?.path



    const avatar = await uploadOnCloudinary(avatarLocalPath)



    const user = await User.create({
        fullName,
        avatar: avatar?.url,
        email,
        password,
        contact
    })

    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )

    if (!createdUser) {
        throw new ApiError(500, "User not created !")
    }

    return res.status(201).json(
        new ApiResponse(200, createdUser, "User registered Successfully!")
    )

})


const loginUser = asyncHandler(async (req, res) => {

    const { email, password } = req.body

    if (!email) {
        throw new ApiError(400, "Email is required")
    }

    const user = await User.findOne({ email })

    if (!user) {
        throw new ApiError(400, "User does not exist")
    }

    const isPasswordValid = await user.isPasswordCorrect(password)

    if (!isPasswordValid) {
        throw new ApiError(400, "Invalid User Credentials")
    }

    const { accessToken, refreshToken } = await generateAccessAndRefreshTokens(user._id)

    const loggedInUser = await User.findById(user._id).select("-password -refreshToken")

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        
    }

  

    return res.status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
        new ApiResponse(
            200,
            {
                user: loggedInUser, accessToken, refreshToken
            },
            "User logged in SuccessFully"
        )
    )

})


const logoutUser = asyncHandler( async(req,res) => {

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                refreshToken: undefined
            },
            
        },
        {
            new:true
        }
    )   

    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200,{},"User Logged out "))


})

const handleOAuthSuccess = async (req, res) => {
    try {
        const { user, tokens } = req.user;

        const options = {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
        }
        // Set authentication cookies
        res.cookie("accessToken", tokens.accessToken, options);
        res.cookie("refreshToken", tokens.refreshToken, options);

        return res
        .status(200)
        .json(new ApiResponse(200,
            {
            message: "Authentication successful",
            provider: user.provider,
            user,
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken
        }, "User Logged In"));
    } catch (error) {

            throw new ApiError(500, error?.message || "Internal Server Error while log in with provider");
    }
};

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const user = await User.findById(decodedToken?._id)
    
        if (!user) {
            throw new ApiError(401, "Invalid refresh token")
        }
    
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used")
            
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken} = await user.generateAccessToken()
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }

})

export {
    registerUser,
    loginUser,
    logoutUser,
    generateAccessAndRefreshTokens,
    handleOAuthSuccess,
    refreshAccessToken,

}
