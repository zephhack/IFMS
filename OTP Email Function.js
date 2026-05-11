// Complete email configuration
const EMAIL_CONFIG = {
    // EmailJS configuration
    serviceId: "service_gdiojmh",  // Your EmailJS service ID
    templateId: "template_kgmtl93", // Your EmailJS template ID
    publicKey: "n0kC9IYnXYRWvCkx5",   // Your EmailJS public key
    
    // Alternative SMTP configuration (using SMTP.js)
    smtp: {
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        user: "your-email@gmail.com",
        pass: "your-app-password"
    }
};

// Store OTPs temporarily (in production, use backend)
const otpStore = new Map();

// Generate OTP
function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// Store OTP with expiry (5 minutes)
function storeOTP(email, otp) {
    otpStore.set(email, {
        otp: otp,
        expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes expiry
    });
    
    // Auto cleanup after expiry
    setTimeout(() => {
        if (otpStore.has(email) && otpStore.get(email).expiresAt <= Date.now()) {
            otpStore.delete(email);
        }
    }, 5 * 60 * 1000);
}

// Verify OTP
function verifyOTP(email, enteredOTP) {
    const stored = otpStore.get(email);
    if (!stored) return false;
    if (stored.expiresAt < Date.now()) return false;
    return stored.otp === enteredOTP;
}

// ============ METHOD 1: EmailJS Integration ============
async function sendOTPviaEmailJS(email, otp, userName = 'User') {
    try {
        const templateParams = {
            to_email: email,
            to_name: userName,
            otp_code: otp,
            expiry_minutes: '5',
            year: new Date().getFullYear(),
            app_name: 'IFMS - Intelligent Financial Management System'
        };
        
        const response = await emailjs.send(
            EMAIL_CONFIG.serviceId,
            EMAIL_CONFIG.templateId,
            templateParams
        );
        
        console.log('Email sent successfully!', response);
        return { success: true, message: 'OTP sent to your email' };
    } catch (error) {
        console.error('Email send failed:', error);
        return { success: false, message: 'Failed to send email. Please try again.' };
    }
}

// ============ METHOD 2: SMTP.js Integration ============
async function sendOTPviaSMTP(email, otp, userName = 'User') {
    // First, include SMTP.js library
    // <script src="https://smtpjs.com/v3/smtp.js"></script>
    
    return new Promise((resolve, reject) => {
        Email.send({
            SecureToken: "YOUR_SECURE_TOKEN", // Get from smtpjs.com
            To: email,
            From: EMAIL_CONFIG.smtp.user,
            Subject: "IFMS - Email Verification OTP",
            Body: `
                <html>
                <head>
                    <style>
                        body { font-family: Arial, sans-serif; }
                        .container { padding: 20px; max-width: 500px; margin: 0 auto; }
                        .otp-code { font-size: 32px; font-weight: bold; color: #6366f1; letter-spacing: 5px; }
                        .button { background: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <h2>🔐 Email Verification OTP</h2>
                        <p>Hello ${userName},</p>
                        <p>Your OTP for email verification is:</p>
                        <div class="otp-code">${otp}</div>
                        <p>This OTP will expire in <strong>5 minutes</strong>.</p>
                        <p>If you didn't request this, please ignore this email.</p>
                        <hr>
                        <p style="font-size: 12px; color: #666;">IFMS - Intelligent Financial Management System</p>
                    </div>
                </body>
                </html>
            `
        }).then((message) => {
            if (message === 'OK') {
                resolve({ success: true, message: 'OTP sent to your email' });
            } else {
                reject({ success: false, message: 'Failed to send email' });
            }
        }).catch(error => {
            reject({ success: false, message: error.message });
        });
    });
}

// ============ METHOD 3: Using Fetch API with Custom Backend ============
async function sendOTPviaAPI(email, otp, userName = 'User') {
    try {
        const response = await fetch('https://your-backend-api.com/send-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: email,
                otp: otp,
                name: userName,
                type: 'verification'
            })
        });
        
        const data = await response.json();
        return { success: data.success, message: data.message };
    } catch (error) {
        console.error('API error:', error);
        return { success: false, message: 'Failed to send email' };
    }
}

