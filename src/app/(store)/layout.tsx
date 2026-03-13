import MainLayout from "@/components/layout/MainLayout";
import ChatbotWidget from "@/components/chatbot/ChatbotWidget";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <MainLayout>
      {children}
      <ChatbotWidget />
    </MainLayout>
  );
}
