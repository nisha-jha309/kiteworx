import nodemailer from 'nodemailer';

export const sendEnquiryAlert = async (enquiry) => {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return;

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });

    await transporter.sendMail({
        from: `"Kiteworx Website" <${process.env.SMTP_USER}>`,
        to: process.env.SALES_EMAIL,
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