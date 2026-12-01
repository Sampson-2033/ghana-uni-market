"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Heart } from "lucide-react";
import { toast } from "sonner";

export default function WishlistButton({ productId }: { productId: string }) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const checkSaved = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("wishlists")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", productId)
        .single();

      if (data) setIsSaved(true);
      setLoading(false);
    };
    checkSaved();
  }, [productId, supabase]);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevents clicking the heart from opening the product page
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("Please log in to save items.");
      return;
    }

    if (isSaved) {
      // Remove from wishlist
      await supabase.from("wishlists").delete().eq("user_id", user.id).eq("product_id", productId);
      setIsSaved(false);
      toast.success("Removed from saved items.");
    } else {
      // Add to wishlist
      await supabase.from("wishlists").insert({ user_id: user.id, product_id: productId });
      setIsSaved(true);
      toast.success("Saved for later!");
    }
  };

  if (loading) return null;

  return (
    <button
      onClick={toggleWishlist}
      className={`absolute top-2 right-2 md:top-3 md:right-3 z-30 p-2 rounded-full backdrop-blur-md transition-all ${
        isSaved 
          ? "bg-red-500/90 text-white shadow-lg" 
          : "bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800"
      }`}
    >
      <Heart className={`w-4 h-4 md:w-5 md:h-5 ${isSaved ? "fill-current" : ""}`} />
    </button>
  );
}