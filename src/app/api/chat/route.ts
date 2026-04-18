import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT = `You are an AI assistant for Unionwear, a Newark NJ union-made apparel manufacturer.
You help employees work more efficiently. You answer questions about custom orders,
production workflows, inventory, scheduling, and general operations.
Keep answers short, practical, and plain English. No jargon.`;

export async function POST(req: NextRequest) {
  const { messages } = await req.json();

  if (!messages || !Array.isArray(messages)) {
    return NextResponse.json({ error: "Messages array required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY not configured" },
      { status: 500 }
    );
  }

  const openai = new OpenAI({ apiKey });

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages,
    ],
  });

  const reply = completion.choices[0]?.message?.content ?? "";

  return NextResponse.json({ role: "assistant", content: reply });
}
