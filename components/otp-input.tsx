"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface OTPInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  onComplete: (otp: string) => void;
  error?: string;
  disabled?: boolean;
}

export function OTPInput({ value, onChange, onComplete, error, disabled = false }: OTPInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, digit: string) => {
    if (disabled) return;
    
    // Only allow single digit
    if (digit.length > 1) return;
    
    const newValue = [...value];
    newValue[index] = digit;
    onChange(newValue);

    // Auto advance to next input
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Check if OTP is complete
    if (newValue.every(d => d !== "")) {
      onComplete(newValue.join(""));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;

    // Handle backspace
    if (e.key === "Backspace") {
      if (!value[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus();
        const newValue = [...value];
        newValue[index - 1] = "";
        onChange(newValue);
      } else {
        // Clear current input
        const newValue = [...value];
        newValue[index] = "";
        onChange(newValue);
      }
    }

    // Handle arrow keys
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    
    // Check if pasted content is 6 digits
    if (/^\d{6}$/.test(pastedData)) {
      const newValue = pastedData.split("");
      onChange(newValue);
      onComplete(pastedData);
    }
  };

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  return (
    <div className="flex justify-center gap-2 md:gap-3">
      {[0, 1, 2, 3, 4, 5].map((index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1, duration: 0.3 }}
        >
          <input
            ref={(el) => {
              if (el) {
                inputRefs.current[index] = el;
              }
            }}
            type="text"
            inputMode="numeric"
            pattern="[0-9]"
            maxLength={1}
            value={value[index]}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={`w-12 h-14 md:w-14 md:h-16 text-center text-2xl md:text-3xl font-bold rounded-xl border-2 transition-all duration-200 ${
              error
                ? "border-red-500 bg-red-500/10 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.3)]"
                : disabled
                ? "border-white/20 bg-white/5 text-white/50 cursor-not-allowed"
                : value[index]
                ? "border-purple-400 bg-purple-400/10 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)]"
                : "border-white/20 bg-white/5 text-white focus:border-purple-400 focus:bg-purple-400/10 focus:shadow-[0_0_20px_rgba(168,85,247,0.3)]"
            }`}
            placeholder="0"
          />
        </motion.div>
      ))}
    </div>
  );
}

// Countdown timer component
export function OTPCountdown({ expiryTime, onExpire }: { expiryTime: number; onExpire: () => void }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateTimer = () => {
      const remaining = expiryTime - Date.now();
      if (remaining <= 0) {
        onExpire();
        return;
      }

      const minutes = Math.floor(remaining / (60 * 1000));
      const seconds = Math.floor((remaining % (60 * 1000)) / 1000);
      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiryTime, onExpire]);

  return (
    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center text-sm text-amber-300 font-medium"
    >
      OTP expires in {timeLeft}
    </motion.p>
  );
}

// Resend button component
export function ResendButton({ 
  onResend, 
  disabled, 
  countdown 
}: { 
  onResend: () => void; 
  disabled: boolean; 
  countdown: number; 
}) {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      onClick={onResend}
      disabled={disabled}
      className={`w-full py-3 rounded-xl font-medium transition-all duration-200 ${
        disabled
          ? "bg-white/10 text-white/50 cursor-not-allowed"
          : "bg-purple-500/20 border border-purple-400/30 text-purple-300 hover:bg-purple-500/30"
      }`}
    >
      {disabled ? `Resend OTP in ${countdown}s` : "Resend OTP"}
    </motion.button>
  );
}
