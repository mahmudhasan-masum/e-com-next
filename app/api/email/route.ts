import sendEmail from "@/lib/email/sendEmail";



export async function POST(request:Request) {
    

 const formData = await request.json();

    const emailResponse = await sendEmail({
        to: formData.to,
        subject: formData.subject,
        html: formData.message
    })



    if (emailResponse.status) {
        return Response.json({
            status: true,
            message: "Email sent successfully"
        })
    }


    return Response.json({
        status: false,
        message: "Something error"
    })



}