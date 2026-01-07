import mongoose from "mongoose"; 
import { DB_NAME } from "../constent.js"; 
import express from "express"


const app = express()
const connectDB = async () => {
  try{
    const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DB_NAME}`)
    //console.log(connectionInstance)
    console.log(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`);

  }catch(error){
    console.log("MONGODB connection error" , error);
    process.exit(1)
  }
}
export default connectDB

import dotenv from 'dotenv'
dotenv.config({ path: '/custom/path/to/.env' })