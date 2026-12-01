"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Star, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ReviewForm({ productId, sellerId, currentUserId }: { productId: string, sellerId: string, currentUserId: string }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  
  const supabase = createClient();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error("Please select a star rating.");
      return;
    }
    setLoading(true);

    const { error } = await supabase.from("reviews").insert({
      reviewer_id: currentUserId,
      seller_id: sellerId,
      product_id: productId,
      rating: rating,
      comment: comment,
    });

    if (error) {
      toast.error("Failed to submit review. You may have already reviewed this item.");
    } else {
      toast.success("Review submitted! Thank you.");
      setComment("");
      setRating(0);
      router.refresh();
    }
    setLoading(false);
  };

  if (currentUserId === sellerId) return null; // Don't let sellers review their own items

  return (
    <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 mt-8">
      <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-4">Rate this Seller</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Star Rating */}
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className="focus:outline-none"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= (hover || rating)
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 dark:text-slate-600"
                }`}
              />
            </button>
          ))}
        </div>

        {/* Comment */}
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="How was your experience with this seller? (Optional)"
          rows={3}
          className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
        />

        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-6 rounded-xl transition-colors"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Submit Review"}
        </button>
      </form>
    </div>
  );
}