import { NextRequest, NextResponse } from 'next/server';
import { initializeSocket } from '@/lib/socket';

export async function GET(request: NextRequest) {
  // Socket.io will be initialized when the server starts
  // This endpoint is just for the client to know the socket path exists
  return NextResponse.json({ message: 'Socket.io endpoint ready' });
}

export async function POST(request: NextRequest) {
  // Handle socket.io connection upgrade if needed
  return NextResponse.json({ message: 'Socket.io POST handler' });
}
