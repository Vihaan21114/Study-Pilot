import emailjs from '@emailjs/browser';

// Initialize EmailJS
emailjs.init(process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!);

// OTP generation
export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// OTP validation
export const validateOTP = (storedOTP: string, storedTimestamp: number, enteredOTP: string): boolean => {
  const currentTime = Date.now();
  const otpAge = currentTime - storedTimestamp;
  const tenMinutes = 10 * 60 * 1000; // 10 minutes in milliseconds
  
  // Check if OTP matches and is within 10 minutes
  return storedOTP === enteredOTP && otpAge < tenMinutes;
};

// Check if OTP is expired
export const isOTPExpired = (timestamp: number): boolean => {
  const currentTime = Date.now();
  const otpAge = currentTime - timestamp;
  const tenMinutes = 10 * 60 * 1000;
  return otpAge >= tenMinutes;
};

// Get remaining time in minutes:seconds format
export const getOTPTimeRemaining = (timestamp: number): string => {
  const currentTime = Date.now();
  const otpAge = currentTime - timestamp;
  const tenMinutes = 10 * 60 * 1000;
  const remainingTime = Math.max(0, tenMinutes - otpAge);
  
  const minutes = Math.floor(remainingTime / (60 * 1000));
  const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

// Send OTP email via EmailJS
export const sendOTPEmail = async (userEmail: string, userName: string, otp: string): Promise<boolean> => {
  try {
    const templateParams = {
      to_email: userEmail,
      name: userName,
      otp: otp
    };

    await emailjs.send(
      process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
      process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
      templateParams
    );

    return true;
  } catch (error) {
    console.error('Error sending OTP email:', error);
    return false;
  }
};

// Email validation
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation
export const validatePassword = (password: string): { isValid: boolean; error?: string } => {
  if (password.length < 6) {
    return { isValid: false, error: "Password must be at least 6 characters" };
  }
  return { isValid: true };
};

// OTP data interface
export interface OTPData {
  otp: string;
  timestamp: number;
  email: string;
  name: string;
  password: string;
}
