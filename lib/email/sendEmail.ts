"use server";

import nodemailer from "nodemailer";

// Create a transporter using SMTP
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});


type Props = {
    from?: string, to: string, subject: string, html: string
}


export default async function sendEmail({ from = process.env.SMTP_FROM as string, to, subject, html }: Props) {


    try {

        const info = await transporter.sendMail({
            from: `"From My Website" <${from}>`,
            to: to,
            subject: subject,
            html: html,
            // html: "<b>Hello world?</b>", // HTML body
        });



        return {
            status: true,
            info
        }

    } catch (err) {
        console.error("Verification failed:", err);

        return {
            status: false,
            error: err
        }
    }



}