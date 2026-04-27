import { NextResponse } from 'next/server';
import { fetchAdAccounts } from '@/lib/meta-api';
import { DEMO_MODE, MOCK_ACCOUNTS } from '@/lib/mock-data';

export async function GET() {
  if (DEMO_MODE) {
    return NextResponse.json({ accounts: MOCK_ACCOUNTS, demo: true });
  }

  try {
    const accounts = await fetchAdAccounts();
    return NextResponse.json({ accounts });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
