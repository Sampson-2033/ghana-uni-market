"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { User, Mail, Lock, School, Phone, Loader2, ShieldCheck } from "lucide-react";
import { sendOTP, verifyOTP } from "@/app/actions/sms";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [institution, setInstitution] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  
  const [otpSent, setOtpSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleOtpChange = (index: number, value: string) => {
    if (isNaN(Number(value))) return;
    const newOtp = [...otp];
    newOtp[index] = value.substring(value.length - 1); 
    setOtp(newOtp);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).split("");
    const newOtp = [...otp];
    pastedData.forEach((char, i) => {
      if (!isNaN(Number(char))) newOtp[i] = char;
    });
    setOtp(newOtp);
  };

  const handleSendOTP = async () => {
    if (!whatsapp || whatsapp.length < 10) {
      toast.error("Please enter a valid WhatsApp number.");
      return;
    }
    setSendingOtp(true);
    const result = await sendOTP(whatsapp);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("OTP sent to your phone!");
      setOtpSent(true);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
    setSendingOtp(false);
  };

  const handleVerifyOTP = async () => {
    const code = otp.join("");
    if (code.length !== 6) {
      toast.error("Please enter the full 6-digit code.");
      return;
    }
    setSendingOtp(true);
    const result = await verifyOTP(whatsapp, code);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Phone number verified successfully!");
      setIsVerified(true);
    }
    setSendingOtp(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVerified) {
      toast.error("Please verify your phone number first.");
      return;
    }
    setLoading(true);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      toast.error(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      const { error: loginError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (loginError) {
        router.push("/auth/login");
      } else {
        await supabase
          .from("profiles")
          .update({
            full_name: fullName,
            student_id: studentId,
            institution: institution,
            whatsapp_number: whatsapp,
            role: 'buyer',
          })
          .eq("id", authData.user.id);

        toast.success("Account created successfully!");
        router.push("/protected");
        router.refresh();
      }
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#e8f0fe] dark:bg-slate-950 p-4 font-sans transition-colors">
      
      {/* Background Decorative Elements (Same as Login) */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-300 dark:bg-blue-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-50 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-[30%] h-[30%] bg-indigo-300 dark:bg-indigo-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-[40%] h-[40%] bg-purple-300 dark:bg-purple-900/20 rounded-full mix-blend-multiply dark:mix-blend-screen filter blur-3xl opacity-50 animate-blob animation-delay-4000"></div>

      {/* Sign Up Card (Same Glassmorphism as Login) */}
      <div className="relative z-10 w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-[2rem] shadow-[8px_8px_16px_#d1d9e6,-8px_-8px_16px_#ffffff] dark:shadow-[8px_8px_16px_#020617,-8px_-8px_16px_#1e293b] p-8 sm:p-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
        
        {/* Logo & Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="w-24 h-24 sm:w-28 sm:h-28 mb-4">
            <img 
              src="https://bjuqolzglzzorzctwilw.supabase.co/storage/v1/object/public/product-images/1c8d7644-f24c-420d-8841-13fd69249900.png" 
              alt="GUM Logo" 
              className="w-full h-full object-contain drop-shadow-md"
            />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-1">Create an Account</h1>
          <p className="text-xs tracking-[0.2em] font-medium text-slate-500 dark:text-slate-400 uppercase">Join Ghana's Student Marketplace</p>
        </div>

        <form onSubmit={handleSignUp} className="space-y-4">
          
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
            <div className="relative">
              <User className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-[#f0f4f8] dark:bg-slate-800 border border-white/50 dark:border-slate-700 rounded-xl outline-none shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#020617,inset_-2px_-2px_5px_#1e293b] focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white transition-all placeholder:text-slate-400" placeholder="John Doe" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Email</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-[#f0f4f8] dark:bg-slate-800 border border-white/50 dark:border-slate-700 rounded-xl outline-none shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#020617,inset_-2px_-2px_5px_#1e293b] focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white transition-all placeholder:text-slate-400" placeholder="student@university.edu.gh" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Student ID</label>
            <div className="relative">
              <School className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input type="text" required value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-[#f0f4f8] dark:bg-slate-800 border border-white/50 dark:border-slate-700 rounded-xl outline-none shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#020617,inset_-2px_-2px_5px_#1e293b] focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white transition-all placeholder:text-slate-400" placeholder="e.g. 10829384" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Institution</label>
            <div className="relative">
              <School className="w-5 h-5 text-slate-400 absolute left-3 top-2.5 z-10" />
              <select required value={institution} onChange={(e) => setInstitution(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-[#f0f4f8] dark:bg-slate-800 border border-white/50 dark:border-slate-700 rounded-xl outline-none shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#020617,inset_-2px_-2px_5px_#1e293b] focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white transition-all appearance-none">
                <option value="">Select your school</option>
                <option value="University of Ghana">University of Ghana (UG, Legon)</option>
                <option value="KNUST">KNUST</option>
                <option value="UCC">University of Cape Coast (UCC)</option>
                <option value="UMaT">UMaT</option>
                <option value="Other">Other Institution</option>
              </select>
            </div>
          </div>

          <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">WhatsApp Number (Verification Required)</label>
            
            {!otpSent ? (
              <div className="flex gap-2">
                <div className="relative flex-grow">
                  <Phone className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                  <input type="tel" required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" placeholder="e.g. 0241234567" />
                </div>
                <button type="button" onClick={handleSendOTP} disabled={sendingOtp} className="bg-indigo-600 text-white px-4 rounded-xl font-bold hover:bg-indigo-700 transition-colors">
                  {sendingOtp ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send OTP"}
                </button>
              </div>
            ) : !isVerified ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-500 text-center">Enter the 6-digit code sent to your phone</p>
                <div className="flex justify-center gap-2">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={handlePaste}
                      className="w-10 h-12 text-center text-xl font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 dark:text-white transition-all"
                    />
                  ))}
                </div>
                <button type="button" onClick={handleVerifyOTP} disabled={sendingOtp} className="w-full bg-green-600 text-white py-2 rounded-xl font-bold hover:bg-green-700 transition-colors mt-2">
                  {sendingOtp ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Verify Code"}
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-green-600 font-bold py-2">
                <ShieldCheck className="w-5 h-5" /> Number Verified Successfully
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-[#f0f4f8] dark:bg-slate-800 border border-white/50 dark:border-slate-700 rounded-xl outline-none shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff] dark:shadow-[inset_2px_2px_5px_#020617,inset_-2px_-2px_5px_#1e293b] focus:ring-2 focus:ring-indigo-500/20 text-slate-900 dark:text-white transition-all placeholder:text-slate-400" placeholder="••••••••" />
            </div>
          </div>

          <button type="submit" disabled={loading || !isVerified} className="w-full relative flex items-center justify-center py-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-2xl font-bold text-lg shadow-[0_10px_20px_-5px_rgba(79,70,229,0.5)] hover:shadow-[0_15px_25px_-5px_rgba(79,70,229,0.6)] hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 mt-6">
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
          Already have an account?{" "}
          <Link href="/auth/login" className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}