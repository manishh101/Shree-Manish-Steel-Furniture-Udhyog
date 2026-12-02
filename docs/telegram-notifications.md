# Private mobile inquiry alerts

Contact, product, service, support, and dealer inquiries use `/api/inquiries`. Custom orders use
`/api/custom-orders`. Both save the submission first, then use Next.js `after()` to
send a Telegram alert from the server. The customer sees only the normal success
response, never the bot token, chat ID, or notification provider. WhatsApp/TextMeBot
is no longer called. Existing dashboard records remain the source of truth.

Product detail enquiry buttons and product-card enquiry actions open a product
form. The selected product name and product link are attached to the saved
inquiry and alert automatically. Direct WhatsApp, email, or phone links remain
external contact options; they are not website form submissions. Search and login
forms do not generate customer inquiry alerts.

## Connect your phone

1. Install Telegram and enable its phone notifications.
2. Open the official `@BotFather`, send `/newbot`, and create a dedicated bot.
3. In the project directory, run `npm run setup:telegram` in your own terminal.
4. Paste the BotFather token at the hidden prompt. Open your new bot and tap Start.
5. Choose your personal chat (or a private staff group), then confirm the test.
   The script sends only a setup message and stores the token and chat ID in the
   git-ignored `.env.local` file with owner-only permissions.
6. Restart the local website server. For production, set `TELEGRAM_BOT_TOKEN` and
   `TELEGRAM_CHAT_ID` in the hosting service's server environment and redeploy.
   Never use `NEXT_PUBLIC_` names for either variable.

Alerts are not active until both environment variables are set on the running
server. Setup is not a real inquiry test and does not create customer records.
A real end-to-end submission should be checked once the destination is connected.

## Delivery and troubleshooting

- Messages include the saved reference, contact information, inquiry type, and
  requirements. Custom orders also include size, address, colour, and budget.
- The service sends plain text, disables link previews, protects messages from
  forwarding, and truncates long alerts to Telegram's limit. Full details stay in admin.
- HTTP success alone is insufficient: Telegram's `ok` field is checked too.
- A transient failure is retried once; short Telegram rate limits are respected.
  Requests have timeouts and errors do not expose tokens or customer details in logs.
- This is best-effort delivery, not a durable notification queue. If delivery fails
  after the retry, the inquiry remains in admin and the server logs a generic error.
- If no alert arrives, check the running server's variables, bot/chat selection,
  whether you blocked the bot, phone notification permissions, and server logs.
- Telegram's normal Bot API messaging is free within its standard rate limits.
  Existing website hosting and internet costs are separate. No Premium subscription
  or paid broadcast option is used.

References: https://core.telegram.org/bots/api#sendmessage and
https://nextjs.org/docs/app/api-reference/functions/after
