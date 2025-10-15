const nodemailer = require('nodemailer');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');

exports.sendVerificationEmail = async (token,email)=>{

    const emailTemplate = fs.readFileSync(path.join(__dirname,'template.hbs'),'utf-8')
    const template = Handlebars.compile(emailTemplate);
    const htmlToSend = template({token: encodeURIComponent(token)})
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
        subject: 'Email Verification',
        html: htmlToSend,
    }
    transporter.sendMail(mailConfiguration, (error,info)=>{
        if(error){
            throw new Error('Email not sent',error)
        }
        console.log('Email sent successfully', info.response);
    })
}