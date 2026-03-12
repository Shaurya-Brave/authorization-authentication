const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const user = require('../models/user');

const registerUser = async(req, res)=>{
    try{
        const {username, email, password, role} = req.body
        
        const checkIfAlreadyExists = await User.findOne({$or : [{username}, {email}]});
        if(checkIfAlreadyExists){
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }
 
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            email, 
            password: hashedPassword
        });
        
        if(newUser){
            res.status(201).json({
                success: true,
                message: 'User registered successfully'
            });
        }else{
            res.status(400).json({
                success: false,
                message: 'Unable to register User'
            });
        }

    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        })
    }
};

const loginUser = async(req, res)=>{ 
    try{
        const {username, password } = req.body;
        const currUser = await User.findOne({username});
        if(!currUser){
            return res.status(400).json({
                success: false,
                message: 'Invalid username'
            });
        }
        const isPasswordMatch = await bcrypt.compare(password, currUser.password);
        if(!isPasswordMatch){
            return res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            });
        }
        
        const accessToken = jwt.sign({
            userId: currUser._id,
            username: currUser.username,
            role: currUser.role
        }, process.env.JWT_SECRET_KEY, {
            expiresIn: '15m'
        });

        res.status(200).json({
            success: true,
            message: 'Logged in successfully',
            accessToken
        });

    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        })
    } 
};

const changePassword = async(req, res)=>{
    try{
        const userId = req.userInfo.userId;
        // extract old and new password
        const {oldPassword, newPassword} = req.body;
        const currUser = await User.findById(userId);
        if(!currUser){
            return res.status(400).json({
                success: false,
                message: 'User not found'
            });
        }
        
        const isPasswordMatch = await bcrypt.compare(oldPassword, currUser.password);
        if(!isPasswordMatch){
            return res.status(400).json({
                success: false,
                message: 'Incorrect old password'
            }); 
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        currUser.password = hashedPassword;
        await currUser.save();

        res.status(200).json({
            success: true,
            message: 'Password changed successfully'
        })

    }catch(err){
        console.log(err);
        res.status(500).json({
            success: false,
            message: 'Something went wrong'
        });
    }
}

module.exports = {loginUser, registerUser, changePassword};