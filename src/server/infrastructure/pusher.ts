import Pusher from 'pusher';

export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID || '',
  key: process.env.NEXT_PUBLIC_PUSHER_KEY || '',
  secret: process.env.PUSHER_SECRET || '',
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap1',
  useTLS: true,
});

export async function triggerRealtimeEvent(
  channel: string,
  event: string,
  payload: Record<string, unknown>
): Promise<void> {
  if (!process.env.PUSHER_APP_ID) return;
  await pusherServer.trigger(channel, event, payload);
}
