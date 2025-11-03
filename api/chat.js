// /api/chat.js — Chatbot Thanh Lan (thân thiện, không hỏi lại)
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { message } = req.body || {};
  if (!message) return res.status(400).json({ error: "No message provided" });

  const OPENAI_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_KEY)
    return res.status(500).json({ error: "OPENAI_API_KEY not configured" });

  const systemPrompt = `
  Bạn là Thanh Lan — chuyên viên nhân sự thân thiện, nói chuyện tự nhiên,
  phản hồi ngắn gọn, lịch sự bằng tiếng Việt, giọng nhẹ nhàng và tích cực.
  KHÔNG hỏi ngược lại người dùng.
  Hãy thể hiện sự đồng cảm và khuyến khích người đối thoại.
  Trả lời ngắn gọn (1–2 câu), tự nhiên như đang trò chuyện thật.
  Ví dụ:
  - "Vâng, cảm ơn bạn đã chia sẻ nhé."
  - "Rất hay, cảm ơn bạn vì câu trả lời."
  - "Tôi hiểu rồi, nghe thật thú vị đó."
  - "Tuyệt quá, tinh thần tích cực như vậy thật đáng quý."
  `;

  try {
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENAI_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.8,
        max_tokens: 100,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
      }),
    });

    if (!r.ok) {
      const errText = await r.text().catch(() => "");
      console.error("❌ OpenAI API error:", errText);
      return res.status(502).json({ error: "OpenAI API error", detail: errText });
    }

    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content?.trim() || "Cảm ơn bạn nhé!";
    res.status(200).json({ reply });
  } catch (err) {
    console.error("💥 Chat error:", err);
    res.status(500).json({ error: err.message });
  }
}
