import { v2 as cloudinary } from 'cloudinary'
// file system hai chahe jaha chahe vaha esase file ko read | wright ker sakate hai.
import fs from "fs" 
// pta nhi kha se aayii mager file file server pe aa gyi hai || use server se lene ke baad server se delete bhi ker dete hai ||

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET,
});


// ye bhi Database jitana pechida hai | esliye esame time to lagata hai  | async-await
const uploadOnCloudinary = async (localFilePath) => {
  try {
    if(!localFilePath) // jab file ki path hii nhi hai to null lauta denge||
      return null
    //upload the file on cloudinary
    const response = await cloudinary.uploader.upload(localFilePath, { // yaha tumane mistake kiya tha ||  upload nhi tha
      resource_type: "auto"
    })
    //file has been uploaded successfully
    console.log("Fill is uploaded on cloudinary",response.url)
    fs.unlinkSync(localFilePath)
    return response;
  } 
  
  catch (error) {
    fs.unlinkSync(localFilePath)// removed the localy saved temporary file as upload opration got failed
    return null;    
  }
}

export {uploadOnCloudinary}

/*
cloudinary.v2.uploader
.upload("dog.mp4", {
  resource_type: "video", 
  public_id: "my_dog",
  overwrite: true, 
  notification_url: "https://mysite.example.com/notify_endpoint"})
.then(result=>console.log(result));*/