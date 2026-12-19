import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('shopqr_session')?.value;
  if (!raw) {
    return NextResponse.json({ user: null });
  }

  try {
    const user = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}
