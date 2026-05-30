import { createDraftChatbot } from "@/lib/actions/chatbot";

export default async function NewChatbotPage() {
  await createDraftChatbot();
  return (
    <div className="flex items-center justify-center py-24">
      <p className="text-muted-foreground">Creating your chatbot...</p>
    </div>
  );
}
