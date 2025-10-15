const jwt = require('jsonwebtoken');
const User = require('../models/userModel');


exports.isAuthenticated = async (req,res,next)=> {
    try{
        const token = req.header("Authorization")?.replace("Bearer ", "");
        if(!token){
            return res.status(401).json({
                sucess: false,
                message: 'Authorization token missing'
            })
        }
        jwt.verify(token,process.env.VERIFICATION_TOKEN, async (err,decoded)=> {
            if(err){
                if(err.name==='TokenExpiredError'){
                    return res.status(401).json({
                        sucess: false,
                        message: 'Token has expires, use refresh token to genrate again'
                    })
                }
                return res.status(401).json({
                    sucess: false,
                    message: 'Token Verification failed'
                })
            }
            const {id} = decoded;
            const user = await User.findById(id);
            if(!user){
                return res.status(404).json({
                    sucess: false,
                    message: 'User not found'
                })
            }
            req.userId = user._id;
            next();
        })
    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
}