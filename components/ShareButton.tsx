"use client";

import { Share2 } from "lucide-react";

export default function ShareButton({ productTitle, productId }: { productTitle: string, productId: string }) {
  
  const handleShare = () => {
    // Construct the full URL (you can replace this with your live Vercel URL later)
    const currentUrl = window.location.origin;
    const productUrl = `${currentUrl}/product/${productId}`;
    
    const message = `Check out this ${productTitle} on Ghana UNI Market! 🎓🛒\n\n${productUrl}`;
    
    // Open WhatsApp with the pre-filled message
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank");
  };

  return (
    <button
      onClick={handleShare}
      className="flex items-center justify-center gap-2 w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold py-2 rounded-lg transition-colors border border-slate-200 dark:border-slate-700"
    >
      <Share2 className="w-4 h-4" />
      Share to WhatsApp
    </button>
  );
}