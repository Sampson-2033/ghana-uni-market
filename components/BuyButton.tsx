"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { ShoppingCart, Loader2 } from "lucide-react";

export default function BuyButton({ 
  productId, 
  whatsappLink, 
  sellerPhone, 
  productTitle,
  isSold
}: { 
  productId: string; 
  whatsappLink: string; 
  sellerPhone: string; 
  productTitle: string;
  isSold: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  if (isSold) {
    return (
      <button disabled className="w-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 font-medium py-2 rounded-lg cursor-not-allowed">
        Sold Out
      </button>
    );
  }

  const handleBuy = async (e: React.MouseEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Trigger the actual WhatsApp link immediately (no async blocking!)
    if (whatsappLink && whatsappLink !== "#") {
      window.open(whatsappLink, "_blank");
    }

    // 2. Update the database in the background
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("products").update({ interested_buyer_id: user.id }).eq("id", productId);
    }

    setLoading(false);
    setIsOpen(false);
    router.refresh();
  };

  return (
    <>
      <button 
        onClick={(e) => {
          e.stopPropagation(); // Stop the card from opening
          setIsOpen(true);     // Show confirmation modal
        }}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 rounded-lg transition-colors mt-2"
      >
        <ShoppingCart className="w-4 h-4" />
        Buy Now
      </button>

      {/* Confirmation Modal */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="text-xl font-bold mb-2 dark:text-white">Interested in this item?</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6 text-sm">
              Clicking "Confirm" will open WhatsApp so you can arrange payment and delivery with the seller.
            </p>
            <div className="flex gap-3">
              <button 
                onClick={() => setIsOpen(false)} 
                className="flex-1 py-2 rounded-lg font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={handleBuy} 
                disabled={loading}
                className="flex-1 py-2 rounded-lg font-medium bg-green-500 text-white hover:bg-green-600 flex justify-center items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}