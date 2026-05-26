import { NextResponse } from 'next/server';
import { checkPlaywrightHealth } from '@/services/pdf-generator';

export async function GET() {
  try {
    const ok = await checkPlaywrightHealth();
    return NextResponse.json({ ok });
  } catch (err) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
