import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import { Strategy as LinkedInStrategy } from "passport-linkedin-oauth2";
import { User } from "../models/user.model.js"; 
import { generateAccessAndRefreshTokens } from "../controllers/user.controller.js";

// Generic function to handle OAuth users
const handleOAuthUser = async (provider, profile, done) => {
    try {
        let user = await User.findOne({ providerId: profile.id }).select("-password -refreshToken");

        if (!user) {
            user = await User.create({
                fullName: profile.displayName || profile.username,
                email: profile.emails ? profile.emails[0].value : `${profile.username}@${provider}.com`,
                avatar: profile.photos?.[0]?.value || "https://www.gravatar.com/avatar/",
                provider: provider,
                providerId: profile.id
            });
        }

       

        // Generate JWT tokens
        const tokens = await generateAccessAndRefreshTokens(user._id);

        return done(null, { user, tokens });
    } catch (err) {
        return done(err, null);
    }
};

// Google Strategy
passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: "/api/v1/users/auth/google/callback",
        },
        (accessToken, refreshToken, profile, done) => handleOAuthUser("google", profile, done)
    )
);

// GitHub Strategy
passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: "/api/v1/users/auth/github/callback",
            scope: ["user:email"],
        },
        (accessToken, refreshToken, profile, done) => handleOAuthUser("github", profile, done)
    )
);

// LinkedIn Strategy
passport.use(
    new LinkedInStrategy(
        {
            clientID: process.env.LINKEDIN_CLIENT_ID,
            clientSecret: process.env.LINKEDIN_CLIENT_SECRET,
            callbackURL: "/api/v1/users/auth/linkedin/callback",
            scope: ["r_emailaddress", "r_liteprofile"],
        },
        (accessToken, refreshToken, profile, done) => handleOAuthUser("linkedin", profile, done)
    )
);

export default passport;