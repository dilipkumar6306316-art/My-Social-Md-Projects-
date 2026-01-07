import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"


const app = express();
// app.use(cors({
//   origin: process.env.CORS_ORIGIN,
//   credentials:true
// }))

// app.use(express.json({limit: "16kb"}))
// app.use(express.urlencoded({extended: true, limit: "16kb"}))
// app.use(express.static("public"))
app.use(cookieParser())  // app.req ke ander ab humesha ke liye cookie ho gaya  jaha man kare access karo  esaliye middelware me access bhi kiya hu |

// Routes imports 
import userRouter from './routes/user.routes.js'

//router declaration
app.use("/api/v1/users", userRouter);

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials:true

}));
// jab form bhera tb data liya
app.use(express.json({
  limit: "16"
}));

// jb url se datd ata hai to
app.use(express.urlencoded({extended:true, limit:"16kb"}));
// public assets hote hai jaise image 
app.use(express.static("public"));

//http://localhost:8000/api/v1/users/register

export { app };