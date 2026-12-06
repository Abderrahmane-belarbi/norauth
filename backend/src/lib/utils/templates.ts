function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const messages = {
  verification: {
    title: "Verify your email",
    description: "Confirm this email address to finish setting up your account.",
    action: "Verify email address",
    note: "If you didn’t create this account, you can ignore this email.",
  },
  reset: {
    title: "Reset your password",
    description: "We received a request to reset your password. Use the link below to choose a new one.",
    action: "Choose a new password",
    note: "If you didn’t request this, you can ignore this email. Your password hasn’t changed.",
  },
};

function accountEmail(appName: string, url: URL, minutes: number, kind: keyof typeof messages) {
  const copy = messages[kind];
  const link = escapeHtml(url.href);
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${copy.title}</title></head>
<body style="margin:0;background:#f5f7f4;font-family:Arial,Helvetica,sans-serif;color:#202724">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f5f7f4">
    <tr><td align="center" style="padding:32px 16px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:520px;border:1px solid #dce5de;border-radius:16px">
        <tr><td bgcolor="#eaf0eb" style="padding:22px 28px;border-radius:16px 16px 0 0;color:#263a30;font-size:22px;letter-spacing:-1px;font-weight:bold">
          ${escapeHtml(appName)}<span style="color:#75917e">.</span>
        </td></tr>
        <tr><td style="padding:28px">
          <h1 style="margin:0 0 12px;font-size:30px;line-height:1.2;letter-spacing:-1px">${copy.title}</h1>
          <p style="margin:0 0 24px;color:#536158;font-size:15px;line-height:1.6">${copy.description}</p>
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td bgcolor="#25382e" style="border-radius:9px"><a href="${link}" style="display:inline-block;background:#25382e;border:14px solid #25382e;border-left-width:22px;border-right-width:22px;border-radius:9px;color:white;text-decoration:none;font-size:15px;font-weight:bold">${copy.action}</a></td>
          </tr></table>
          <p style="margin:16px 0 0;color:#536158;font-size:13px">This link expires in <strong>${minutes} ${minutes === 1 ? "minute" : "minutes"}</strong>.</p>
          <p style="margin:24px 0 0;color:#536158;font-size:13px;line-height:1.6">${copy.note}</p>
        </td></tr>
        <tr><td style="border-top:1px solid #e5eae6;padding:18px 28px 24px;font-size:12px;line-height:1.6;color:#536158">
          If the button doesn’t open, copy this link into your browser:<br>
          <a href="${link}" style="color:#425f4d;word-break:break-all;text-decoration:underline">${link}</a>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

export function verificationEmailTemplate(appName: string, verificationUrl: URL, expiresInMinutes: number) {
  return accountEmail(appName, verificationUrl, expiresInMinutes, "verification");
}

export function resetPasswordTemplate(appName: string, resetUrl: URL, expiresInMinutes: number) {
  return accountEmail(appName, resetUrl, expiresInMinutes, "reset");
}
