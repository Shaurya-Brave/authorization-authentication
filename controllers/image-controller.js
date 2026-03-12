const Image = require('../models/image');
const {uploadToCloudinary} = require('../helpers/cloudinary-helper');
const cloudinary = require('../config/cloudinary');

const uploadImage = async(req, res)=>{
    try{
        //check if file is missing in the request object
        if(!req.file){
            return res.status(400).json({
                success: false,
                message: 'File is required for upload'
            });
        }

        const {url, publicId} = await uploadToCloudinary(req.file.path)

        const newImage = await Image.create({
            url,
            publicId,
            uploadedBy: req.userInfo.userId
        })

        res.status(201).json({
            success: true,
            message: 'Image uploaded successfully',
            image: newImage
        })
    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        });
    }
}

const fetchImagesController = async(req, res) => {
    try{
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const skip = (page - 1)*limit;

        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        const totalImages = await Image.countDocuments();
        const totalPages = Math.ceil(totalImages/limit);

        const sortObj = {};
        sortObj[sortBy] = sortOrder

        const images = await Image.find({}).sort(sortObj).skip(skip).limit(limit);
        if(images){
            res.status(200).json({
                success: true,
                currentPage: page,
                totalPages,
                totalImages,
                data: images
            });
        }
    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        });
    }
}

const deleteImageController = async(req, res) =>{
    try{
        const currImageId = req.params.id;
        const currUserId = req.userInfo.userId;

        const image = await Image.findById(currImageId);
        if(!image){
            return res.status(404).json({
                success: false,
                message: 'Image not found'
            });
        }

        if(image.uploadedBy.toString() !== currUserId){
            console.log(image.uploadedBy.toString());
            console.log(currUserId);
            return res.status(403).json({
                success: false,
                message: 'You are not authorised to delete this image'
            });
        }

        await cloudinary.uploader.destroy(image.publicId);

        await Image.findByIdAndDelete(image._id);

        res.status(200).json({
            success: true,
            message: 'Image deleted successfully'
        });

    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        }); 
    }
}

module.exports = {
    uploadImage,
    fetchImagesController,
    deleteImageController
};