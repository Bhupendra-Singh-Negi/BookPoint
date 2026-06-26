import { createTransport } from "nodemailer";

const sendOtp = async (email, otp) => {
  const transporter = createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  await transporter.verify();
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "BookPoint - Email Verification OTP",
    html: `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <title>BookPoint OTP</title>
        </head>
        <body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">

            <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
            <tr>
                <td align="center">

                <table width="600" cellpadding="0" cellspacing="0"
                    style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 5px 15px rgba(0,0,0,.1);">

                    <!-- Header -->
                    <tr>
                    <td
                        style="background:#2563eb;padding:25px;text-align:center;color:white;">
                        <h1 style="margin:0;font-size:30px;">
                        📚 BookPoint
                        </h1>
                    </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                    <td style="padding:40px;">

                        <h2 style="margin-top:0;color:#333;">
                        Verify Your Email
                        </h2>

                        <p style="font-size:16px;color:#555;line-height:1.6;">
                        Hello,
                        </p>

                        <p style="font-size:16px;color:#555;line-height:1.6;">
                        Thank you for registering with <b>BookPoint</b>.
                        Please use the OTP below to verify your email address.
                        </p>

                        <div
                        style="margin:35px auto;
                        width:220px;
                        background:#f3f4f6;
                        border:2px dashed #2563eb;
                        border-radius:8px;
                        text-align:center;
                        padding:18px;">

                        <h1
                            style="
                            margin:0;
                            letter-spacing:8px;
                            color:#2563eb;
                            font-size:38px;">
                            ${otp}
                        </h1>

                        </div>

                        <p style="font-size:15px;color:#555;">
                        This OTP is valid for
                        <b>10 minutes</b>.
                        </p>

                        <p style="font-size:15px;color:#555;">
                        Do not share this OTP with anyone.
                        BookPoint will never ask for your OTP.
                        </p>

                    </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                    <td
                        style="background:#f8f8f8;
                        text-align:center;
                        padding:20px;
                        font-size:13px;
                        color:#888;">

                        © ${new Date().getFullYear()} BookPoint<br/>
                        Your Digital Library Management System

                    </td>
                    </tr>

                </table>

                </td>
            </tr>
            </table>

        </body>
        </html>
        `,
  });
};
export default sendOtp;
