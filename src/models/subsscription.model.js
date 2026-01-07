import mongoose, { Schema } from "mongoose"



const subscriptionSchema = new Schema({  
  //one who is subscribing
  subscriber: {
    type: Schema.Types.ObjectId,   
    ref: "User" // user se aaya hai 
  },
  //channel and subscriber dono hai to user hi hai
  channel: {
    type: Schema.Types.ObjectId,
    ref: "User"
  }
},{timestamps: true}
)

export const subscription = mongoose.model("Subscription", subscriptionSchema)