// ============ METHOD 4: Using Mailjet API ============
async function sendOTPviaMailjet(email, otp, userName = 'User') {
    const mailjet = require('node-mailjet').apiConnect(
        'YOUR_API_KEY',
        'YOUR_API_SECRET'
    );
    
    try {
        const request = await mailjet.post('send', { version: 'v3.1' }).request({
            Messages: [
                {
                    From: { Email: 'noreply@ifms.com', Name: 'IFMS System' },
                    To: [{ Email: email, Name: userName }],
                    Subject: 'IFMS - Email Verification OTP',
                    HTMLPart: `
                        <h2>Email Verification OTP</h2>
                        <p>Your OTP is: <strong style="font-size: 24px;">${otp}</strong></p>
                        <p>This OTP expires in 5 minutes.</p>
                    `
                }
            ]
        });
        
        return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// ============ METHOD 5: Using SendGrid API ============
async function sendOTPviaSendGrid(email, otp, userName = 'User') {
    const sgMail = require('@sendgrid/mail');
    sgMail.setApiKey('YOUR_SENDGRID_API_KEY');
    
    const msg = {
        to: email,
        from: 'noreply@ifms.com',
        subject: 'IFMS - Email Verification OTP',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 500px;">
                <h2 style="color: #6366f1;">🔐 Email Verification</h2>
                <p>Hello ${userName},</p>
                <p>Your OTP for email verification is:</p>
                <div style="font-size: 32px; font-weight: bold; letter-spacing: 5px; padding: 10px; background: #f3f4f6; text-align: center;">
                    ${otp}
                </div>
                <p>This OTP will expire in <strong>5 minutes</strong>.</p>
                <p>If you didn't request this, please ignore this email.</p>
                <hr>
                <p style="font-size: 12px; color: #666;">IFMS - Intelligent Financial Management System</p>
            </div>
        `
    };
    
    try {
        await sgMail.send(msg);
        return { success: true, message: 'OTP sent successfully' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// ============ Main Send OTP Function (Choose one method) ============
async function sendRealOTP(email, otp, userName = 'User') {
    // Choose your preferred method:
    
    // METHOD 1: EmailJS (Recommended for beginners - Free)
    return await sendOTPviaEmailJS(email, otp, userName);
    
    // METHOD 2: SMTP.js (Easy setup)
    // return await sendOTPviaSMTP(email, otp, userName);
    
    // METHOD 3: Custom API
    // return await sendOTPviaAPI(email, otp, userName);
    
    // METHOD 4: Mailjet
    // return await sendOTPviaMailjet(email, otp, userName);
    
    // METHOD 5: SendGrid
    // return await sendOTPviaSendGrid(email, otp, userName);
}

// ============ Complete Registration Flow with Real Email ============
async function sendRegistrationOTP() {
    const email = document.getElementById('registerEmail').value.trim();
    const firstName = document.getElementById('firstName').value.trim();
    const userName = firstName || email.split('@')[0];
    
    if (!email) {
        showOTPMessage('Please enter your email address.', 'error');
        return;
    }
    
    // Check if email already registered
    const users = JSON.parse(localStorage.getItem('ifms_users') || '[]');
    if (users.some(u => u.email === email)) {
        showOTPMessage('Email already registered. Please login instead.', 'error');
        return;
    }
    
    // Generate and store OTP
    const otp = generateOTP();
    storeOTP(email, otp);
    
    // Show loading state
    const sendBtn = document.getElementById('sendOtpBtn');
    const originalText = sendBtn.innerHTML;
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Sending...';
    
    // Send real email
    const result = await sendRealOTP(email, otp, userName);
    
    sendBtn.disabled = false;
    sendBtn.innerHTML = originalText;
    
    if (result.success) {
        showOTPMessage(`✓ OTP sent to ${email}. Please check your inbox (and spam folder).`, 'success');
        document.getElementById('otpCode').disabled = false;
        startTimer(60);
    } else {
        showOTPMessage(`❌ Failed to send OTP: ${result.message}. Please try again.`, 'error');
        // Fallback to demo mode for testing
        console.log(`📧 Demo OTP: ${otp}`);
        showOTPMessage(`⚠️ Demo Mode: OTP is ${otp}. Check console for details.`, 'info');
    }
}

// ============ EmailJS Template Example ============
/* 
Create this template in EmailJS dashboard:

Template Content:
Subject: IFMS - Email Verification OTP

HTML Body:
<!DOCTYPE html>
<html>
<head>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
        .container { max-width: 500px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 20px; text-align: center; color: white; border-radius: 10px 10px 0 0; }
        .content { padding: 20px; background: #f9fafb; }
        .otp { font-size: 36px; font-weight: bold; text-align: center; letter-spacing: 8px; padding: 20px; background: white; border-radius: 10px; margin: 20px 0; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6b7280; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>🔐 IFMS Email Verification</h2>
        </div>
        <div class="content">
            <p>Hello {{to_name}},</p>
            <p>Your One-Time Password (OTP) for email verification is:</p>
            <div class="otp">{{otp_code}}</div>
            <p>This OTP will expire in <strong>{{expiry_minutes}} minutes</strong>.</p>
            <p>If you didn't request this verification, please ignore this email.</p>
        </div>
        <div class="footer">
            <p>&copy; {{year}} IFMS - Intelligent Financial Management System</p>
            <p>This is an automated message, please do not reply.</p>
        </div>
    </div>
</body>
</html>
*/