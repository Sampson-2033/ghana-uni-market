"use server";

import { createClient } from "@/lib/supabase/server";

// 1. Send OTP for Signup
export async function sendOTP(phoneNumber: string) {
  const supabase = await createClient();
  const apiKey = process.env.MNOTIFY_API_KEY;
  if (!apiKey) return { error: "SMS API key missing" };

  let phone = phoneNumber.replace(/\D/g, '');
  if (phone.startsWith("0")) phone = "233" + phone.slice(1);

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { error: dbError } = await supabase.from("phone_otps").upsert({
    phone_number: phone,
    otp_code: otpCode,
    expires_at: expiresAt,
  }, { onConflict: 'phone_number' });

  if (dbError) {
    console.log("DB ERROR:", dbError);
    return { error: "Failed to generate OTP" };
  }

  const message = `Your Ghana UNI Market verification code is: ${otpCode}. Do not share this code.`;

  try {
    const response = await fetch(`https://api.mnotify.com/api/sms/quick?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: [phone],
        sender: "GH UNI MKT", 
        message: message,
        is_schedule: false,
      }),
    });

    const data = await response.json();
    if (data.status === "error") {
      console.log("MNOTIFY ERROR:", data);
      return { error: "Failed to send SMS. Please check the number." };
    }
    return { success: true };
  } catch (error) {
    return { error: "Network error sending SMS." };
  }
}

// 2. Verify OTP
export async function verifyOTP(phoneNumber: string, enteredCode: string) {
  const supabase = await createClient();
  
  let phone = phoneNumber.replace(/\D/g, '');
  if (phone.startsWith("0")) phone = "233" + phone.slice(1);

  const { data, error } = await supabase
    .from("phone_otps")
    .select("*")
    .eq("phone_number", phone)
    .single();

  if (error || !data) return { error: "No OTP found for this number." };

  if (new Date(data.expires_at) < new Date()) {
    return { error: "OTP has expired. Please request a new one." };
  }

  if (data.otp_code !== enteredCode) {
    return { error: "Incorrect OTP. Please try again." };
  }

  await supabase.from("phone_otps").delete().eq("phone_number", phone);
  return { success: true };
}

// 3. Send SMS Notification to Seller (When Buyer clicks WhatsApp)
export async function sendSellerSMS(sellerPhone: string, productTitle: string) {
  if (!sellerPhone) return;
  
  const apiKey = process.env.MNOTIFY_API_KEY;
  if (!apiKey) {
    console.log("⚠️ No MNOTIFY_API_KEY found. Skipping SMS.");
    return;
  }

  let phone = sellerPhone.replace(/\D/g, '');
  if (phone.startsWith("0")) {
    phone = "233" + phone.slice(1);
  }

  const message = `Ghana UNI Market: A student is interested in your item "${productTitle}". Check your WhatsApp!`;

  try {
    const response = await fetch(`https://api.mnotify.com/api/sms/quick?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: [phone],
        sender: "GH UNI MKT",
        message: message,
        is_schedule: false,
      }),
    });

    const data = await response.json();
    
    if (data.status === "success") {
      console.log("✅ SMS sent successfully via mNotify!");
    } else {
      console.error("❌ mNotify SMS failed:", data);
    }
  } catch (error) {
    console.error("Error sending SMS:", error);
  }
}