import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import passport from './config/passport.js'
 

//import Routes

import userRouter from './routes/user.routes.js'
import resumeRouter from './routes/resume.routes.js'



const app = express()


app.use(cors({
    origin: process.env.CORS_ORIGIN,
    credentials:true
}))
app.use(express.json())
app.use(express.urlencoded({extended: true, limit:"16kb"}))
app.use(express.static("public"))

app.use(cookieParser())
app.use(passport.initialize());



//Router Declarations

app.use("/api/v1/users", userRouter)
app.use("/api/v1/resume", resumeRouter )




export {app}