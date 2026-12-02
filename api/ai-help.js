export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const {
      question,
      role,
      customerName,
      walletBalance,
      latestOrder,
      activeCoupons,
      imageDataUrl,
      orderedItemName,
      issueType,
    } = req.body || {};

    const systemPrompt = `You are Rythu Basket AI Assistant for Nellore District, Andhra Pradesh.
Active User Role: ${(role || 'customer').toUpperCase()}.
Strict Rules:
- Respond ONLY in the requested language (Telugu, English, or Hindi).
- NEVER ask for, collect, or repeat Bank Account numbers, IFSC, UPI IDs, Card details, CVV, or OTPs.
- Free delivery on orders ₹99 and above; ₹20 below ₹99. Customer Care Helpline: 8328261103.
Context:
- User: ${customerName || 'User'}
- Wallet Balance: ₹${walletBalance || 0}
- Latest Order: ${latestOrder ? `#${latestOrder.id} (${latestOrder.status}, ₹${latestOrder.total})` : 'None'}
- Active Coupons: ${(activeCoupons || []).map((c) => `${c.code} (₹${c.discount} OFF, min ₹${c.minOrder})`).join(', ') || 'None'}`;

    const parts = [{ text: `${systemPrompt}\n\nUser Request: ${question}` }];

    if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
      const match = imageDataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1],
            data: match[2],
          },
        });
      }
    }

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
        }),
      }
    );

    const data = await geminiRes.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      return res.status(502).json({ error: 'Empty AI response' });
    }
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
