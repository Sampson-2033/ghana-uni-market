import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "sonner";
import WhatsAppGroup from "@/components/WhatsAppGroup";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased font-sans">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
                    {children}
          
          <WhatsAppGroup /> {/* <-- ADD THIS LINE */}
          
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}