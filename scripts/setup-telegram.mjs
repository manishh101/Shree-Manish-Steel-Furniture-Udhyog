import { createInterface } from 'node:readline/promises';
import { Writable } from 'node:stream';
import { readFile, writeFile, chmod } from 'node:fs/promises';

async function ask(prompt, hidden = false) {
  const output = hidden ? new Writable({ write(_chunk, _encoding, done) { done(); } }) : process.stdout;
  const input = createInterface({ input: process.stdin, output, terminal: true });
  try {
    if (hidden) process.stdout.write(prompt);
    return (await input.question(hidden ? '' : prompt)).trim();
  } finally {
    input.close();
    if (hidden) process.stdout.write('\n');
  }
}

async function setup() {
  if (!process.stdin.isTTY) throw new Error('Run this command in an interactive terminal.');
  console.log('Private Telegram alerts for Manish Steel. Use a dedicated bot created with @BotFather.');
  console.log('The token is hidden while you paste it and is saved only to .env.local.');
  const token = await ask('Bot token (hidden): ', true);
  if (!/^\d+:[A-Za-z0-9_-]+$/.test(token)) throw new Error('The bot token format is invalid.');
  const api = async (method, body = {}) => {
    let response;
    try {
      response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body), signal: AbortSignal.timeout(10000),
      });
    } catch { throw new Error('Cannot reach Telegram. Check your internet connection and try again.'); }
    const result = await response.json().catch(() => null);
    if (!response.ok || !result?.ok) throw new Error(`Telegram rejected ${method}. Check the bot token and chat permissions.`);
    return result.result;
  };
  const bot = await api('getMe');
  console.log(`Connected to @${bot.username}. Open this bot in Telegram and tap Start.`);
  const webhook = await api('getWebhookInfo');
  if (webhook.url) throw new Error('This bot already has a webhook. Use a new dedicated bot for this setup.');
  await ask('After tapping Start (or adding it to a private staff group and sending /start), press Enter: ');
  const updates = await api('getUpdates', { allowed_updates: ['message'], timeout: 0 });
  const chats = [...new Map(updates.filter(update => update.message?.chat && ['private', 'group', 'supergroup'].includes(update.message.chat.type))
    .map(update => [update.message.chat.id, update.message.chat])).values()];
  if (!chats.length) throw new Error('No chat found. Send /start to your bot, then run setup again.');
  chats.forEach((chat, index) => console.log(`${index + 1}. ${chat.title || [chat.first_name, chat.last_name].filter(Boolean).join(' ')} (${chat.type})`));
  const choice = await ask('Choose the chat number to receive website inquiries: ');
  const chat = chats[Number(choice) - 1];
  if (!/^\d+$/.test(choice) || !chat) throw new Error('Invalid chat selection. No settings changed.');
  const consent = await ask('Save this destination and send it a setup notification? [y/N]: ');
  if (consent.toLowerCase() !== 'y') { console.log('Cancelled. No settings changed.'); return; }
  // Verify delivery before replacing any existing configuration. No customer data is sent.
  await api('sendMessage', { chat_id: String(chat.id), text: 'Manish Steel: Telegram connection verified. Website alerts will start after the server is restarted with these settings.', protect_content: true });
  const file = new URL('../.env.local', import.meta.url);
  let env = await readFile(file, 'utf8').catch(error => { if (error.code === 'ENOENT') return ''; throw error; });
  for (const [key, value] of Object.entries({ TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: String(chat.id) })) {
    const line = `${key}=${value}`;
    const pattern = new RegExp(`^${key}=.*$`, 'm');
    env = pattern.test(env) ? env.replace(pattern, line) : `${env.replace(/\n?$/, '\n')}${line}\n`;
  }
  await writeFile(file, env, { mode: 0o600 });
  await chmod(file, 0o600);
  console.log('Saved securely to .env.local. Restart the local server to activate alerts.');
  console.log('For the live website, add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to its server environment and redeploy.');
  console.log('Keep Telegram notifications enabled. Never put the bot token into browser/client settings.');
}

setup().catch(error => { console.error(error.message); process.exitCode = 1; });
