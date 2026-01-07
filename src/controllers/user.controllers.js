import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"; 
import { User } from "../models/user.model.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";


//  1.
const generateAccessAndRefereshToken = async(userId) => {
  try {
    const user = await User.findById(userId) // abhimere paass user ka sara document aa gaya hai 
    const accessToken = user.generateAccessToken() // dono tokens bana gaya jisame user ki kuchh janakari rahegi 
    const refreshToken = user.generateRefereshToken()
    //  jo tokens ganerate karaye hai use save bhi kayaye  hai ..
    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: false }) // refresh tokens database me ssave ho chuka hai 
    return {accessToken, refreshToken}
  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating refresh and access tokens")    
  }
}


//  2.
// user se hum bahut jyada data lete for proper registration 
  // get user details from frontend                                                                    imp{very}
  // validation -not empty
  // check if user already exists : username , email
  // check for images, check for avatar
  // apload them to cloudinary , avatar
  // create user object - create entry in db
  // remove password and refresh token field from response
  // check for user creation. |
  // return res
const registerUser = asyncHandler( async (req, res) => {
  // user ka sara data mere paas aa jata hai    req.body uname se kuchh value le leye hum for   taki hum usape action aply ker sake////////
  const { fullName, email, username, password } = req.body
  console.log( "email: ", email);

  if (
    [fullName, email, username, password].some((field) => // ye some true or false teturn karata hai
    field?.trim() === "") // ager field hai to trim ho jayega nhi hai to 
  )
  {
    throw new ApiError(400, "All field are required") // API error ek function[object] hai jisame ye dono argument pass kaerna hotahai  
  }

  const existedUser = await User.findOne({ // database ek value lene ke liye 
    $or: [{ username }, { email }]         // dolor sign vale keval operatores hote  hai.
  })
  if (existedUser){ // ager user hai to api error bhej do [do value dali aur saara status code pass ho jata hai]
    throw new ApiError(409, "User with email or username already exists")
  }

 // avatar 0 means first property  
  const avatarLocalPath = req.files?.avatar[0]?.path; // ye server pe hai coudinary pe nahi gya hai 
  // const coverImageLocalPath = req.files?.coverImage[0]?.path; // yaha pe tum cover image ko to handel kiya hi nahi 

  let coverImageLocalPath;
  if(req.file && Array.isArray(req.files.coverImage) && req.files.coverImage.length > 0) {
    coverImageLocalPath = req.files.coverImage[0].path
  }

  // ager avatar ka lokal path nhi hai to  
  if( !avatarLocalPath){
    throw new ApiError(400, "Avatar file is required")
  }

  // ab hum cloudinary pe upload karenge  es function ka use hum kar paye kyoki 
  //  ye chhota function utils me hai || time bhi          
  const avatar = await uploadOnCloudinary(avatarLocalPath)
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)

  //  ager avtar nahi to api error bhej do varana pakka programe fatega ||
  if (!avatar) {
    throw new ApiError(400, "Avatar file is required")
  }

   //   [Dtabase dusare quantity me rakha hua hai ]
  // User hi jo database baat ker raha hai ||
  // sabhi object hai jisame data store hai.
  const user = await User.create({
    fullName,
    avatar: avatar.url,
    coverImage: coverImage?.url || "", // ager cover image hai to usaka url nikal lo nahi to || khali chood do ......
    email,
    username : username.toLowerCase() 
  }
)

  const createdUser = await User.findById(user._id).select( // Id ke dvara hi ek user find karane ki koshis karate hai ||
    "-password -refreshToken" // user ka to sab cheez aa jayega to kya nahi chaiye vo ye hai ||
  )

  if(!createdUser){ // ager ye criated user nhi hai to fir kya karana hai 
    throw new ApiError(500, "Something went wrong while registering the user")
  }


  // utils me bna hai ki kaise hume ek api response dena hai |.
  return res
  .ststus(201)
  .json(
    new ApiResponse(200, createdUser, "User registered successfully")
  )
})

console.log("ffffffffffffffff:"  )
//  3.
  // req body -> data
  // username or email
  // find the user
  // password check
  // access and refresh token
  //send cookie
