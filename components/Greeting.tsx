"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Calendar } from "lucide-react";

export default function Greeting() {
  const [firstName, setFirstName] = useState<string>("");
  const [greeting, setGreeting] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  useEffect(() => {
    // 1. Get the current time and date
    const now = new Date();
    const hour = now.getHours();
    
    // Set Greeting based on time
    if (hour < 12) setGreeting("Good Morning");
    else if (hour < 18) setGreeting("Good Afternoon");
    else setGreeting("Good Evening");

    // Set the Date (e.g., "Friday, 29th November 2026")
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    };
    setCurrentDate(now.toLocaleDateString("en-GB", options));

    // 2. Fetch the user's name
    const fetchUser = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single();
          
        if (profile?.full_name) {
          setFirstName(profile.full_name.split(" ")[0]); 
        } else {
          setFirstName("Student");
        }
      }
    };

    fetchUser();
  }, []);

  // Don't render until data is ready to prevent flashing
  if (!greeting || !firstName) return null;

  return (
    <div className="mb-8">
      <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
        {greeting}, <span className="text-indigo-600 dark:text-indigo-400">{firstName}</span>! 👋
      </h2>
      
      <div className="flex items-center gap-2 mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">
        <Calendar className="w-4 h-4 text-indigo-500" />
        <p>{currentDate}</p>
      </div>
    </div>
  );
}