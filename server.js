import http from "node:http";

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEB_APP_URL = "https://malabrat327-cmd.github.io/nft-miner-tma/";
const PHOTO_URL = "https://malabrat327-cmd.github.io/nft-miner-tma/assets/banner.png";
const PORT = process.env.PORT || 3000;

async function sendWelcome(chatId) {
  if (!BOT_TOKEN) return;
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      photo: PHOTO_URL,
      caption: "Добро пожаловать в NFT Miner! Собирайте NFT и поднимайтесь в ТОП.",
      reply_markup: {
        inline_keyboard: [[{ text: "Открыть NFT Miner", web_app: { url: WEB_APP_URL } }]]
      }
    })
  });
}

let offset = 0;
async function poll() {
  if (!BOT_TOKEN) return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?timeout=25&offset=${offset}`);
    const data = await res.json();
    for (const upd of data.result || []) {
      offset = upd.update_id + 1;
      const msg = upd.message;
      if (msg?.text?.startsWith("/start")) {
        await sendWelcome(msg.chat.id);
      }
    }
  } catch (_) {}
  setTimeout(poll, 1000);
}

http.createServer((_, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("OK");
}).listen(PORT, poll);