const loginUser = asyncHandler(async (req, res) => {

  // humane data nikal liya , now inhi base pe per authenticationn ko per forms karenge|"|||"
  const {email, username, password} = req.body

  console.log("email")

  //console.log(req.body)

  if (!(username || !email)){ // ager dono hi nahi hai to vahi apana api error hi bheja jayega ||
    throw new ApiError(400, "username or email is required")
  }

  const user = await User.findOne({ // or => ya [ user ke base pe ya to email ke base pe ]
    $or: [{username}, {email}] // kis base per mujhe database se user chahiye taki khuchh match kare aur hum uski sari value ko le sake||
  })

  if (!user) { // ager user nahi  mila esaka matlab vo kabhi database me gaya hi nahi  (not registered)
    throw new ApiError(404, "User does not exist")    
  } 

  // small se user ye data base se liya gaya user hai jo mere data base me registered hai |
  const isPasswordValid = await user.isPasswordCorrect(password) // ye password vo hai jo uer ne banaya hai hai |
    
    if (!isPasswordValid) { // ager valid nahi hai to
    throw new ApiError(401, "Invalid user credentials")    
  } 
 // readebility ko hamesha standerisised pe rakhana hai | uper es function ko banaya gaya gayahai 
const {accessToken, refreshToken} =  await generateAccessAndRefereshToken(user._id) // esese mujhe access and refresh tokens milta hai 


// user ko mujhe kya bhejana hai 
const loggedInUser = await User.findById(user._id)
.select("-password -refreshToken")


const options = {      // cookie genaret hogi user ko bhi ye dikhayi to degi mager koi usame koi chang nahi ker sakta hai ||
httpOnly: true,
secure: true
}

return res
.status(200)
.cookie("accessTocken", accessToken, options) // cookie ke ander sare token samahit hai |
.cookie("refreshToken", refreshToken, options)
.json(
  new ApiResponse(
    200, // api response ka stayus code 
    {
      user: loggedInUser, accessToken, refreshToken // api ka response ka data hai 
    },
    "User logged In Successfully"
  )
)
})



// 4. mai kisi user ko logged out kaise kar sakata hun |
const logoutUser = asyncHandler(async(req, res) => {

  await User.findByIdAndUpdate(  
    req.user._id,  // ye middelware ne diya hai kyoki usane save ker liya hai hai {{{{{database se qurry mari aur vailu mil gaya  esame se jo chahe vo lele }}}}}
    {
      $set: {  // refresh token gayab ker do yaarj
        refreshToken: undefined
      }
    },
    {
        new: true
      }    
  )
  
const options = {
  httpOnly: true,
  secure: true
}

return res
.status(200)
.clearCookie("accessToken", options)
.clearCookie("refreshToken", options)
.json(
  new ApiResponse(200, {}, "User logged Out")
)
})


//  5.
// debugging practice jlmjljjfokjoioflkjfv  {jjoijfjioffjjf}
//  ager man lete hai ki aadhe ya ghante ke baad aapaka ssession expire ho jata hai to dobara user logedIn hone ke liye 
//  usse end point hit karaker hum access tokens lenge and apane database ke refresh token se match karaker dekhenge tb user crif  login ho jayega 
const refreshAccessToken = asyncHandler(async(req, res) =>{
  const incomingRefreshToken = req.cookie.refreshToken || req.body.refreshToken

  if(!incomingRefreshToken){ // nahi hai to
  throw new ApiError(401, "unauthorized request")
  }

try {  
    const decodedToken = jwt.verify(  // 
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET
    )
    //  refresh token me keval id hai bus usi ke bes per user ke saare details nikalo 
    const user = await User.findById(decodedToken?._id)
    
    if(!user){  // nhi hai user to 
    throw new ApiError(401, "Invalid refresh token")  
    }
      //  yaha hum pahle match karate hai jo refresh token save hai and jo user ka ka access tokken generate hua hai 
      //  ager match hua to 
    if(incomingRefreshToken !== user?.refreshAccessToken) { // database me jo hum refresh token token save kara te hai vo bhi user me hi save hota hai 
      throw new ApiError(401, "Refresh token is expired or used")
    }

    //  naye  tokens ban gaya aur kya chahiye  bas |||| new refresh token
    const { accessToken, newRefreshToken} = await generateAccessAndRefereshToken(user._id)
    return res 
    .ststus(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken" , newRefreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
        accessToken, refreshToken: newRefreshToken},
        "Access token refreshed"        
      )
    )
    const options = {
      httpOnly: true,
      secure: true
    }
} catch (error) {
  throw new ApiError(401,error?.message || "Invalid refresh token")
}  
})

const changeCurrentPassword = asyncHandler(async(req, res) => {

  // koi apana password change kar parha hai esaka matlab hai ki aap loggedIn to pahale se hi ho 
  const {oldPassword, newPassword, confPassword} = req.body // yaha se jo data user ka milata hai vo hai abhi abhi data user just inpute kiya hai 

  if(!(newPassword === confPassword)) {
    throw new ApiError(400, "Password not matched")
  }

  const user = await User.findById(req.user?._id) // ye vo data de rha hai jo middelware se chalata hai 
  const isPasswordCorrect = await user.isPasswordCorrect(oldPassword) // true or false return karega keval bus ||

  if(!isPasswordCorrect){
    throw new ApiError(400, "Invailid old password")
  }

  user.password = newPassword // purana password ko new password ke rup me save kar do ||
  await user.save({validateBeforeSave: false}) // ye data base me save ho jata hai ||
  return res
  .status(200)
  .json(new ApiResponse(200, {}, "Password changed successfully"))
})


