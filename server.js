import fs from "node:fs";
import http from "node:http";
import path from "node:path";

const BOT_TOKEN = process.env.BOT_TOKEN;
const WEB_APP_URL = "https://malabrat327-cmd.github.io/nft-miner-tma/";
const BANNER_VERSION = process.env.BANNER_VERSION || "20261227_3";
const PHOTO_URL = `https://malabrat327-cmd.github.io/nft-miner-tma/assets/banner.png?v=${encodeURIComponent(BANNER_VERSION)}`;
const LOCAL_BANNER_PATH = path.resolve("assets/banner.png");
const PORT = process.env.PORT || 3000;

const TONCONNECT_MANIFEST = {
  url: "https://malabrat327-cmd.github.io/nft-miner-tma/",
  name: "NFT Miner",
  iconUrl: "https://malabrat327-cmd.github.io/nft-miner-tma/assets/icons/lager.png"
};

async function sendWelcome(chatId) {
  if (!BOT_TOKEN) return;

  const caption = "Добро пожаловать в NFT Miner! Собирайте NFT и поднимайтесь в ТОП.";
  const replyMarkup = JSON.stringify({
    inline_keyboard: [[{ text: "Открыть NFT Miner", web_app: { url: WEB_APP_URL } }]]
  });

  if (fs.existsSync(LOCAL_BANNER_PATH)) {
    const form = new FormData();
    const buffer = await fs.promises.readFile(LOCAL_BANNER_PATH);
    form.append("chat_id", String(chatId));
    form.append("photo", new Blob([buffer], { type: "image/png" }), `banner_${BANNER_VERSION}.png`);
    form.append("caption", caption);
    form.append("reply_markup", replyMarkup);

    const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
      method: "POST",
      body: form
    });
    if (res.ok) return;
  }

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      photo: PHOTO_URL,
      caption,
      reply_markup: JSON.parse(replyMarkup)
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

http.createServer((req, res) => {
  const pathname = (req.url || "/").split("?")[0];

  if (pathname === "/tonconnect-manifest.json") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Cache-Control": "no-cache"
    });
    if (req.method === "OPTIONS") {
      res.end();
      return;
    }
    res.end(JSON.stringify(TONCONNECT_MANIFEST));
    return;
  }

  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("OK");
}).listen(PORT, poll);
