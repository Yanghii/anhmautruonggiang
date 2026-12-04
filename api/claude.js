// Máy chủ nhỏ cho trang /phong-marketing: kiểm tra mật khẩu rồi gọi Claude bằng khoá API giữ bí mật.
// Đặt trong Vercel > Settings > Environment Variables:
//   ANTHROPIC_API_KEY = khoá API Anthropic (bắt đầu bằng sk-ant-)
//   APP_PASSWORD      = mật khẩu vào phòng marketing do anh/chị tự đặt
//   CLAUDE_MODEL      = (không bắt buộc) mặc định claude-sonnet-5-5
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Chỉ nhận POST' });
  const pass = req.headers['x-pass'] || '';
  if (!process.env.APP_PASSWORD || pass !== process.env.APP_PASSWORD) return res.status(401).json({ error: 'Sai mật khẩu' });
  if (!process.env.ANTHROPIC_API_KEY) return res.status(500).json({ error: 'Chưa cài khoá API trên Vercel' });
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const { prompt, json } = body;
  if (typeof prompt !== 'string' || !prompt || prompt.length > 80000) return res.status(400).json({ error: 'Yêu cầu không hợp lệ' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || 'claude-sonnet-5-5',
        max_tokens: 4000,
        messages: [{ role: 'user', content: prompt + (json ? '\n\nChỉ trả về một đối tượng JSON hợp lệ, không thêm chữ nào khác.' : '') }]
      })
    });
    const d = await r.json();
    if (!r.ok) return res.status(r.status === 429 ? 429 : 502).json({ error: (d.error && d.error.message) || 'Claude báo lỗi' });
    const text = (d.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    return res.status(200).json({ text });
  } catch (e) {
    return res.status(502).json({ error: 'Không gọi được Claude: ' + (e && e.message) });
  }
};
