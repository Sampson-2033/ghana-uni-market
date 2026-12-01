import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { Search, ShieldCheck, ShieldAlert, BadgeCheck, Store } from "lucide-react";

async function UsersList({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.email !== "sampsonantwi96@gmail.com") {
    redirect("/auth/login");
  }

  const params = await searchParams;
  const searchQuery = params.q || "";

  let query = supabase.from("profiles").select("*").order("created_at", { ascending: false });

  if (searchQuery) {
    query = query.or(`full_name.ilike.%${searchQuery}%,student_id.ilike.%${searchQuery}%,institution.ilike.%${searchQuery}%`);
  }

  const { data: users } = await query;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
      {!users || users.length === 0 ? (
        <p className="p-6 text-center text-slate-500">No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-bold">Name / School</th>
                <th className="px-6 py-4 font-bold">Student ID</th>
                <th className="px-6 py-4 font-bold">Role</th>
                <th className="px-6 py-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 dark:text-white">{u.full_name || "No Name"}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{u.institution || "No School"}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">
                    {u.student_id || "N/A"}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                      u.role === 'seller' 
                        ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                        : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}>
                      {u.role === 'seller' ? <Store className="w-3 h-3" /> : null}
                      {u.role === 'seller' ? "Seller" : "Buyer"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {u.is_verified ? (
                      <span className="inline-flex items-center gap-1 text-green-600 dark:text-green-400 font-bold text-xs">
                        <ShieldCheck className="w-4 h-4" /> Verified
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-xs">
                        <ShieldAlert className="w-4 h-4" /> Pending
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminUsersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
          <div>
            <Link href="/admin" className="text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:underline mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">User Directory</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Search and view all registered students.</p>
          </div>

          <form className="relative w-full md:w-96">
            <input 
              type="text" 
              name="q"
              defaultValue={searchParams.toString() ? undefined : ""}
              placeholder="Search by name, ID, or school..." 
              className="w-full pl-10 pr-4 py-3 rounded-2xl border-none shadow-sm ring-1 ring-slate-200 dark:ring-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3 top-3.5" />
          </form>
        </div>

        <Suspense fallback={<p className="text-center text-slate-500 animate-pulse">Loading users...</p>}>
          <UsersList searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}