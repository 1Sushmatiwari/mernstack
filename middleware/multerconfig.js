const multer = require('multer')
 const storage = multer.diskStorage({
    destination :(req ,file,cb)=>{
        const allowedFileTypes = ['image/jpg','image/png','image/jpeg']
        if(!allowedFileTypes.includes(file.mimetype)){
            return cb (new error('Invalid file type.only jpg,png,jpeg are allowed.'));
        return
        }
        cb(null,'./storage');

    },
    filename:(req, file, cb)=>{
        cb(null, Date.now()+'-'+file.originalname)
    }
})
module.exports = {multer,storage}