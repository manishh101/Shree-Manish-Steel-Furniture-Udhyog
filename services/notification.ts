/** Server-side Telegram alerts. Never import this service into client components. */
export interface InquiryAlert {
  kind?: 'inquiry' | 'custom-order';
  id: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  category?: string;
  details?: Record<string, string | undefined>;
}

export function formatInquiryAlert(data: InquiryAlert): string {
  const title = data.kind === 'custom-order'
    ? 'New custom order'
    : data.category === 'business' && data.message.startsWith('DEALERSHIP ENQUIRY')
      ? 'New dealer application' : data.category === 'product' ? 'New product inquiry' : 'New website inquiry';
  const text = [
    `MANISH STEEL — ${title}`,
    `Reference: ${data.id}`,
    '',
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Email: ${data.email}`,
    `Subject: ${data.category || 'General inquiry'}`,
    ...Object.entries(data.details || {}).filter(([, value]) => value).map(([key, value]) => `${key}: ${value}`),
    '',
    'Message:',
    data.message,
  ].join('\n');
  // Telegram accepts up to 4096 characters. Keep the reference and contact details first.
  const characters = Array.from(text);
  return characters.length > 4096
    ? `${characters.slice(0, 4020).join('')}\n…Full details are saved in the website admin.` : text;
}

/** A failed alert must never turn a saved inquiry into a failed submission. */
export async function sendInquiryAlert(data: InquiryAlert): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    console.warn('[Notifications] Telegram is not configured; inquiry remains saved in admin.');
    return false;
  }

  const text = formatInquiryAlert(data);
  for (let attempt = 0; attempt < 2; attempt++) {
    let retryDelay = 1000;
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          // Plain text prevents customer input from becoming Telegram markup.
          link_preview_options: { is_disabled: true },
          protect_content: true,
        }),
        cache: 'no-store',
        signal: AbortSignal.timeout(5000),
      });
      const result = await response.json();
      if (response.ok && result.ok === true) return true;
      const code = result.error_code || response.status;
      // Retry transient failures only; do not repeat invalid-token or blocked-chat requests.
      if (code === 429) {
        const seconds = Number(result.parameters?.retry_after);
        if (!Number.isFinite(seconds) || seconds > 3 || seconds < 0) break;
        retryDelay = Math.max(1000, seconds * 1000);
      } else if (code < 500) {
        break;
      }
    } catch {
      // Never log fetch errors: they may contain the bot token or submitted details.
    }
    if (attempt === 0) await new Promise(resolve => setTimeout(resolve, retryDelay));
  }
  console.error('[Notifications] Telegram delivery failed; inquiry remains saved in admin.');
  return false;
}
