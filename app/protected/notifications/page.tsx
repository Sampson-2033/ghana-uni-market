import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Navbar from "@/components/Navbar";
import { redirect } from "next/navigation";
import { Bell, CheckCircle2 } from "lucide-react";
import Link from "next/link";

async function NotificationsData() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login");

  // Mark all as read when opening the page
  await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id).eq("is_read", false);

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (!notifications || notifications.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
        <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No notifications</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">We'll let you know when something happens.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {notifications.map((notif) => (
        <Link href={notif.link} key={notif.id} className="block bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors shadow-sm">
          <div className="flex items-start gap-3">
            <div className="bg-indigo-100 dark:bg-indigo-900/30 p-2 rounded-full mt-1">
              <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">{notif.title}</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm mt-1">{notif.message}</p>
              <p className="text-xs text-slate-400 mt-2">{new Date(notif.created_at).toLocaleString()}</p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function NotificationsPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">Notifications</h1>
        <Suspense fallback={<p className="text-center text-slate-500 animate-pulse">Loading notifications...</p>}>
          <NotificationsData />
        </Suspense>
      </main>
    </div>
  );
}