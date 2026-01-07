import mongoose, {Schema} from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";



const videoSchema = new Schema(
  {
    videoFile: {
      type : string,
      required : true
    },

    thumbnail:{  // cloudinary url
      type : string,
      required : true
    },


    title:{
      type : string,
      required : true
    },

    description:{
      type : string,
      required : true
    },

    duration:{  // ye information to cloudinary vala bhejata hai 
      type : Number,
      default: 0

    },

    views: {
      type: Number,
      default:0,

    },

    ispublished: {
      type: Boolean,
      default : true
    },

    owner:
    {
      type: Schema.Types.ObjectId,
      ref: "User" // user Schema se liya gya hai 
    }
  },
  {
    timestamps : true
  }
)
  //  apane khud ka plug in ker sakate hai ,,,,,,,,,isase hum aggrigationn pipeline llikh sakte hai |||||
videoSchema.plugin(mongooseAggregatePaginate)


export const video = mongoose.model( "Video", videoSchema) 