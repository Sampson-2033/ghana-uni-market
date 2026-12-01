import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import ProductCard from "@/components/ProductCard";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import Link from "next/link";

async function WishlistData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Fetch the user's saved products
  const { data: wishlistItems } = await supabase
    .from("wishlists")
    .select(`
      product_id,
      products!wishlists_product_id_fkey (
        id,
        title,
        price,
        image_url,
        is_sold,
        created_at,
        profiles!products_seller_id_fkey (
          institution,
          is_verified,
          whatsapp_number
        )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!wishlistItems || wishlistItems.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <Heart className="w-16 h-16 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-300 mb-2">Your wishlist is empty</h2>
        <p className="text-slate-500 dark:text-slate-400 mb-6">Tap the heart icon on any item to save it for later.</p>
        <Link href="/protected" className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-md">
          Explore Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {wishlistItems.map((item: any) => {
        const product = item.products;
        if (!product) return null; // In case the product was deleted

        const seller = Array.isArray(product.profiles) ? product.profiles[0] : product.profiles;
        
        let phone = seller?.whatsapp_number || "";
        if (phone.startsWith("0")) phone = "233" + phone.slice(1);
        
        const whatsappLink = phone 
          ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hello, I'm interested in your listing "${product.title}" on Ghana UNI Market.`)}`
          : "#";

        return (
          <ProductCard 
            key={product.id} 
            id={product.id} 
            title={product.title} 
            price={product.price} 
            institution={seller?.institution || "Unknown"} 
            imageUrl={product.image_url || undefined}
            isVerified={seller?.is_verified || false}
            isSold={product.is_sold || false}
            whatsappLink={whatsappLink}
            sellerPhone={seller?.whatsapp_number || ""}
            createdAt={product.created_at}
          />
        );
      })}
    </div>
  );
}

export default function WishlistPage() {
  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-slate-950 transition-colors">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Heart className="w-8 h-8 text-red-500 fill-red-500" /> Saved Items
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Items you want to buy later.</p>
        </div>
        
        <Suspense fallback={<p className="text-center text-slate-500 animate-pulse">Loading your saved items...</p>}>
          <WishlistData />
        </Suspense>
      </main>
    </div>
  );
}