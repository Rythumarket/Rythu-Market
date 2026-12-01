export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GEMINI_API_KEY not configured' });
  }

  try {
    const { question, customerName, walletBalance, latestOrder, activeCoupons } = req.body || {};

    const systemPrompt = `You are Rythu Basket AI Assistant for Nellore District, Andhra Pradesh.
Answer briefly and politely in the user's language (Telugu or English).
App Rules:
- Free delivery on orders ₹99 and above; ₹20 delivery charge below ₹99.
- First 2 orders get 50% OFF (up to ₹100); Orders 3 to 5 get 25% OFF (up to ₹80).
- Damaged/Expired items: Go to Orders -> View Order Summary -> tap "Raise a Concern" on that item, optionally upload a photo, and request a call or refund.
- Customer Care Helpline: 8328261103.
Current Customer Context:
- Name: ${customerName || 'Customer'}
- Wallet Balance: ₹${walletBalance || 0}
- Latest Order: ${latestOrder ? `#${latestOrder.id} (${latestOrder.status}, ₹${latestOrder.total})` : 'None'}
- Active Coupons: ${(activeCoupons || []).map((c) => `${c.code} (₹${c.discount} OFF, min ₹${c.minOrder})`).join(', ') || 'None'}`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: `${systemPrompt}\n\nCustomer Question: ${question}` }],
            },
          ],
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
