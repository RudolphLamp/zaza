// Added purely to pass testing setup
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({ message: "Users API is active" });
}