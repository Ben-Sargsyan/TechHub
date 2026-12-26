import nodemailer from 'nodemailer';
import ejs from 'ejs';
import path from 'path';

import type { SendMailOptions } from 'nodemailer';

type EmailData = {
    to: string;
    subject: string;
    template: string;
    data: Record<string, unknown>;
    attachments?: SendMailOptions['attachments'] | null;
};

const {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASSWORD,
} = process.env;

const transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port: Number(EMAIL_PORT),
    secure: true,
    auth: {
        user: EMAIL_USER,
        pass: EMAIL_PASSWORD,
    },
});

export default async function sendEmail({
                                            to,
                                            subject,
                                            template,
                                            data,
                                            attachments = null,
                                        }: EmailData): Promise<void> {
    try {
        const filePath = path.resolve(
            'views/email',
            `${template}.ejs`
        );

        const html = await ejs.renderFile(filePath, { data });

        const payload: SendMailOptions = {
            from: '"TechHub" <your-email@gmail.com>',
            to,
            subject,
            html,
        };

        if (attachments?.length) {
            payload.attachments = attachments;
        }

        const info = await transporter.sendMail(payload);

        console.log('Message sent:', info.messageId);
        console.log(
            'Preview URL:',
            nodemailer.getTestMessageUrl(info)
        );
    } catch (error: unknown) {
        console.error('Error while sending mail:', error);
    }
}
