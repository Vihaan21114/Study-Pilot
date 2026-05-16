"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, User, Sparkles, ArrowRight, Clock } from "lucide-react";
import { signUp } from "@/lib/auth";
import { GlassCard, NeonButton } from "@/components/ui";
import { OTPInput, OTPCountdown, ResendButton } from "@/components/otp-input";
import { 
  generateOTP, 
  validateOTP, 
  isOTPExpired, 
  sendOTPEmail, 
  isValidEmail, 
  validatePassword,
  OTPData 
} from "@/lib/otp";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  
  // Step 1: Form data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Step 2: OTP verification
  const [currentStep, setCurrentStep] = useState(1);
  const [otpData, setOtpData] = useState<OTPData | null>(null);
  const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(""));
  const [resendCountdown, setResendCountdown] = useState(0);
  
  // Loading and error states
  const [isLoading, setIsLoading] = useState(false);
  const [isSendingOTP, setIsSendingOTP] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Resend countdown timer
  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCountdown]);

  // Validate form step 1
  const validateForm = () => {
    if (!name.trim()) {
      setError("Please enter your name");
      return false;
    }
    if (!isValidEmail(email)) {
      setError("Please enter a valid email address");
      return false;
    }
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      setError(passwordValidation.error || "Invalid password");
      return false;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return false;
    }
    return true;
  };

  // Send OTP
  const handleSendOTP = async () => {
    setError("");
    
    if (!validateForm()) return;

    setIsSendingOTP(true);
    
    try {
      const generatedOTP = generateOTP();
      const emailSent = await sendOTPEmail(email, name, generatedOTP);
      
      if (emailSent) {
        setOtpData({
          otp: generatedOTP,
          timestamp: Date.now(),
          email,
          name,
          password
        });
        setCurrentStep(2);
        setResendCountdown(60);
      } else {
        setError("Failed to send OTP. Please try again.");
      }
    } catch (err) {
      setError("An error occurred while sending OTP");
    } finally {
      setIsSendingOTP(false);
    }
  };

  // Verify OTP
  const handleVerifyOTP = async (enteredOTP: string) => {
    if (!otpData) return;
    if (!enteredOTP || enteredOTP.length !== 6) return;

    setError("");
    setIsLoading(true);

    if (isOTPExpired(otpData.timestamp)) {
      setError("OTP expired. Please request a new one.");
      setIsLoading(false);
      return;
    }

    if (!validateOTP(otpData.otp, otpData.timestamp, enteredOTP)) {
      setError("Invalid OTP. Please try again.");
      setIsLoading(false);
      return;
    }

    setSuccess(true);

    setTimeout(async () => {
      try {
        const result = await signUp(otpData.email, otpData.password, otpData.name);
        if (result.success) {
          router.push("/onboarding");
        } else {
          setError(result.error || "Account creation failed");
          setSuccess(false);
          setCurrentStep(1);
          setIsLoading(false);
        }
      } catch (err) {
        setError("An unexpected error occurred");
        setSuccess(false);
        setCurrentStep(1);
        setIsLoading(false);
      }
    }, 1500);
  };

  // Resend OTP
  const handleResendOTP = async () => {
    if (!otpData) return;
    
    setIsSendingOTP(true);
    setError("");
    
    try {
      const newOTP = generateOTP();
      const emailSent = await sendOTPEmail(otpData.email, otpData.name, newOTP);
      
      if (emailSent) {
        setOtpData({
          ...otpData,
          otp: newOTP,
          timestamp: Date.now()
        });
        setResendCountdown(60);
        setOtpValues(Array(6).fill(""));
      } else {
        setError("Failed to resend OTP. Please try again.");
      }
    } catch (err) {
      setError("An error occurred while resending OTP");
    } finally {
      setIsSendingOTP(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated background particles */}
      <div className="absolute inset-0 -z-10">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-gradient-to-r from-electric/20 to-cyan-400/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.1, 0.3, 0.1],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <GlassCard className="p-8 relative overflow-hidden">
          {/* Success Animation Overlay */}
          <AnimatePresence>
            {success && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-green-500/20 backdrop-blur-sm z-10 flex items-center justify-center"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-center"
                >
                  <div className="w-20 h-20 rounded-full bg-green-500/30 flex items-center justify-center mb-4">
                    <motion.div
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 0.6, repeat: 2 }}
                      className="w-10 h-10 rounded-full bg-green-400 flex items-center justify-center"
                    >
                      <Sparkles className="w-6 h-6 text-white" />
                    </motion.div>
                  </div>
                  <p className="text-green-300 font-semibold">Account Created Successfully!</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-400 to-electric mb-4"
            >
              <Sparkles className="w-8 h-8 text-white" />
            </motion.div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-electric to-amber-400 bg-clip-text text-transparent mb-2">
              {currentStep === 1 ? "Join StudyPilot" : "Verify Your Email"}
            </h1>
            <p className="text-white/70">
              {currentStep === 1 
                ? "Start your personalized learning journey" 
                : `We sent a 6-digit code to ${email}`
              }
            </p>
          </div>

          {/* Step 1: Registration Form */}
          <AnimatePresence mode="wait">
            {currentStep === 1 && !success && (
              <motion.form
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendOTP();
                }}
                className="space-y-5"
              >
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-cyan-300 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-white/50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Email Field */}
                <div>
                  <label className="block text-sm font-medium text-cyan-300 mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-white/50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <label className="block text-sm font-medium text-cyan-300 mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password (min 6 chars)"
                      className="w-full pl-10 pr-12 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-white/50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div>
                  <label className="block text-sm font-medium text-cyan-300 mb-2">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm your password"
                      className="w-full pl-10 pr-12 py-3 rounded-xl bg-white/5 border border-white/20 text-white placeholder-white/50 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-all"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Send OTP Button */}
                <NeonButton
                  type="submit"
                  disabled={isSendingOTP}
                  className="w-full py-3 flex items-center justify-center gap-2"
                >
                  {isSendingOTP ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      Send OTP
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </NeonButton>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Step 2: OTP Verification */}
          <AnimatePresence mode="wait">
            {currentStep === 2 && !success && (
              <motion.div
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* OTP Countdown */}
                {otpData && (
                  <OTPCountdown
                    expiryTime={otpData.timestamp + 10 * 60 * 1000}
                    onExpire={() => {
                      setError("OTP expired. Please request a new one.");
                      setCurrentStep(1);
                    }}
                  />
                )}

                {/* OTP Input */}
                <div>
                  <label className="block text-sm font-medium text-cyan-300 mb-4 text-center">
                    Enter 6-digit verification code
                  </label>
                  <OTPInput
                    value={otpValues}
                    onChange={setOtpValues}
                    error={error.includes("Invalid OTP") ? error : ""}
                  />
                </div>

                <div className="space-y-4">
                  <NeonButton
                    type="button"
                    onClick={() => handleVerifyOTP(otpValues.join(""))}
                    disabled={!otpValues.every((digit) => digit !== "") || isLoading}
                    className="w-full py-4 bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 hover:bg-emerald-500/30 shadow-[0_0_30px_rgba(34,197,94,0.25)]"
                  >
                    {isLoading ? (
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                      />
                    ) : (
                      "Verify & Create Account"
                    )}
                  </NeonButton>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 text-sm text-center"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Resend Button */}
                <div className="text-center">
                  <ResendButton
                    onResend={handleResendOTP}
                    disabled={resendCountdown > 0 || isSendingOTP}
                    countdown={resendCountdown}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Login Link */}
          {!success && (
            <div className="mt-6 text-center">
              <p className="text-white/70">
                Already have an account?{" "}
                <Link 
                  href="/login" 
                  className="text-cyan-300 hover:text-cyan-200 transition-colors font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>
          )}

          {/* Decorative elements */}
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-cyan-400/20 to-electric/20 rounded-full blur-xl" />
          <div className="absolute -bottom-4 -left-4 w-28 h-28 bg-gradient-to-br from-amber-400/20 to-cyan-400/20 rounded-full blur-xl" />
          <div className="absolute top-1/2 -translate-y-1/2 -right-8 w-16 h-16 bg-gradient-to-br from-electric/10 to-purple-400/10 rounded-full blur-lg" />
        </GlassCard>
      </motion.div>
    </div>
  );
}
