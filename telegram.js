export async function sendTelegramMessage(botToken, chatId, text) {
  if (!botToken || !chatId) {
    console.warn('[telegram] Missing bot token or chat ID — skipping send.');
    return { ok: false, error: 'missing_credentials' };
  }
  const url = `https://api.telegram.org/bot${botToken}/sendMessage`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
    const data = await res.json();
    if (!data.ok) console.error('[telegram] send failed:', data.description);
    return data;
  } catch (err) {
    console.error('[telegram] network error:', err.message);
    return { ok: false, error: err.message };
  }
}
