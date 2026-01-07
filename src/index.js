//require('dotenv').config({path: './env'})
import dotenv from "dotenv"
import connectDB from "./db/index.js";
import { app } from "./app.js";


dotenv.config({
  path: './.evn'
})

const ram =() =>{
    console.log("ddddooooood")
  return(
    [
      "ram", "syam"
    ]
  )
};

ram()

connectDB()
.then(() =>{
  app.listen(process.env.PORT || 4000, () => {
    console.log(`Server is running at port : ${process.env.PORT}`);
  })
})
.catch((err) => {
  console.log("MONGO db connection failed !!! ", err);
}
)








/*

import express from "express"
const app = express()
import { DB_NAME } from "./constent.js";

(async () => {
  try{
    await mongoose.connect(`${process.env.MONGOOSE_URI} / ${DB_NAME}`)

      app.on("error", (error)=>{
    console.log("ERROR: ", error);
    throw error
})

    app.listen(process.evn.PORT, () => {
      console.log(`App is listening on port ${process.evn.PORT}`);
      })}
      
      catch(error){
      console.log("ERROR: ", error);
      throw error
      }
    }
  )()

*/