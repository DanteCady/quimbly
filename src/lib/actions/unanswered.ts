"use server";

import { revalidatePath } from "next/cache";
import { getAuthUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";

export async function convertToFaq(
  questionId: string,
  chatbotId: string,
  answer: string
) {
  const user = await getAuthUser();
  if (!user) throw new Error("Unauthorized");

  const supabase = await createClient();
  const { data: question } = await supabase
    .from("unanswered_questions")
    .select("*")
    .eq("id", questionId)
    .eq("user_id", user.id)
    .single();

  if (!question) throw new Error("Question not found");
  if (question.chatbot_id !== chatbotId) {
    throw new Error("Question does not belong to this chatbot");
  }

  const { data: faq } = await supabase
    .from("chatbot_faq_items")
    .insert({
      chatbot_id: chatbotId,
      user_id: user.id,
      question: question.question,
      answer,
    })
    .select("id")
    .single();

  await supabase
    .from("unanswered_questions")
    .update({ resolved: true, faq_item_id: faq?.id })
    .eq("id", questionId);

  revalidatePath("/dashboard/unanswered");
  revalidatePath(`/dashboard/chatbots/${chatbotId}/builder`);
}

export async function dismissQuestion(questionId: string) {
  const user = await getAuthUser();
  if (!user) throw new Error("Unauthorized");

  const supabase = await createClient();
  await supabase
    .from("unanswered_questions")
    .update({ resolved: true })
    .eq("id", questionId)
    .eq("user_id", user.id);

  revalidatePath("/dashboard/unanswered");
}
