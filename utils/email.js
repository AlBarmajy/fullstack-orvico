import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

export async function sendOTPEmail(to, subject, html) {
    try{
        const trasporter = nodemailer.createTransport({
            host:process.env.SMTP_HOST,
            port:process.env.SMTP_PORT,
            secure: false,
            auth:{
                user:process.env.SMTP_USER,
                pass:process.env.SMTP_PASS,
            },
            tls: {
                rejectUnauthorized: false // Allow self-signed certificates
            }
        });

        const mailOption = {
            from: "ORVICO team",
            to,
            subject,
            html,
        };
        const info = await trasporter.sendMail(mailOption);
        return info;
    }
    catch(e){
        console.log("🚀 ~ sendEmail ~ error:", e)
    }
}