// yaha kuchh to problem hai 
const getCurrentUser = asyncHandler (( res) => { //change by me
  return res
  .status(200)
  .json(200, req.user, "current user fetched successfully")
})


// esame kevale details ko update ker rahe hai ager hume file ko updata karane hoto alg rkha jata hai 
const updateAccountDetails = asyncHandler(async(req, res) => {
  const {fullName,email} = req.body 

  if(!fullName || !email) {
    throw new ApiError(400, "All fields are required")
  }  
  const user = User.findByIdAndUpdate( // database se baat kiya gaya
    req.user?._id,
    {                               //mongoDB ke Operater
      $set: {
        fullName: fullName,
        email: email
      }
    },
    {new: true}
  ).select("-password")
  return res
  .status(200)
  .json(new ApiResponse(200, user, "Accont details updated successlly"))
});


// yaha avatar ko  update karana hai 
const updateUserAvatar = asyncHandler(async(req, res) => {
  const avatarLocalPath = req.file?.path  // multer middelware ke through hi hota hai 

  if(!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is missing")
  }

  // TODO: delete old image - assignment
  const avatar = await uploadOnCloudinary(avatarLocalPath)  // avatar ko cloudinary pe le jake save ker diya ho |

  if(!avatar.url) {
    throw new ApiError(400, "Error while uploading on avatar")
  }
  
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:{
        avatar: avatar.url  // cloudinary ke url pe  save and change kiya jayega 
      }
    },

    {new: true}
  ).select("-password")
    return res
  .status(200)
  .json(
    new ApiResponse(200, user, "Avatar Image updated successfully")
  )
})

//////
const updateUserCoverImage = asyncHandler(async(req, res) => {
  const coverImageLocalPath = req.file?.path
  if(!coverImageLocalPath) {
    throw new ApiError(400, "Cover Image file is missing")
  }
  const coverImage = await uploadOnCloudinary(coverImageLocalPath)
  if(!coverImage.url) {
    throw new ApiError(400, "Error while uploading on Image")
  }
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    {
      $set:{
        coverImage: coverImage.url
      }
    },
    {new: true}
  ).select("-password")
  return res
  .status(200)
  .json(  // vahi user pass kiya gaya hai as data  jo upadated hai gggjhhggkg
    new ApiResponse(200, user, "Cover Image updated successfully")
  )
})

const getUserChannelProfile = asyncHandler(async(req, res) => {
  const { username } = req.params
  if(!username?.trim()) {
    throw new ApiError(400, "username is missing")
  }

  const channel = await User.aggregate ([
    {
      $match: {
        username: username?.toLowerCase()
      }
    },  
      {      
        $lookup: {
        from: "Subscription",
        localField: "_id",
        foreignField: "channel",
        as: "subscribers"
        }
      },    
      {
        $lookup: {
              from: "Subscription",      
              localField: "_id",      
              foreignField: "subscriber",
              as: "subscribedTo"
        }
      },
      {
        $addFields: {
          subscribersCount: {
            $size: "$subscribers"
          },
          channelSubscribedToCount: {
            $size: "$subscribedTo"
          },
          isSubscribed: {
            $cond: {
              if: {$in: [req.user?._id, "$subscribers.subscriber"]},

              then: true,
              else: false
            }
          }
        }
      },    
    {
      $project: {
        fullName: 1,
        username: 1,
        subscribersCount: 1,
        channelSubscribedToCount: 1,
        isSubscribed: 1,
        avatar: 1,
        coverImage: 1,
        email: 1
    }
    }
  ])

  if(!channel?.length) {
    throw new ApiError(404, "channel does not exists")
  }

  return res
  .status(200)
  .json(
    new ApiResponse(200, channel[0], "User channel fetched successfully")
  )
})

console.log("ram")

//watch History
const getWatchHistory = asyncHandler(async(req, res) => {
    //string milati hai
    const user = await User.aggregate([
      {
        $match: {
          _id: new mongoose.Types.ObjectId(req.user._id)
        }
      },
      {
        $lookup: {
          from: "videos",
          localField: "watchHistory",
          foreignField: "_id",
          as: "watchHistory",
          pipeline: [
            {
              $lookup: {    // hum kis najariye se dekhana hota hai {{mongoDB me her bar nya user create hota hai }}
                from: "users",
                localField: "owner",
                as: "owner",
                pipeline: [
                  {
                    $project: {
                      fullName: 1,
                      username: 1,
                      avatar: 1
                    }
                  }
                ]
              }
            },
            {
              $addFields:{
                owner: {
                  $first: "$owner"
                }
              }
            }
          ]

        }
      }
    ])
    return res
    .status(200)
    .json(
      new ApiResponse(200, user[0].getWatchHistory, "watch History fetched successfully")
    )
})

export { 
  registerUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  changeCurrentPassword,
  getCurrentUser,
  updateAccountDetails,
  updateUserAvatar,
  updateUserCoverImage,
  getUserChannelProfile,
  getWatchHistory
 }