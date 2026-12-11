"use client";

import { MessageCircle, X } from "lucide-react";
import { useState } from "react";

export default function WhatsAppGroup() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce-slow">
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4 max-w-xs flex items-center gap-4 group">
        
        {/* Close Button */}
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute -top-2 -right-2 bg-slate-200 dark:bg-slate-700 text-slate-500 rounded-full p-1 hover:bg-red-100 hover:text-red-500 transition-colors"
        >
          <X className="w-3 h-3" />
        </button>

        {/* Icon */}
        <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full flex-shrink-0">
          <MessageCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
        </div>

        {/* Text & Link */}
        <div>
          <p className="text-sm font-bold text-slate-900 dark:text-white">Join our WhatsApp Group</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">For daily campus updates!</p>
          <a 
            href="https://chat.whatsapp.com/FDfkcPYcBZi9vpjAdgykC7?s=cl&p=a&iam=2" 
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-green-500 hover:bg-green-600 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
          >
            Join Now
          </a>
        </div>
      </div>
    </div>
  );
}