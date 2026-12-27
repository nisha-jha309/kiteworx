import nodemailer from 'nodemailer';

export const sendEnquiryAlert = async (enquiry) => {
    const smtpUser = process.env.SMTP_USER?.trim();
    const smtpPass = process.env.SMTP_PASS?.replace(/\s+/g, '');
    const salesEmail = process.env.SALES_EMAIL?.trim() || smtpUser;

    if (!smtpUser || !smtpPass) {
        console.warn('Email alert skipped: SMTP_USER or SMTP_PASS is missing.');
        return;
    }

    const port = Number(process.env.SMTP_PORT) || 587;
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
        port,
        secure: port === 465,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    });

    await transporter.sendMail({
        from: `"Kiteworx Website" <${smtpUser}>`,
        to: salesEmail,
        replyTo: enquiry.email,
        subject: `New Workspace Tour Request — ${enquiry.fullName} (${enquiry.workstationsRequired} Seats)`,
        html: `
      <h2>New Kiteworx Tour Enquiry</h2>
      <p><strong>Name:</strong> ${enquiry.fullName}</p>
      <p><strong>Company:</strong> ${enquiry.companyName || 'N/A'}</p>
      <p><strong>Mobile:</strong> ${enquiry.mobileNumber}</p>
      <p><strong>Email:</strong> ${enquiry.email}</p>
      <p><strong>Workstations:</strong> ${enquiry.workstationsRequired}</p>
      <p><strong>Move-in Date:</strong> ${enquiry.preferredMoveInDate ? new Date(enquiry.preferredMoveInDate).toDateString() : 'Not specified'}</p>
      <p><strong>Notes:</strong> ${enquiry.additionalRequirements || 'None'}</p>
    `,
    });
};
