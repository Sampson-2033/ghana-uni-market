import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Trophy, Star, ShieldCheck } from "lucide-react";

export default async function TopSellers() {
  const supabase = await createClient();

  // Fetch all verified sellers
  const { data: sellers } = await supabase
    .from("profiles")
    .select(`
      id,
      full_name,
      institution,
      avatar_url,
      is_verified,
      products ( id, is_sold ),
      reviews ( rating )
    `)
    .eq("role", "seller")
    .eq("is_verified", true);

  if (!sellers || sellers.length === 0) return null;

  // Calculate the "Score" for each seller
  const rankedSellers = sellers.map((seller) => {
    const soldItems = seller.products.filter((p: any) => p.is_sold).length;
    const totalReviews = seller.reviews.length;
    const avgRating = totalReviews > 0 
      ? seller.reviews.reduce((acc: number, curr: any) => acc + curr.rating, 0) / totalReviews 
      : 0;
    
    // Score formula: (Items Sold * 10) + (Avg Rating * 5)
    const score = (soldItems * 10) + (avgRating * 5);

    return {
      ...seller,
      soldItems,
      totalReviews,
      avgRating: avgRating.toFixed(1),
      score
    };
  })
  .sort((a, b) => b.score - a.score) // Sort highest score first
  .slice(0, 3); // Keep only the top 3

  if (rankedSellers.length === 0) return null;

  return (
    <div className="mb-10 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-[2rem] p-6 sm:p-8 shadow-xl text-white relative overflow-hidden">
      
      {/* Decorative background */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500 rounded-full mix-blend-screen filter blur-3xl opacity-20"></div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-amber-400 p-2 rounded-xl">
            <Trophy className="w-6 h-6 text-amber-950" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Top Sellers</h2>
            <p className="text-indigo-200 text-sm">The most trusted students on campus.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {rankedSellers.map((seller, index) => (
            <Link 
              key={seller.id}
              href={`/seller/${seller.id}`}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 p-4 rounded-2xl transition-all group"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/50">
                    {seller.avatar_url ? (
                      <img src={seller.avatar_url} alt="Seller" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-indigo-500 flex items-center justify-center font-bold">
                        {seller.full_name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  {/* Rank Badge */}
                  <span className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-md ${
                    index === 0 ? "bg-amber-400 text-amber-950" : 
                    index === 1 ? "bg-slate-300 text-slate-900" : 
                    "bg-amber-700 text-white"
                  }`}>
                    #{index + 1}
                  </span>
                </div>
                <div className="truncate">
                  <p className="font-bold truncate group-hover:text-amber-300 transition-colors">{seller.full_name}</p>
                  <p className="text-xs text-indigo-200 truncate">{seller.institution}</p>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm bg-black/20 p-2 rounded-xl">
                <div className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {seller.avgRating}
                </div>
                <div className="text-indigo-200 font-medium">
                  {seller.soldItems} Sold
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}