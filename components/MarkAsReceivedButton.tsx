"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PackageCheck, Loader2 } from "lucide-react";

export default function MarkAsReceivedButton({ productId }: { productId: string }) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleReceived = async () => {
    const confirm = window.confirm("Are you sure you have received this item? This will mark it as sold and let you leave a review.");
    if (!confirm) return;

    setLoading(true);

    const { error } = await supabase
      .from("products")
      .update({ is_sold: true })
      .eq("id", productId);

    if (error) {
      toast.error("Failed to update item status.");
      setLoading(false);
    } else {
      toast.success("Item marked as received! Please leave a review below.");
      router.refresh(); // Refreshes the page to show the review form
    }
  };

  return (
    <button
      onClick={handleReceived}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-colors shadow-md"
    >
      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <PackageCheck className="w-5 h-5" />}
      {loading ? "Processing..." : "I Have Received This Item"}
    </button>
  );
}