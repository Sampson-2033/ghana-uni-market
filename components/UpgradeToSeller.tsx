"use client";

import { Store, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function UpgradeToSeller({ userId, currentStatus }: { userId: string, currentStatus: string }) {
  const router = useRouter();

  // If they are already a seller, show a badge
  if (currentStatus === 'seller') {
    return (
      <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-2 rounded-lg font-medium">
        <CheckCircle className="w-5 h-5" />
        You are a verified Seller
      </div>
    );
  }

  // If they are a buyer, send them to the subscription checkout page
  return (
    <button 
      onClick={() => router.push("/protected/subscription")}
      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-md"
    >
      <Store className="w-5 h-5" />
      Become a Seller
    </button>
  );
}