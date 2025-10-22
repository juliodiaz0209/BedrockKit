import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    hasRegion: !!process.env.AWS_REGION,
    hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
    hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION,
    accessKeyPrefix: process.env.AWS_ACCESS_KEY_ID?.substring(0, 10),
  });
}
