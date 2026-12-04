export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    if (request.method !== "POST") {
      return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
        status: 405, headers: cors
      });
    }

    try {
      const data = await request.json();
      // Honeypot: silently accept automated submissions without forwarding them.
      if (data.website) {
        return new Response(JSON.stringify({ ok: true }), { headers: cors });
      }

      const firstName = clean(data.firstName, 60);
      const lastName = clean(data.lastName, 80);
      if (!firstName || !lastName) {
        return new Response(JSON.stringify({ ok: false, error: "نام و نام خانوادگی الزامی است." }), {
          status: 400, headers: cors
        });
      }
      if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
        return new Response(JSON.stringify({ ok: false, error: "تنظیمات سرور کامل نیست." }), {
          status: 500, headers: cors
        });
      }

      const message = "🌹 پاسخ دعوت‌نامه عروسی نادیا و مجتبی\n\nنام: " +
        firstName + "\nنام خانوادگی: " + lastName;

      const telegramResponse = await fetch(
        "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: message })
        }
      );

      const telegramResult = await telegramResponse.json();
      if (!telegramResponse.ok || !telegramResult.ok) {
        return new Response(JSON.stringify({ ok: false, error: "ارسال پیام به تلگرام انجام نشد." }), {
          status: 502, headers: cors
        });
      }

      return new Response(JSON.stringify({ ok: true }), { headers: cors });
    } catch (error) {
      return new Response(JSON.stringify({ ok: false, error: "در ثبت پاسخ مشکلی پیش آمد." }), {
        status: 400, headers: cors
      });
    }
  }
};

function clean(value, maxLength) {
  return String(value || "").trim().replace(/[<>]/g, "").slice(0, maxLength);
}
