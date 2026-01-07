import multer from "multer"; 


const storage = multer.diskStorage({
  // multer sare file ko leke apane server pe
  destination: function (req, file, cb) {
    cb(null, "./public/temp") // jahape mai apanni saary file rakhunga vo folder 
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname)  // yaha maine file bheji hai tabhi jaker hi avatar change me isaka use kiya hu |{{{{[kai jagaho per hum file   and  files ka use karte hai  joisame se data  nikalate hai]}}}}
  }
})

export const upload = multer({ 
  storage, 
});