import WhatsAppGroup from "@/components/WhatsAppGroup";
import SupportWidget from "@/components/SupportWidget";
import AiAssistant from "@/components/AiAssistant";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-slate-950 transition-colors relative">
      {children}
      <WhatsAppGroup />
      <SupportWidget />
      <AiAssistant />
    </div>
  );
}