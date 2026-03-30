import { ServerClient } from "postmark";

export function sendEmail({
    to, subject, html, text
}:{
    to:string, subject:string, html:string, text:string
}){
    const postmarkToken = process.env.POSTMARK_API_TOKEN;
    const fromEmail = process.env.POSTMARK_FROM_EMAIL;

    if (!postmarkToken || !fromEmail) {
        console.warn("Postmark credentials are missing. Skipping email send in local development.");
        return Promise.resolve({
            skipped: true,
            to,
            subject,
        });
    }

    const postmarkClient = new ServerClient(postmarkToken);

    return postmarkClient.sendEmail({
        From: fromEmail,
        To: to,
        Subject: subject,
        HtmlBody: html,
        TextBody: text,
    });
}
