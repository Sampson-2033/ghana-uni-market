"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { ShieldCheck, CreditCard, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SubscriptionPage() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handlePayment = async () => {
    setLoading(true);
    
    // Simulate a 3-second payment processing time
    setTimeout(async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        // Update the user's role to seller in the database
        await supabase.from("profiles").update({ role: 'seller' }).eq("id", user.id);
      }
      
      setLoading(false);
      setSuccess(true);
      
      // Redirect after showing success message
      setTimeout(() => {
        router.push("/protected/upload");
        router.refresh();
      }, 2000);
    }, 3000);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <CheckCircle2 className="w-24 h-24 text-green-500 mb-6 animate-bounce" />
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2">Payment Successful!</h1>
        <p className="text-slate-500 dark:text-slate-400">You are now a verified seller. Redirecting to your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar />
      <main className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl border border-slate-200 dark:border-slate-800 p-8">
          
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-full mb-4">
              <ShieldCheck className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Seller Subscription</h1>
            <p className="text-slate-500 text-sm mt-1">Unlock your selling privileges</p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-2xl mb-8 border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold text-slate-700 dark:text-slate-300">Monthly Plan</span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-white">GH₵ 20.00</span>
            </div>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Post unlimited items</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Chat with buyers</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Build your trust score</li>
            </ul>
          </div>

          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Card Number</label>
              <div className="relative">
                <CreditCard className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                <input type="text" placeholder="4242 4242 4242 4242" className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Expiry</label>
                <input type="text" placeholder="MM/YY" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">CVC</label>
                <input type="text" placeholder="123" className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white" />
              </div>
            </div>
          </div>

          <button 
            onClick={handlePayment} 
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl shadow-lg transition-colors"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Pay GH₵ 20.00"}
          </button>
        </div>
      </main>
    </div>
  );
}