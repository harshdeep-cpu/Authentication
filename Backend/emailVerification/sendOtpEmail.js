const Handlebars = require('handlebars');
const nodemailer = require('nodemailer');
require('dotenv').config();
const fs = require('fs');
const path = require('path');

exports.sendOtpEmail = async (otp,email)=>{
    const emailTemplate = fs.readFileSync(path.join(__dirname,'sendingOtp.hbs'), 'utf-8')
    const template = Handlebars.compile(emailTemplate);
    const htmlToSend = template({otp:otp})
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    })
    const mailConfiguration = {
        from: process.env.MAIL_USER,
        to: email,
        subject: 'OTP for new password',
        html: htmlToSend
    }
    transporter.sendMail(mailConfiguration, (err,info)=>{
        if(error){
            throw new Error('Email not sent',error)
        }
        console.log('Email sent sucessfully',info.response);
    })
}