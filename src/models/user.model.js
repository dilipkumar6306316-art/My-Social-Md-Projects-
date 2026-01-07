import mongoose, {Schema} from "mongoose"; 
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt"




const userSchema = new Schema (
  {
    username: {
      type: String,
      required: true,
      unique : true,
      lowercase:true,
      trim: true,
      index: true
    },


    email: {
      type: String,
      required: true,
      unique : true,
      trim: true,
    },


    fullName: {
      type: String,
      required: true,
      index: true,
      trim: true
    },


    avatar: {
      type : String, // cloudinary url (image uploade by user)
      required : true,
    },


    coverImage : {
      type: String,
    },
    

    watchHistory: [
      {
        type: Schema.Types.ObjectId,
        ref: "video"// video schema vale model se liya gaya hai.
      }
    ],



    password: {
      type: String,
      required: [true, 'password is required']
    },



    refreshToken: { ///////////////////////////////////////////////////// kuchh probelm 
      type: String
    },
  },

// createdAt & updatetedAT
  {
    timestamps: true 
  }
)
// uper hai user ki schemas 
// neehe do samasyao ka samadhan kiya gya hai 1. password ko encripted form me rkhna hai 
// 2. 





userSchema.pre( "save", async function (next){

  if (!this.isModified("password")) //jab mai password modified hi nahi hua hai to hato yaha se || 
    return next(); // aage nahi jayega yahi se return kar dega ||
  this.password = await bcrypt.hash(this.password, 10) // yahi fun hai; || time to lagega 
  next()
} )

console.log("tttttt")


// check passward
userSchema.methods.isPasswordCorrect = async function (password){
  return await bcrypt.compare(password, this.password) // password ka checkup kara rha hai tabhi aage ka karyakram hoga [true | false]
}

//  access tokens 
userSchema.methods.generateAccessToken = function (){ // ye tokens genarete karke vapas lauta dete hai
  return jwt.sign(
    {                        // yaha pe ye access token hai |
      _id: this._id,
      email: this.email,
      userSchema: this.username,
      fullName: this.fullName
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      expiresIn: process.env.ACCESS_TOKEN_EXPIRY
    }
  )
}


//  refresh token bar bar refresh hota rahta hai [isaliye information kam rahati hai]
userSchema.methods.generateRefreshToken = function (){
    return jwt.sign(
    {
      _id: this._id,  
    },
    process.env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY
    }
  )
}


// ye direct deta base se baat ker sakata hai
export const User = mongoose.model( "User", userSchema )