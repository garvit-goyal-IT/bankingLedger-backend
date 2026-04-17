const nodemailer= require('nodemailer')

const transporter=nodemailer.createTransport({
    service: 'gmail',
    auth:{
        type: 'oAuth2',
        user: process.env.EMAIL_USER,
        clientId: process.env.CLIENT_ID,
        clientSecret: process.env.CLIENT_SECRET,
        refreshToken: process.env.REFRESH_TOKEN
    }
})

transporter.verify((error,success)=>{
    if(error){
        console.error('Error connecting to email server:' ,error)
    }else{
        console.log("email server is ready to send messages")
    }
})

const sendEmail= async (to,subject,text,html)=>{
    try{
        const info= await transporter.sendMail({
            from: `"Backend Ledger" <${process.env.EMAIL_USER}`,
            to,
            subject,
            text,
            html
        })

        console.log('Message sent : %s', info.messageId)
        console.log('preview URL: %s', nodemailer.getTestMessageUrl(info));
    }catch(err){
        console.log('error in sending message' ,err)
    }
}

async function sendRegisterationEmail(userEmail, name){
    const subject= 'Welcome to backend ledger';
    const text= `Hello ${name}, \n\n Thank you for registering in Backend ledger.
    We are excited to have you on board!\n\n Best regards, \n The Backend Ledger Team!`
    const html= `<p>Hello ${name}, </p> <p>Thank you for registering at Backend ledger.
    We are excited to have you on board! </p> <p>Best regards, <br> The Backend Ledger Team</p>`

    await sendEmail(userEmail, subject, text, html)
}

async function sendTransactionEmail(userEmail, name , account ,toAccount){
    const subject= 'Welcome to backend ledger';
    const text= `Hello ${name}, \n\n Thank you for completing an transaction using Backend ledger.
    We are excited to have you on board!\n\n Best regards, \n The Backend Ledger Team!`
    const html= `<p>Hello ${name}, </p> <p>your transaction of at Backend ledger.
    We are excited to have you on board! </p> <p>Best regards, <br> The Backend Ledger Team</p>`

    await sendEmail(userEmail, subject, text, html)
}

async function sendTransactionFailureEmail(userEmail, name , account ,toAccount){
    const subject= 'Welcome to backend ledger';
    const text= `Hello ${name}, \n\n Thank you for registering in Backend ledger.
    We are excited to have you on board!\n\n Best regards, \n The Backend Ledger Team!`
    const html= `<p>Hello ${name}, </p> <p>Thank you for registering at Backend ledger.
    We are excited to have you on board! </p> <p>Best regards, <br> The Backend Ledger Team</p>`

    await sendEmail(userEmail, subject, text, html)
}


module.exports= {
    sendRegisterationEmail,
    sendTransactionEmail,
    sendTransactionFailureEmail
    
}