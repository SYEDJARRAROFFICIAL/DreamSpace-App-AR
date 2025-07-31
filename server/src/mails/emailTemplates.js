export const contactUS = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>New Contact Form Submission - DreamSpace</title>
    <meta name="color-scheme" content="light only">
    <!--[if mso]>
    <noscript>
        <xml>
            <o:OfficeDocumentSettings>
                <o:AllowPNG/>
                <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
        </xml>
    </noscript>
    <![endif]-->
    <style>
        /* Reset and Base Styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #1A1A1A;
            background-color: #F5F7FA;
            padding: 20px;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }
        
        table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
        
        img {
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }
        
        /* Main Container */
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1);
            overflow: hidden;
            border: 1px solid #E5E7EB;
        }
        
        /* Header Styles - DreamSpace Branding */
        .header {
            background: linear-gradient(135deg, #50C878 0%, #45B369 25%, #3DA261 75%, #359558 100%);
            color: #FFFFFF;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
            opacity: 0.3;
        }
        
        .header-content {
            position: relative;
            z-index: 1;
        }
        
        .logo {
            display: inline-block;
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin-bottom: 16px;
            line-height: 48px;
            font-size: 24px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.95;
            font-weight: 400;
        }
        
        /* Content Area */
        .content {
            padding: 40px 30px;
            background-color: #FFFFFF;
        }
        
        /* Alert Badge */
        .alert-badge {
            display: inline-flex;
            align-items: center;
            background: linear-gradient(135deg, #FEF3C7, #FDE68A);
            color: #92400E;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 24px;
            border: 1px solid #F59E0B;
        }
        
        .alert-badge::before {
            content: "🔔";
            margin-right: 8px;
        }
        
        /* Message Info Card */
        .message-info {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            border: 1px solid #E2E8F0;
            border-left: 4px solid #50C878;
            border-radius: 12px;
            padding: 28px;
            margin-bottom: 32px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }
        
        .info-grid {
            display: grid;
            gap: 16px;
        }
        
        .info-row {
            display: flex;
            align-items: flex-start;
            padding-bottom: 12px;
            border-bottom: 1px solid #E2E8F0;
        }
        
        .info-row:last-child {
            border-bottom: none;
            padding-bottom: 0;
        }
        
        .info-label {
            font-weight: 700;
            color: #50C878;
            min-width: 80px;
            margin-right: 16px;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            line-height: 1.4;
        }
        
        .info-value {
            color: #1A1A1A;
            font-size: 16px;
            font-weight: 500;
            word-break: break-word;
            flex: 1;
        }
        
        /* Message Section */
        .message-section {
            margin-top: 32px;
        }
        
        .message-title {
            color: #1A1A1A;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            letter-spacing: -0.3px;
        }
        
        .message-title::before {
            content: "💬";
            margin-right: 12px;
            font-size: 22px;
        }
        
        .message-content {
            background-color: #FFFFFF;
            border: 2px solid #E5E7EB;
            border-radius: 12px;
            padding: 24px;
            font-size: 16px;
            line-height: 1.7;
            color: #374151;
            white-space: pre-wrap;
            box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
            min-height: 80px;
        }
        
        /* Timestamp */
        .timestamp {
            background: linear-gradient(135deg, #DCFCE7, #BBF7D0);
            color: #166534;
            padding: 12px 20px;
            border-radius: 24px;
            font-size: 13px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            margin-top: 20px;
            border: 1px solid #86EFAC;
        }
        
        .timestamp::before {
            content: "📅";
            margin-right: 8px;
        }
        
        /* Decorative Elements */
        .divider {
            height: 3px;
            background: linear-gradient(90deg, #50C878 0%, #86EFAC 50%, #50C878 100%);
            margin: 32px 0;
            border-radius: 2px;
            box-shadow: 0 1px 3px rgba(80, 200, 120, 0.3);
        }
        
        /* Footer */
        .footer {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            padding: 32px 30px;
            text-align: center;
            border-top: 1px solid #E5E7EB;
        }
        
        .footer-content {
            max-width: 400px;
            margin: 0 auto;
        }
        
        .footer p {
            color: #6B7280;
            font-size: 14px;
            margin-bottom: 12px;
            line-height: 1.5;
        }
        
        .brand {
            color: #50C878;
            font-weight: 700;
            text-decoration: none;
            border-bottom: 2px solid transparent;
            transition: border-color 0.2s ease;
        }
        
        .brand:hover {
            border-bottom-color: #50C878;
        }
        
        .footer-logo {
            margin: 16px 0;
        }
        
        .footer-logo::before {
            content: "🏠";
            font-size: 24px;
        }
        
        .copyright {
            margin-top: 20px;
            font-size: 12px;
            color: #9CA3AF;
            border-top: 1px solid #E5E7EB;
            padding-top: 16px;
        }
        
        /* CTA Button (if needed) */
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #50C878, #3DA261);
            color: #FFFFFF;
            padding: 14px 28px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
            box-shadow: 0 4px 12px rgba(80, 200, 120, 0.3);
            transition: transform 0.2s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(80, 200, 120, 0.4);
        }
        
        /* Responsive Design */
        @media only screen and (max-width: 600px) {
            body {
                padding: 10px;
            }
            
            .email-container {
                border-radius: 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .header h1 {
                font-size: 28px;
            }
            
            .content {
                padding: 32px 24px;
            }
            
            .message-info {
                padding: 24px 20px;
            }
            
            .info-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            
            .info-label {
                margin-bottom: 4px;
                margin-right: 0;
                font-size: 12px;
            }
            
            .info-value {
                font-size: 15px;
            }
            
            .message-content {
                padding: 20px;
                font-size: 15px;
            }
            
            .footer {
                padding: 28px 24px;
            }
        }
        
        /* Dark Mode Support */
        @media (prefers-color-scheme: dark) {
            .message-content {
                background-color: #F9FAFB;
            }
        }
        
        /* Print Styles */
        @media print {
            .email-container {
                box-shadow: none;
                border: 1px solid #E5E7EB;
            }
            
            .header {
                background: #50C878 !important;
                color: #FFFFFF !important;
            }
        }
        
        /* Outlook Specific */
        .outlook-spacer {
            font-size: 0;
            line-height: 0;
            mso-line-height-rule: exactly;
        }
    </style>
</head>
<body bgcolor="#FFFFFF" style="background-color: #FFFFFF; color: #1A1A1A;">
    <div class="email-container" style="background-color: #FFFFFF; color: #1A1A1A; max-width: 600px; margin: 0 auto; border-radius: 16px; box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1); overflow: hidden; border: 1px solid #E5E7EB;">
        <div class="header" style="background: #50C878; color: #FFFFFF; padding: 40px 30px; text-align: center; position: relative;">
            <div class="header-content" style="position: relative; z-index: 1;">
                <div class="logo" style="display: inline-block; width: 48px; height: 48px; background: rgba(255,255,255,0.2); border-radius: 12px; margin-bottom: 16px; line-height: 48px; font-size: 24px; text-align: center; color: #FFFFFF;">🏠</div>
                <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px; color: #FFFFFF;">New Contact Message</h1>
                <p style="font-size: 16px; opacity: 0.95; font-weight: 400; color: #FFFFFF;">A customer has reached out through your DreamSpace contact form</p>
            </div>
        </div>
        
        <div class="content" style="padding: 40px 30px; background-color: #FFFFFF; color: #1A1A1A;">
            <div class="alert-badge" style="display: inline-flex; align-items: center; background: #FEF3C7; color: #92400E; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 24px; border: 1px solid #F59E0B;">New Customer Inquiry</div>
            
            <div class="message-info" style="background: #F8FAFC; border: 1px solid #E2E8F0; border-left: 4px solid #50C878; border-radius: 12px; padding: 28px; margin-bottom: 32px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); color: #1A1A1A;">
                <div class="info-grid" style="display: grid; gap: 16px;">
                    <div class="info-row" style="display: flex; align-items: flex-start; padding-bottom: 12px; border-bottom: 1px solid #E2E8F0;">
                        <span class="info-label" style="font-weight: 700; color: #50C878; min-width: 80px; margin-right: 16px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.8px; line-height: 1.4;">Customer:</span>
                        <span class="info-value" style="color: #1A1A1A; font-size: 16px; font-weight: 500; word-break: break-word; flex: 1;">{{name}}</span>
                    </div>
                    <div class="info-row" style="display: flex; align-items: flex-start; padding-bottom: 12px; border-bottom: 1px solid #E2E8F0;">
                        <span class="info-label" style="font-weight: 700; color: #50C878; min-width: 80px; margin-right: 16px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.8px; line-height: 1.4;">Email:</span>
                        <span class="info-value" style="color: #1A1A1A; font-size: 16px; font-weight: 500; word-break: break-word; flex: 1;">{{email}}</span>
                    </div>
                    <div class="info-row" style="display: flex; align-items: flex-start; padding-bottom: 0; border-bottom: none;">
                        <span class="info-label" style="font-weight: 700; color: #50C878; min-width: 80px; margin-right: 16px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.8px; line-height: 1.4;">Subject:</span>
                        <span class="info-value" style="color: #1A1A1A; font-size: 16px; font-weight: 500; word-break: break-word; flex: 1;">{{subject}}</span>
                    </div>
                </div>
            </div>
            
            <div class="divider" style="height: 3px; background: #50C878; margin: 32px 0; border-radius: 2px; box-shadow: 0 1px 3px rgba(80,200,120,0.3);"></div>
            
            <div class="message-section" style="margin-top: 32px;">
                <div class="message-title" style="color: #1A1A1A; font-size: 20px; font-weight: 700; margin-bottom: 16px; display: flex; align-items: center; letter-spacing: -0.3px;">Customer Message</div>
                <div class="message-content" style="background-color: #FFFFFF; border: 2px solid #E5E7EB; border-radius: 12px; padding: 24px; font-size: 16px; line-height: 1.7; color: #374151; white-space: pre-wrap; box-shadow: inset 0 1px 3px rgba(0,0,0,0.1); min-height: 80px;">{{message}}</div>
            </div>
            
            <div class="timestamp" style="background: #DCFCE7; color: #166534; padding: 12px 20px; border-radius: 24px; font-size: 13px; font-weight: 600; display: inline-flex; align-items: center; margin-top: 20px; border: 1px solid #86EFAC;">Received {{timestamp}}</div>
        </div>
        
        <div class="footer" style="background: #F8FAFC; padding: 32px 30px; text-align: center; border-top: 1px solid #E5E7EB; color: #6B7280;">
            <div class="footer-content" style="max-width: 400px; margin: 0 auto;">
                <div class="footer-logo" style="margin: 16px 0; color: #50C878; font-size: 24px;">🏠</div>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">This message was sent through the contact form on <a href="https://dreamspace.com" class="brand" style="color: #50C878; font-weight: 700; text-decoration: none; border-bottom: 2px solid transparent;">DreamSpace</a></p>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">You can reply directly to this email to respond to your customer.</p>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;"><strong>Response Time Goal:</strong> Within 24 hours</p>
                
                <div class="copyright" style="margin-top: 20px; font-size: 12px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 16px;">© 2025 DreamSpace - Furniture & Home Decor. All rights reserved.<br>Making dream homes a reality, one piece at a time.</div>
            </div>
        </div>
    </div>
    
    <!-- Outlook Spacer -->
    <div class="outlook-spacer">&nbsp;</div>
</body>
</html>
`;

export const OTP_EMAIL = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Your DreamSpace Verification Code</title>
    <meta name="color-scheme" content="light only">
    <!--[if mso]>
    <noscript>
        <xml>
            <o:OfficeDocumentSettings>
                <o:AllowPNG/>
                <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
        </xml>
    </noscript>
    <![endif]-->
    <style>
        /* Reset and Base Styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #1A1A1A;
            background-color: #F5F7FA;
            padding: 20px;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }
        
        table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
        
        img {
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }
        
        /* Main Container */
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1);
            overflow: hidden;
            border: 1px solid #E5E7EB;
        }
        
        /* Header Styles - DreamSpace Branding */
        .header {
            background: linear-gradient(135deg, #50C878 0%, #45B369 25%, #3DA261 75%, #359558 100%);
            color: #FFFFFF;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
            opacity: 0.3;
        }
        
        .header-content {
            position: relative;
            z-index: 1;
        }
        
        .logo {
            display: inline-block;
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin-bottom: 16px;
            line-height: 48px;
            font-size: 24px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.95;
            font-weight: 400;
        }
        
        /* Content Area */
        .content {
            padding: 40px 30px;
            background-color: #FFFFFF;
            text-align: center;
        }
        
        /* Security Badge */
        .security-badge {
            display: inline-flex;
            align-items: center;
            background: linear-gradient(135deg, #DBEAFE, #BFDBFE);
            color: #1E40AF;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 24px;
            border: 1px solid #3B82F6;
        }
        
        .security-badge::before {
            content: "🔐";
            margin-right: 8px;
        }
        
        /* Welcome Message */
        .welcome-message {
            margin-bottom: 32px;
        }
        
        .welcome-message h2 {
            font-size: 24px;
            font-weight: 700;
            color: #1A1A1A;
            margin-bottom: 12px;
            letter-spacing: -0.3px;
        }
        
        .welcome-message p {
            font-size: 16px;
            color: #6B7280;
            line-height: 1.6;
            max-width: 400px;
            margin: 0 auto;
        }
        
        /* OTP Code Container */
        .otp-container {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            border: 2px solid #E5E7EB;
            border-radius: 16px;
            padding: 32px;
            margin: 32px 0;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
        }
        
        .otp-label {
            font-size: 14px;
            font-weight: 600;
            color: #50C878;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 16px;
        }
        
        .otp-code {
            font-size: 48px;
            font-weight: 800;
            color: #1A1A1A;
            letter-spacing: 8px;
            font-family: 'Courier New', monospace;
            background: #FFFFFF;
            padding: 20px 32px;
            border-radius: 12px;
            border: 2px solid #50C878;
            display: inline-block;
            box-shadow: 0 2px 8px rgba(80, 200, 120, 0.2);
            margin-bottom: 16px;
        }
        
        .otp-validity {
            font-size: 14px;
            color: #DC2626;
            font-weight: 600;
            margin-top: 12px;
        }
        
        .otp-validity::before {
            content: "⏰";
            margin-right: 6px;
        }
        
        /* Instructions */
        .instructions {
            background: linear-gradient(135deg, #FEF3C7, #FDE68A);
            border: 1px solid #F59E0B;
            border-radius: 12px;
            padding: 24px;
            margin: 32px 0;
            text-align: left;
        }
        
        .instructions h3 {
            font-size: 18px;
            font-weight: 700;
            color: #92400E;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
        }
        
        .instructions h3::before {
            content: "📋";
            margin-right: 8px;
            font-size: 20px;
        }
        
        .instructions ul {
            margin: 0;
            padding-left: 20px;
            color: #92400E;
        }
        
        .instructions li {
            margin-bottom: 8px;
            line-height: 1.5;
        }
        
        /* Security Notice */
        .security-notice {
            background: linear-gradient(135deg, #FEE2E2, #FECACA);
            border: 1px solid #EF4444;
            border-radius: 12px;
            padding: 20px;
            margin: 32px 0;
            text-align: left;
        }
        
        .security-notice h3 {
            font-size: 16px;
            font-weight: 700;
            color: #DC2626;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
        }
        
        .security-notice h3::before {
            content: "🛡️";
            margin-right: 8px;
        }
        
        .security-notice p {
            font-size: 14px;
            color: #DC2626;
            line-height: 1.5;
            margin: 0;
        }
        
        /* Support Button */
        .support-button {
            display: inline-block;
            background: linear-gradient(135deg, #6B7280, #4B5563);
            color: #FFFFFF;
            padding: 12px 24px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            margin: 20px 0;
            box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
            transition: transform 0.2s ease;
        }
        
        .support-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(107, 114, 128, 0.4);
        }
        
        /* Footer */
        .footer {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            padding: 32px 30px;
            text-align: center;
            border-top: 1px solid #E5E7EB;
        }
        
        .footer-content {
            max-width: 400px;
            margin: 0 auto;
        }
        
        .footer p {
            color: #6B7280;
            font-size: 14px;
            margin-bottom: 12px;
            line-height: 1.5;
        }
        
        .brand {
            color: #50C878;
            font-weight: 700;
            text-decoration: none;
            border-bottom: 2px solid transparent;
            transition: border-color 0.2s ease;
        }
        
        .brand:hover {
            border-bottom-color: #50C878;
        }
        
        .footer-logo {
            margin: 16px 0;
        }
        
        .footer-logo::before {
            content: "🏠";
            font-size: 24px;
        }
        
        .copyright {
            margin-top: 20px;
            font-size: 12px;
            color: #9CA3AF;
            border-top: 1px solid #E5E7EB;
            padding-top: 16px;
        }
        
        /* Timestamp */
        .timestamp {
            background: linear-gradient(135deg, #DCFCE7, #BBF7D0);
            color: #166534;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            display: inline-block;
            margin-top: 16px;
            border: 1px solid #86EFAC;
        }
        
        .timestamp::before {
            content: "📅";
            margin-right: 6px;
        }
        
        /* Responsive Design */
        @media only screen and (max-width: 600px) {
            body {
                padding: 10px;
            }
            
            .email-container {
                border-radius: 12px;
            }
            
            .header {
                padding: 32px 20px;
            }
            
            .header h1 {
                font-size: 28px;
            }
            
            .content {
                padding: 32px 20px;
            }
            
            .otp-container {
                padding: 24px 16px;
                margin: 24px 0;
            }
            
            .otp-code {
                font-size: 36px;
                letter-spacing: 4px;
                padding: 16px 24px;
            }
            
            .instructions, .security-notice {
                padding: 20px 16px;
                margin: 24px 0;
            }
            
            .footer {
                padding: 28px 20px;
            }
        }
        
        /* Dark Mode Support */
        @media (prefers-color-scheme: dark) {
            .otp-code {
                background-color: #F9FAFB;
            }
        }
        
        /* Print Styles */
        @media print {
            .email-container {
                box-shadow: none;
                border: 1px solid #E5E7EB;
            }
            
            .header {
                background: #50C878 !important;
                color: #FFFFFF !important;
            }
            
            .support-button {
                display: none;
            }
        }
        
        /* Outlook Specific */
        .outlook-spacer {
            font-size: 0;
            line-height: 0;
            mso-line-height-rule: exactly;
        }
    </style>
</head>
<body bgcolor="#FFFFFF" style="background-color: #FFFFFF; color: #1A1A1A;">
    <div class="email-container" style="background-color: #FFFFFF; color: #1A1A1A; max-width: 600px; margin: 0 auto; border-radius: 16px; box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1); overflow: hidden; border: 1px solid #E5E7EB;">
        <div class="header" style="background: #50C878; color: #FFFFFF; padding: 40px 30px; text-align: center; position: relative;">
            <div class="header-content" style="position: relative; z-index: 1;">
                <div class="logo" style="display: inline-block; width: 48px; height: 48px; background: rgba(255,255,255,0.2); border-radius: 12px; margin-bottom: 16px; line-height: 48px; font-size: 24px; text-align: center; color: #FFFFFF;">🏠</div>
                <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px; color: #FFFFFF;">Secure Access Code</h1>
                <p style="font-size: 16px; opacity: 0.95; font-weight: 400; color: #FFFFFF;">Your verification code for DreamSpace account access</p>
            </div>
        </div>
        
        <div class="content" style="padding: 40px 30px; background-color: #FFFFFF; color: #1A1A1A; text-align: center;">
            <div class="security-badge" style="display: inline-flex; align-items: center; background: #DBEAFE; color: #1E40AF; padding: 8px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-bottom: 24px; border: 1px solid #3B82F6;">Account Security Verification</div>
            
            <div class="welcome-message" style="margin-bottom: 32px;">
                <h2 style="font-size: 24px; font-weight: 700; color: #1A1A1A; margin-bottom: 12px; letter-spacing: -0.3px;">Hello {{username}}!</h2>
                <p style="font-size: 16px; color: #6B7280; line-height: 1.6; max-width: 400px; margin: 0 auto;">We received a request to verify your account. Use the code below to complete your authentication.</p>
            </div>
            
            <div class="otp-container" style="background: #F8FAFC; border: 2px solid #E5E7EB; border-radius: 16px; padding: 32px; margin: 32px 0; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);">
                <div class="otp-label" style="font-size: 14px; font-weight: 600; color: #50C878; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">Your Verification Code</div>
                <div class="otp-code" style="font-size: 48px; font-weight: 800; color: #1A1A1A; letter-spacing: 8px; font-family: 'Courier New', monospace; background: #FFFFFF; padding: 20px 32px; border-radius: 12px; border: 2px solid #50C878; display: inline-block; box-shadow: 0 2px 8px rgba(80,200,120,0.2); margin-bottom: 16px;">{{otpCode}}</div>
                <div class="otp-validity" style="font-size: 14px; color: #DC2626; font-weight: 600; margin-top: 12px;">Expires in {{expiryMinutes}} minutes</div>
            </div>
            
            <div class="instructions" style="background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 12px; padding: 24px; margin: 32px 0; text-align: left;">
                <h3 style="font-size: 18px; font-weight: 700; color: #92400E; margin-bottom: 12px; display: flex; align-items: center;">How to use this code:</h3>
                <ul style="margin: 0; padding-left: 20px; color: #92400E;">
                    <li style="margin-bottom: 8px; line-height: 1.5;">Return to the DreamSpace app or website</li>
                    <li style="margin-bottom: 8px; line-height: 1.5;">Enter this 6-digit code in the verification field</li>
                    <li style="margin-bottom: 8px; line-height: 1.5;">Complete your login or registration process</li>
                    <li style="margin-bottom: 8px; line-height: 1.5;">Do not share this code with anyone</li>
                </ul>
            </div>
            
            <div class="security-notice" style="background: #FEE2E2; border: 1px solid #EF4444; border-radius: 12px; padding: 20px; margin: 32px 0; text-align: left;">
                <h3 style="font-size: 16px; font-weight: 700; color: #DC2626; margin-bottom: 8px; display: flex; align-items: center;">Security Notice</h3>
                <p style="font-size: 14px; color: #DC2626; line-height: 1.5; margin: 0;">If you did not request this verification code, please ignore this email and ensure your account is secure. This code will expire automatically for your protection.</p>
            </div>
            
            <div class="timestamp" style="background: #DCFCE7; color: #166534; padding: 8px 16px; border-radius: 20px; font-size: 12px; font-weight: 600; display: inline-block; margin-top: 16px; border: 1px solid #86EFAC;">Generated {{timestamp}}</div>
            
            <p style="margin-top: 24px; color: #6B7280;">Need help? Contact our support team</p>
            <a href="mailto:support@dreamspace.com" class="support-button" style="display: inline-block; background: #6B7280; color: #FFFFFF; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px; margin: 20px 0; box-shadow: 0 4px 12px rgba(107,114,128,0.3);">Contact Support</a>
        </div>
        
        <div class="footer" style="background: #F8FAFC; padding: 32px 30px; text-align: center; border-top: 1px solid #E5E7EB; color: #6B7280;">
            <div class="footer-content" style="max-width: 400px; margin: 0 auto;">
                <div class="footer-logo" style="margin: 16px 0; color: #50C878; font-size: 24px;">🏠</div>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">This verification code was sent from <a href="https://dreamspace.com" class="brand" style="color: #50C878; font-weight: 700; text-decoration: none; border-bottom: 2px solid transparent;">DreamSpace</a></p>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">For your security, this code will expire automatically.</p>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;"><strong>Never share this code</strong> with anyone, including DreamSpace staff.</p>
                
                <div class="copyright" style="margin-top: 20px; font-size: 12px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 16px;">© 2025 DreamSpace - Furniture & Home Decor. All rights reserved.<br>Securing your dream home journey, one step at a time.</div>
            </div>
        </div>
    </div>
    
    <!-- Outlook Spacer -->
    <div class="outlook-spacer">&nbsp;</div>
</body>
</html>
`;

export const SUCCESS_SIGNUP_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Welcome to DreamSpace!</title>
    <meta name="color-scheme" content="light only">
    <!--[if mso]>
    <noscript>
        <xml>
            <o:OfficeDocumentSettings>
                <o:AllowPNG/>
                <o:PixelsPerInch>96</o:PixelsPerInch>
            </o:OfficeDocumentSettings>
        </xml>
    </noscript>
    <![endif]-->
    <style>
        /* Reset and Base Styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #1A1A1A;
            background-color: #F5F7FA;
            padding: 20px;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }
        
        table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
        
        img {
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }
        
        /* Main Container */
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1);
            overflow: hidden;
            border: 1px solid #E5E7EB;
        }
        
        /* Header Styles - DreamSpace Branding */
        .header {
            background: linear-gradient(135deg, #50C878 0%, #45B369 25%, #3DA261 75%, #359558 100%);
            color: #FFFFFF;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="25" cy="25" r="1" fill="white" opacity="0.1"/><circle cx="75" cy="75" r="1" fill="white" opacity="0.1"/><circle cx="50" cy="10" r="0.5" fill="white" opacity="0.1"/><circle cx="10" cy="60" r="0.5" fill="white" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
            opacity: 0.3;
        }
        
        .header-content {
            position: relative;
            z-index: 1;
        }
        
        .logo {
            display: inline-block;
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin-bottom: 16px;
            line-height: 48px;
            font-size: 24px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
        }
        
        .header p {
            font-size: 16px;
            opacity: 0.95;
            font-weight: 400;
        }
        
        /* Content Area */
        .content {
            padding: 40px 30px;
            background-color: #FFFFFF;
            text-align: center;
        }
        
        /* Alert Badge */
        .alert-badge {
            display: inline-flex;
            align-items: center;
            background: linear-gradient(135deg, #FEF3C7, #FDE68A);
            color: #92400E;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 14px;
            font-weight: 600;
            margin-bottom: 24px;
            border: 1px solid #F59E0B;
        }
        
        .alert-badge::before {
            content: "🔔";
            margin-right: 8px;
        }
        
        /* Message Info Card */
        .message-info {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            border: 1px solid #E2E8F0;
            border-left: 4px solid #50C878;
            border-radius: 12px;
            padding: 28px;
            margin-bottom: 32px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
        }
        
        .info-grid {
            display: grid;
            gap: 16px;
        }
        
        .info-row {
            display: flex;
            align-items: flex-start;
            padding-bottom: 12px;
            border-bottom: 1px solid #E2E8F0;
        }
        
        .info-row:last-child {
            border-bottom: none;
            padding-bottom: 0;
        }
        
        .info-label {
            font-weight: 700;
            color: #50C878;
            min-width: 80px;
            margin-right: 16px;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            line-height: 1.4;
        }
        
        .info-value {
            color: #1A1A1A;
            font-size: 16px;
            font-weight: 500;
            word-break: break-word;
            flex: 1;
        }
        
        /* Message Section */
        .message-section {
            margin-top: 32px;
        }
        
        .message-title {
            color: #1A1A1A;
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
            letter-spacing: -0.3px;
        }
        
        .message-title::before {
            content: "💬";
            margin-right: 12px;
            font-size: 22px;
        }
        
        .message-content {
            background-color: #FFFFFF;
            border: 2px solid #E5E7EB;
            border-radius: 12px;
            padding: 24px;
            font-size: 16px;
            line-height: 1.7;
            color: #374151;
            white-space: pre-wrap;
            box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.1);
            min-height: 80px;
        }
        
        /* Timestamp */
        .timestamp {
            background: linear-gradient(135deg, #DCFCE7, #BBF7D0);
            color: #166534;
            padding: 12px 20px;
            border-radius: 24px;
            font-size: 13px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            margin-top: 20px;
            border: 1px solid #86EFAC;
        }
        
        .timestamp::before {
            content: "📅";
            margin-right: 8px;
        }
        
        /* Decorative Elements */
        .divider {
            height: 3px;
            background: linear-gradient(90deg, #50C878 0%, #86EFAC 50%, #50C878 100%);
            margin: 32px 0;
            border-radius: 2px;
            box-shadow: 0 1px 3px rgba(80, 200, 120, 0.3);
        }
        
        /* Footer */
        .footer {
            background: linear-gradient(135deg, #F8FAFC, #F1F5F9);
            padding: 32px 30px;
            text-align: center;
            border-top: 1px solid #E5E7EB;
        }
        
        .footer-content {
            max-width: 400px;
            margin: 0 auto;
        }
        
        .footer p {
            color: #6B7280;
            font-size: 14px;
            margin-bottom: 12px;
            line-height: 1.5;
        }
        
        .brand {
            color: #50C878;
            font-weight: 700;
            text-decoration: none;
            border-bottom: 2px solid transparent;
            transition: border-color 0.2s ease;
        }
        
        .brand:hover {
            border-bottom-color: #50C878;
        }
        
        .footer-logo {
            margin: 16px 0;
        }
        
        .footer-logo::before {
            content: "🏠";
            font-size: 24px;
        }
        
        .copyright {
            margin-top: 20px;
            font-size: 12px;
            color: #9CA3AF;
            border-top: 1px solid #E5E7EB;
            padding-top: 16px;
        }
        
        /* CTA Button (if needed) */
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #50C878, #3DA261);
            color: #FFFFFF;
            padding: 14px 28px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 16px;
            margin: 20px 0;
            box-shadow: 0 4px 12px rgba(80, 200, 120, 0.3);
            transition: transform 0.2s ease;
        }
        
        .cta-button:hover {
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(80, 200, 120, 0.4);
        }
        
        /* Responsive Design */
        @media only screen and (max-width: 600px) {
            body {
                padding: 10px;
            }
            
            .email-container {
                border-radius: 12px;
            }
            
            .header {
                padding: 32px 24px;
            }
            
            .header h1 {
                font-size: 28px;
            }
            
            .content {
                padding: 32px 24px;
            }
            
            .message-info {
                padding: 24px 20px;
            }
            
            .info-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            
            .info-label {
                margin-bottom: 4px;
                margin-right: 0;
                font-size: 12px;
            }
            
            .info-value {
                font-size: 15px;
            }
            
            .message-content {
                padding: 20px;
                font-size: 15px;
            }
            
            .footer {
                padding: 28px 24px;
            }
        }
        
        /* Dark Mode Support */
        @media (prefers-color-scheme: dark) {
            .message-content {
                background-color: #F9FAFB;
            }
        }
        
        /* Print Styles */
        @media print {
            .email-container {
                box-shadow: none;
                border: 1px solid #E5E7EB;
            }
            
            .header {
                background: #50C878 !important;
                color: #FFFFFF !important;
            }
        }
        
        /* Outlook Specific */
        .outlook-spacer {
            font-size: 0;
            line-height: 0;
            mso-line-height-rule: exactly;
        }
    </style>
</head>
<body bgcolor="#FFFFFF" style="background-color: #FFFFFF; color: #1A1A1A;">
    <div class="email-container" style="background-color: #FFFFFF; color: #1A1A1A; max-width: 600px; margin: 0 auto; border-radius: 16px; box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1); overflow: hidden; border: 1px solid #E5E7EB;">
        <div class="header" style="background: #50C878; color: #FFFFFF; padding: 40px 30px; text-align: center; position: relative;">
            <div class="header-content" style="position: relative; z-index: 1;">
                <div class="logo" style="display: inline-block; width: 48px; height: 48px; background: rgba(255,255,255,0.2); border-radius: 12px; margin-bottom: 16px; line-height: 48px; font-size: 24px; text-align: center; color: #FFFFFF;">🏠</div>
                <h1 style="font-size: 32px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.5px; color: #FFFFFF;">Welcome to DreamSpace!</h1>
                <p style="font-size: 16px; opacity: 0.95; font-weight: 400; color: #FFFFFF;">Your dream home journey starts here</p>
            </div>
        </div>
        <div class="content" style="padding: 40px 30px; background-color: #FFFFFF; color: #1A1A1A; text-align: center;">
            <div class="success-badge" style="display: inline-flex; align-items: center; background: #DCFCE7; color: #166534; padding: 10px 20px; border-radius: 20px; font-size: 16px; font-weight: 700; margin-bottom: 28px; border: 1px solid #86EFAC;">
                <span style="font-size: 20px; margin-right: 10px;">🎉</span>Sign Up Successful
            </div>
            <div class="welcome-message" style="margin-bottom: 32px;">
                <h2 style="font-size: 24px; font-weight: 700; color: #1A1A1A; margin-bottom: 12px; letter-spacing: -0.3px;">Hello {{username}},</h2>
                <p style="font-size: 16px; color: #374151; line-height: 1.6; max-width: 400px; margin: 0 auto;">We're thrilled to have you join the DreamSpace family! Your account has been created successfully. Explore our curated collection of furniture and home decor, save your favorites, and make your dream home a reality.</p>
            </div>
            <a href="https://dreamspace.com" style="display: inline-block; background: #50C878; color: #FFFFFF; padding: 16px 36px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 18px; margin: 30px 0 10px 0; box-shadow: 0 4px 12px rgba(80,200,120,0.3);">Start Exploring</a>
            <div style="margin-top: 32px;">
                <p style="color: #6B7280; font-size: 15px;">If you have any questions or need help, our support team is here for you.</p>
                <a href="mailto:dreamspace.pk5.com" style="display: inline-block; background: #6B7280; color: #FFFFFF; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px; margin: 12px 0; box-shadow: 0 4px 12px rgba(107,114,128,0.3);">Contact Support</a>
            </div>
        </div>
        <div class="footer" style="background: #F8FAFC; padding: 32px 30px; text-align: center; border-top: 1px solid #E5E7EB; color: #6B7280;">
            <div class="footer-content" style="max-width: 400px; margin: 0 auto;">
                <div class="footer-logo" style="margin: 16px 0; color: #50C878; font-size: 24px;">🏠</div>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">Thank you for choosing <a href="https://dreamspace.com" class="brand" style="color: #50C878; font-weight: 700; text-decoration: none; border-bottom: 2px solid transparent;">DreamSpace</a></p>
                <p style="color: #6B7280; font-size: 14px; margin-bottom: 12px; line-height: 1.5;">We hope you enjoy your experience with us.</p>
                <div class="copyright" style="margin-top: 20px; font-size: 12px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 16px;">© {{year}} DreamSpace - Furniture & Home Decor. All rights reserved.<br>Making dream homes a reality, one piece at a time.</div>
            </div>
        </div>
    </div>
    <div class="outlook-spacer">&nbsp;</div>
</body>
</html>
`;

export const PAYMENT_SUCCESS_TEMPLATE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <title>Payment Successful - DreamSpace</title>
    <meta name="color-scheme" content="light only">
    <style>
        /* Reset and Base Styles */
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #1A1A1A;
            background-color: #F5F7FA;
            padding: 20px;
            -webkit-text-size-adjust: 100%;
            -ms-text-size-adjust: 100%;
        }
        
        table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
        }
        
        img {
            border: 0;
            height: auto;
            line-height: 100%;
            outline: none;
            text-decoration: none;
            -ms-interpolation-mode: bicubic;
        }
        
        /* Main Container */
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #FFFFFF;
            border-radius: 16px;
            box-shadow: 0 8px 32px rgba(80, 200, 120, 0.1);
            overflow: hidden;
            border: 1px solid #E5E7EB;
        }
        
        /* Header Styles */
        .header {
            background: linear-gradient(135deg, #50C878 0%, #45B369 25%, #3DA261 75%, #359558 100%);
            color: #FFFFFF;
            padding: 40px 30px;
            text-align: center;
            position: relative;
        }
        
        .header-content {
            position: relative;
            z-index: 1;
        }
        
        .logo {
            display: inline-block;
            width: 48px;
            height: 48px;
            background: rgba(255, 255, 255, 0.2);
            border-radius: 12px;
            margin-bottom: 16px;
            line-height: 48px;
            font-size: 24px;
            text-align: center;
        }
        
        /* Content Styles */
        .content {
            padding: 40px 30px;
            background-color: #FFFFFF;
            color: #1A1A1A;
        }
        
        .success-badge {
            display: inline-flex;
            align-items: center;
            background: #DCFCE7;
            color: #166534;
            padding: 12px 24px;
            border-radius: 20px;
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 28px;
            border: 1px solid #86EFAC;
        }
        
        .order-summary {
            background: #F8FAFC;
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 24px;
            margin: 24px 0;
        }
        
        .order-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #E2E8F0;
        }
        
        .order-row:last-child {
            border-bottom: none;
            font-weight: 700;
            margin-top: 8px;
            padding-top: 16px;
            border-top: 2px solid #E2E8F0;
        }
        
        .item-list {
            margin: 20px 0;
        }
        
        .item {
            display: flex;
            align-items: center;
            padding: 16px 0;
            border-bottom: 1px solid #E2E8F0;
        }
        
        .item:last-child {
            border-bottom: none;
        }
        
        .item-image {
            width: 60px;
            height: 60px;
            border-radius: 8px;
            margin-right: 16px;
            background: #F3F4F6;
        }
        
        .item-details {
            flex: 1;
        }
        
        .item-name {
            font-weight: 600;
            color: #1A1A1A;
            margin-bottom: 4px;
        }
        
        .item-qty-price {
            color: #6B7280;
            font-size: 14px;
        }
        
        .shipping-info {
            background: #F0FDF4;
            border: 1px solid #86EFAC;
            border-radius: 12px;
            padding: 20px;
            margin: 24px 0;
        }
        
        .track-button {
            display: inline-block;
            background: #50C878;
            color: #FFFFFF;
            padding: 16px 36px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 700;
            font-size: 16px;
            margin: 20px 0;
            box-shadow: 0 4px 12px rgba(80,200,120,0.3);
        }
        
        /* Footer Styles */
        .footer {
            background: #F8FAFC;
            padding: 32px 30px;
            text-align: center;
            border-top: 1px solid #E5E7EB;
            color: #6B7280;
        }
        
        .footer-logo {
            margin: 16px 0;
            color: #50C878;
            font-size: 24px;
        }
        
        .brand {
            color: #50C878;
            font-weight: 700;
            text-decoration: none;
        }
        
        /* Responsive */
        @media only screen and (max-width: 600px) {
            .email-container {
                margin: 0 10px;
                border-radius: 12px;
            }
            
            .header, .content, .footer {
                padding: 30px 20px;
            }
            
            .order-row {
                flex-direction: column;
                align-items: flex-start;
                gap: 4px;
            }
            
            .item {
                flex-direction: column;
                align-items: flex-start;
                text-align: left;
            }
            
            .item-image {
                margin-right: 0;
                margin-bottom: 12px;
            }
        }
    </style>
</head>
<body bgcolor="#F5F7FA" style="background-color: #F5F7FA; color: #1A1A1A;">
    <div class="email-container">
        <div class="header">
            <div class="header-content">
                <div class="logo">🏠</div>
                <h1 style="font-size: 28px; font-weight: 700; margin-bottom: 8px;">Payment Successful!</h1>
                <p style="font-size: 16px; opacity: 0.95;">Thank you for your order</p>
            </div>
        </div>
        
        <div class="content">
            <div style="text-align: center; margin-bottom: 32px;">
                <div class="success-badge">
                    <span style="font-size: 20px; margin-right: 10px;">✅</span>Payment Confirmed
                </div>
                <h2 style="font-size: 24px; font-weight: 700; color: #1A1A1A; margin-bottom: 12px;">Hi {{customerName}},</h2>
                <p style="font-size: 16px; color: #374151; line-height: 1.6;">We've received your payment and your order is being processed. You'll receive another email when your items are on their way!</p>
            </div>
            
            <div class="order-summary">
                <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 16px; color: #1A1A1A;">Order Summary</h3>
                <div class="order-row">
                    <span>Order Number:</span>
                    <span style="font-weight: 600;">#{{orderNumber}}</span>
                </div>
                <div class="order-row">
                    <span>Payment Method:</span>
                    <span>{{paymentMethod}}</span>
                </div>
                <div class="order-row">
                    <span>Order Date:</span>
                    <span>{{orderDate}}</span>
                </div>
                <div class="order-row">
                    <span>Subtotal:</span>
                    <span>Rs. {{subtotal}}</span>
                </div>
                <div class="order-row">
                    <span>Tax:</span>
                    <span>Rs. {{tax}}</span>
                </div>
                <div class="order-row">
                    <span>Shipping:</span>
                    <span>Rs. {{shipping}}</span>
                </div>
                <div class="order-row">
                    <span>Total Paid:</span>
                    <span style="color: #50C878;">Rs. {{total}}</span>
                </div>
            </div>
            
            <div class="item-list">
                <h3 style="font-size: 18px; font-weight: 700; margin-bottom: 16px; color: #1A1A1A;">Items Ordered</h3>
                {{orderItems}}
            </div>
            
            <div class="shipping-info">
                <h3 style="font-size: 16px; font-weight: 700; margin-bottom: 12px; color: #166534;">Shipping Information</h3>
                <p style="color: #374151; margin-bottom: 8px;"><strong>{{customerName}}</strong></p>
                <p style="color: #374151; margin-bottom: 4px;">{{shippingAddress}}</p>
                <p style="color: #374151; margin-bottom: 4px;">{{shippingCity}}, {{shippingZip}}</p>
                <p style="color: #374151;">Phone: {{customerPhone}}</p>
            </div>
            
            <div style="text-align: center; margin: 32px 0;">
                <a href="{{trackingUrl}}" class="track-button">Track Your Order</a>
                <p style="color: #6B7280; font-size: 14px; margin-top: 16px;">
                    Expected delivery: {{expectedDelivery}}
                </p>
            </div>
            
            <div style="background: #FEF3C7; border: 1px solid #F59E0B; border-radius: 12px; padding: 20px; margin: 24px 0;">
                <h4 style="color: #92400E; font-weight: 700; margin-bottom: 8px;">What's Next?</h4>
                <p style="color: #92400E; font-size: 14px; line-height: 1.5;">
                    • We'll process your order within 1-2 business days<br>
                    • You'll receive a shipping confirmation with tracking details<br>
                    • Your items will arrive within 3-7 business days
                </p>
            </div>
            
            <div style="text-align: center; margin-top: 32px;">
                <p style="color: #6B7280; font-size: 15px;">Need help with your order?</p>
                <a href="mailto:support@dreamspace.com" style="display: inline-block; background: #6B7280; color: #FFFFFF; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px; margin: 12px 0;">Contact Support</a>
            </div>
        </div>
        
        <div class="footer">
            <div class="footer-logo">🏠</div>
            <p style="font-size: 14px; margin-bottom: 12px;">Thank you for choosing <a href="https://dreamspace.com" class="brand">DreamSpace</a></p>
            <p style="font-size: 14px; margin-bottom: 12px;">Making dream homes a reality, one piece at a time.</p>
            <div style="margin-top: 20px; font-size: 12px; color: #9CA3AF; border-top: 1px solid #E5E7EB; padding-top: 16px;">
                © {{year}} DreamSpace - Furniture & Home Decor. All rights reserved.<br>
                If you have any questions, reply to this email or contact our support team.
            </div>
        </div>
    </div>
</body>
</html>
`;
