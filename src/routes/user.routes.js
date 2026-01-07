import { Router } from "express";
import { loginUser, changeCurrentPassword, getCurrentUser, getUserChannelProfile, getWatchHistory, logoutUser, refreshAccessToken, registerUser, updateAccountDetails, updateUserAvatar, updateUserCoverImage } from "../controllers/user.controllers.js";
import { upload } from "../middlewares/multer.middleware.js"
import { verifyJWT } from "../middlewares/auth.middileware.js";
import { get } from "mongoose";



const router = Router() 
router.route("/register").post(
  //  ye ek middekware hi to hai  bus batt ye hai ki kahi aur na likh kar yahi llikha gaya hai |
  upload.fields ([
    {
      name: "avatar",
      maxCount: 1
    },
    {
      name: "coverImage",
      maxCount: 1
    }
  ]),
  registerUser
) 


router.route("/login").post(loginUser)

//sequred routes
router.route("/logout").post(verifyJWT, logoutUser) //pahela run ho gay a usake bad next option aata hai and tabhi agala vala chalata hai {{{{{{{aap jitane chahe utane middelware add kar sakate ho ho ek ke baad }}}}}}}
router.route("/refresh-token").post(refreshAccessToken)

//change password route 
router.route("/change-password").post(verifyJWT, changeCurrentPassword)  //verifyJWT middelware
router.route("/current-user").get(verifyJWT, getCurrentUser)
router.route("/update-account").patch(verifyJWT, updateAccountDetails)
router.route("/avatar").patch(verifyJWT, upload.single("avatar"), updateUserAvatar)  //upload second middelware
router.route("/cover-image").patch(verifyJWT, upload.single("/coverImage"), updateUserCoverImage)
router.route("/c/:username").get(verifyJWT, getUserChannelProfile)
router.route("/history").get(verifyJWT, getWatchHistory)




export default router