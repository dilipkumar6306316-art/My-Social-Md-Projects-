import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js";




// ye middelware bus ye defined karega ki mere paas user hai ya nahi   taki esaka use mai logged out karte samaya kar pau |
export const verifyJWT = asyncHandler(async(req, res, next) => { // humesha middelware likhate samay next hota hai
  try { // yaha pe mai cookie ko khola hu kuchh value liya hu| Bearer tokken ka use kiya hun
    const token = req.cookies?.accessToken || req.header ("Authorization")?.replace("Bearer ", "") 
    if (!token){ // ager token bahi hai to 
      throw new ApiError(401, "Unauthorized request")
    }

    // jwt verify karata hai 
    const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET)
    // yaha database call lagaya hai 
    const user = await User.findById(decodedToken?._id).select // ager esake ander decoded tokens hai tb
    ("-password -refreshToken")  // ye dono bto nahi chahiye
  
    if (!user){
      //todo frontend
      throw new ApiError(401, "Invailid Access Token")
    }   

    // ager user hai tb kya karane hai bataye hame please
    req.user = user;  // ab to actual middelware ka use hume routs difined karate samay kiya jana chihiye  ye kuchh bhi kam hone se pahale hi user ka sara data le leta hai 
    next()
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid access token")  
  }
})
