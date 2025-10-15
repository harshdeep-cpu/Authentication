 const User = require("../models/userModel");
 const bcrypt = require('bcrypt');
 const {sendVerificationEmail} = require('../emailVerification/emailVerify');
 const jwt = require('jsonwebtoken');
 const Session = require("../models/sessionModel");
 const {sendOtpEmail} = require("../emailVerification/sendOtpEmail")

exports.registerUser = async (req,res) =>{
    try{
        const {username, email, password} = req.body;
        if(!username || !email || !password){
            return res.status(400).json({
                sucess: false,
                message: "All fields are required"
            })
        }
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({
                sucess: false,
                message: "User already exists"
            })
        }
        const hashPassword = await bcrypt.hash(password,10);
        const newUser = await User.create({username, email, password: hashPassword});
        const token =jwt.sign({id: newUser._id}, process.env.VERIFICATION_TOKEN,{expiresIn: '10m'})
        sendVerificationEmail(token,email);
        newUser.token = token;
        await newUser.save();
        return res.status(201).json({
            sucess: true,
            message: "User registered successfully",
            data: newUser
        })
    }
    catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
}

exports.verification = async(req,res) => {
    try{

        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer')){
            return res.status(401).json({
                sucess: false,
                message: 'Authorization token missing or invalid'
            })
        }
        const token = authHeader.split(' ')[1];
    
        let decoded;
        try{
            decoded = jwt.verify(token,process.env.VERIFICATION_TOKEN);
        }catch(error){
            if(error.name==='TokenExpiredError'){
                return res.status(401).json({
                    sucess: false,
                    message: 'Token has expired'
                })
            }
            return res.status(401).json({
                sucess: false,
                message: 'Token verification failed'
            })
        }
        const user = await User.findById(decoded.id);
        if(!user){
            return res.status(404).json({
                sucess: false,
                message: 'User not found'
            })
        }
        user.token = null;
        user.isVerified = true;
        await user.save();
        return res.status(200).json({
            sucess: true,
            message: 'Email verified successfully'
        })
    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }

}

exports.loginUser = async (req,res)=>{
    try{
        const {email,password}= req.body;
        if(!email || !password){
            return res.status(400).json({
                sucess: false,
                message: 'All fields are required'
            })
        }
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                sucess: false,
                message: 'Invalid email',
            })
        }
        const isPasswordMatch = await bcrypt.compare(password,user.password);
        if(!isPasswordMatch){
            return res.status(400).json({
                sucess: false,
                message: 'Invalid password'
            })
        }
        if(!user.isVerified){
            return res.status(400).json({
                sucess: false,
                message: 'Email not verified'
            })
        }
        //check for existing session
        const existingSession = await Session.findOne({userId: user._id});
        if(existingSession){
            await Session.deleteOne(existingSession);
        }

        const session = await Session.create({userId: user._id});
        
        //Genrating Token
        const accessToken = jwt.sign({id: user._id},process.env.VERIFICATION_TOKEN, {expiresIn: '10d'})
        const refreshToken = jwt.sign({id: user._id}, process.env.VERIFICATION_TOKEN, {expiresIn: '30d'})

        user.isLoggedIn = true;
        await user.save();

        return res.status(200).json({
            sucess: true,
            message: `welcome back ${user.username}`,
            accessToken,
            refreshToken,
            user
        })
    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
}

exports.logoutUser = async (req,res) => {
    try{
        const userId= req.userId;
        await Session.deleteMany({userId});
        await User.findByIdAndUpdate(userId, {isLoggedIn: false})
        return res.status(200).json({
            sucess: true,
            message: 'Logged out successfully'
        })

    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
}

exports.forgetPassword = async (req,res) => {
    try{
        const {email} = req.body;
        if(!email){
            return res.status(400).json({
                sucess: false,
                message: 'Email is required'
            })
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({
                sucess: false,
                message: 'User not found'
            })
        }
        const otp = Math.floor(100000 + Math.random()* 900000).toString();
        const expiry = new Date(Date.now()+ 10*60*1000)
        user.otp = otp;
        user.otpExpiry = expiry;
        await user.save();
        await sendOtpEmail(otp,email);
        return res.status(200).json({
            sucess: true,
            message: 'OTP sent to your email'
        })

    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
}

exports.verifyOtp = async (req,res) => {
    try{
        const {otp} = req.body;
        const email = req.params.email
        if(!otp){
            return res.status(400).json({
                sucess: false,
                message: "Otp is required"
            })
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({
                sucess: false,
                message: "User not found"
            })
        }
        if(!user.otp || user.otpExpiry){
            return res.status(400).json({
                sucess: false,
                message: "OTP not genrated or already verified"
            })
        }
        const otpSendToUser = user.otp;
        const expiry = user.otpExpiry;
        if(Date.now()<expiry.getTime()){
            if(otpSendToUser===otp){
                user.otp=null;
                user.otpExpiry=null;
                await user.save();
                return res.status(200).json({
                    sucess: true,
                    message: "Otp Verified"
                })
            }else{
                return res.status(401).json({
                    sucess: false,
                    message: "Invalid OTP"
                })
            }
        }else{
            return res.status(401).json({
                sucess: false,
                message: "Otp has expired"
            })
        }
    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
    
}

exports.changePassword = async(req,res)=>{
    try{
        const {newPassword,renterPassword} = req.body;
        const email = req.params.email;
        if(!newPassword || !renterPassword){
            return res.status(400).json({
                sucess: false,
                message: "Enter new Password and Re-enter password"
            })
        }
        if(newPassword!==renterPassword){
            return res.status(400).json({
                sucess: false,
                message: "Re-enter password does not match"
            })
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(404).json({
                sucess: false,
                message: "User not found"
            })
        }
        const password = user.password;
        const comparison =await bcrypt.compare(password,newPassword);
        if(comparison){
            return res.status(400).json({
                sucess: false,
                message: "New password can not be same as old password"
            })
        }
        const hashPassword = (await (bcrypt.hash(newPassword,10)));
        user.password=hashPassword
        await user.save();
        return res.status(200).json({
            sucess: true,
            message: "New password is saved"
        })
    }catch(error){
        return res.status(500).json({
            sucess: false,
            message: error.message
        })
    }
    

}