require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: process.env.EMAIL_USER,
    clientId: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    refreshToken: process.env.REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});



// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Banking-ledger" <${process.env.EMAIL_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};


async function sendRegistrationEmail(userEmail,name){
    const subject="Welcome to Banking-ledger";
    const text=`Hi ${name},\n\nWelcome to Banking-ledger! We're excited to have you on board. If you have any questions or need assistance, feel free to reach out to our support team.\n\nBest regards,\nThe Banking-ledger Team`;
    const html=`<p>Hi ${name},</p><p>Welcome to Banking-ledger! We're excited to have you on board. If you have any questions or need assistance, feel free to reach out to our support team.</p><p>Best regards,<br>The Banking-ledger Team</p>`;
    await sendEmail(userEmail,subject,text,html);
}

async function sendTransactionSuccessEmail(userEmail,name,amount,toAccount){
  const subject="Transaction Successfull!! from Banking-ledger";
  const text=`Hi ${name},\n\nYou have a new transaction of $${amount} to account ${toAccount}. If you did not authorize this transaction, please contact our support team immediately.\n\nBest regards,\nThe Banking-ledger Team`;
  const html=`<p>Hi ${name},</p><p>You have a new transaction of $${amount} to account ${toAccount}. If you did not authorize this transaction, please contact our support team immediately.</p><p>Best regards,<br>The Banking-ledger Team</p>`;
  await sendEmail(userEmail,subject,text,html);

}
async function sendTransactionFailureEmail(userEmail,name,amount,toAccount){
  const subject="Transaction Failure!! Notification from Banking-ledger";
  const text=`Hi ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team.\n\nBest regards,\nThe Banking-ledger Team`;
  const html=`<p>Hi ${name},</p><p>We regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please check your account balance and try again. If you continue to experience issues, please contact our support team.</p><p>Best regards,<br>The Banking-ledger Team</p>`;
  await sendEmail(userEmail,subject,text,html);
}
module.exports = { sendRegistrationEmail,sendTransactionSuccessEmail,sendTransactionFailureEmail };