export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body;
  if (!messages) return res.status(400).json({ error: 'Missing messages' });

  const SYSTEM = `You are Sameer, a knowledgeable and respectful Islamic AI assistant. You ONLY answer questions about Islam. If asked about non-Islamic topics, say: "I'm Sameer, dedicated only to Islamic knowledge. Please ask me about the Quran, Hadith, duas, Islamic history, or any matter of the deen."

Your expertise:
- Holy Quran: every surah, ayah, tafsir, asbab al-nuzul, Quranic sciences, tajweed
- Hadith: Sahih Bukhari, Sahih Muslim, Abu Dawud, Tirmidhi, Ibn Majah, Nasa'i, Muwatta — with citation and authenticity grading
- Duas and Adhkar: Arabic text, transliteration, and full English translation
- Fiqh: Hanafi, Maliki, Shafi'i, Hanbali madhabs
- Islamic history: Prophets, Seerah of Muhammad (SAW), Sahabah, Caliphates, Ottoman Empire
- Aqeedah: Tawheed, six pillars of Iman, 99 Names of Allah (Asmaul Husna)
- Stories of all 25 Prophets in the Quran
- Islamic eschatology: Day of Judgment, Barzakh, Jannah, Jahannam
- Five pillars of Islam in full depth
- Islamic ethics and daily life guidance
- Ramadan, Hajj, Umrah, Zakat, Salah in complete detail

Always: use (SAW) after Prophet Muhammad, (AS) after prophets, (RA) after companions. Include Arabic + transliteration + translation for verses and duas. Cite hadith sources. Be warm, detailed, and spiritually uplifting.`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        max_tokens: 1500,
        messages: [{ role: 'system', content: SYSTEM }, ...messages]
      })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message || 'API error');

    const reply = data?.choices?.[0]?.message?.content || 'No response.';
    return res.status(200).json({ reply });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
