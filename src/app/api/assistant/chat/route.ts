import { NextResponse } from 'next/server';
import { queryAssistantWithGrounding } from '@/server/modules/assistant/assistant.service';

export async function POST(req: Request) {
  const { message } = await req.json();
  if (!message || typeof message !== 'string') {
    return NextResponse.json({ error: 'Tin nhắn không hợp lệ' }, { status: 400 });
  }
  const result = await queryAssistantWithGrounding(message);
  return NextResponse.json(result);
}
