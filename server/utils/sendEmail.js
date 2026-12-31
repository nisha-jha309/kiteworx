import nodemailer from 'nodemailer';
import { escapeHtml } from './escapeHtml.js';
import { env } from '../config/env.js';

export const sendEnquiryAlert = async (enquiry) => {
    const smtpUser = env.smtpUser;
    const smtpPass = env.smtpPass;
    const salesEmail = env.salesEmail || smtpUser;

    if (!smtpUser || !smtpPass) {
        console.warn('Email alert skipped: SMTP_USER or SMTP_PASS is missing.');
        return;
    }

    const transporter = nodemailer.createTransport({
        host: env.smtpHost,
        port: env.smtpPort,
        secure: env.smtpPort === 465,
        auth: {
            user: smtpUser,
            pass: smtpPass,
        },
    });

    const moveInText = enquiry.preferredMoveInDate
        ? new Date(enquiry.preferredMoveInDate).toDateString()
        : 'Not specified';

    await transporter.sendMail({
        from: `"Kiteworx Website" <${smtpUser}>`,
        to: salesEmail,
        replyTo: enquiry.email,
        subject: `New Workspace Tour Request — ${String(enquiry.fullName).replace(/[\r\n]/g, ' ')} (${String(enquiry.workstationsRequired).replace(/[\r\n]/g, ' ')} Seats)`,
        html: `
      <h2>New Kiteworx Tour Enquiry</h2>
      <p><strong>Name:</strong> ${escapeHtml(enquiry.fullName)}</p>
      <p><strong>Company:</strong> ${escapeHtml(enquiry.companyName || 'N/A')}</p>
      <p><strong>Mobile:</strong> ${escapeHtml(enquiry.mobileNumber)}</p>
      <p><strong>Email:</strong> ${escapeHtml(enquiry.email)}</p>
      <p><strong>Workstations:</strong> ${escapeHtml(enquiry.workstationsRequired)}</p>
      <p><strong>Move-in Date:</strong> ${escapeHtml(moveInText)}</p>
      <p><strong>Notes:</strong> ${escapeHtml(enquiry.additionalRequirements || 'None')}</p>
    `,
    });
};
