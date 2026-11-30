import WhatsAppGroup from "@/components/WhatsAppGroup";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#f4f7fb] dark:bg-slate-950 transition-colors relative">
      {children}
      <WhatsAppGroup />
    </div>
  );
}