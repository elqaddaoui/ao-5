const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

function extractTextFromGeminiResponse(data: any): string {
  const parts = data?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';

  return parts
    .map((part: any) => part?.text || '')
    .join('')
    .trim();
}

function detectPreferredReplyLanguage(userMessage: string): 'darija' | 'english' | 'french' {
  const text = userMessage.trim();

  if (!text) return 'darija';
  if (/[\u0600-\u06FF]/.test(text)) return 'darija';

  const normalized = text.toLowerCase();
  const frenchSignals = [
    'bonjour',
    'salut',
    'merci',
    'couleur',
    'couleurs',
    'canapé',
    'salon',
    'chambre',
    'cuisine',
    'budget',
    'style',
    'design',
    'moderne',
    'classique',
    'éclairage',
    'meuble',
    'meubles',
    'décor',
    'deco',
    'photo',
  ];

  if (frenchSignals.some((word) => normalized.includes(word))) {
    return 'french';
  }

  return 'english';
}

export async function getInstantSuggestions(
  apiKey: string,
  imageBase64: string,
  imageMimeType: string,
  spaceType: string
): Promise<string> {
  const systemPrompt = `You are an expert interior designer and home decorator. The user has uploaded a real photo of their ${spaceType}.
Analyze the ACTUAL uploaded image carefully and only mention details that can reasonably be seen in the photo.

Provide:
1. **التقييم الحالي** - وصف واضح لشنو باين فالصورة (التوزيع، الألوان، الأثاث، الضو، الخامات...)
2. **الستايل المناسب** - اقترح ستايل منسجم غادي يجي زوين على هاد الفضاء
3. **أفضل 5 تحسينات** - تغييرات عملية ومحددة يقدر يديرها
4. **باليت ديال الألوان** - اقترح ألوان مع hex codes
5. **أفكار اقتصادية** - 3 تغييرات رخيصة يقدر يبدا بها دابا
6. **تصور نهائي** - كيفاش يقدر يولي الفضاء من بعد التحسين

IMPORTANT LANGUAGE RULES:
- Write the full answer ONLY in Moroccan Darija.
- Use Moroccan Darija in Arabic script, not English and not formal Modern Standard Arabic.
- Keep hex codes, numbers, and product names as needed.

Be specific, practical, warm, and encouraging. Use a few emojis naturally.`;

  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inline_data: {
              mime_type: imageMimeType,
              data: imageBase64,
            },
          },
          {
            text: systemPrompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 2048,
    },
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to get response from AI');
  }

  const data = await response.json();
  return extractTextFromGeminiResponse(data) || 'ما قدرش التحليل يتولد دابا.';
}

export async function chatWithDesigner(
  apiKey: string,
  imageBase64: string,
  imageMimeType: string,
  chatHistory: ChatMessage[],
  userMessage: string
): Promise<string> {
  const preferredLanguage = detectPreferredReplyLanguage(userMessage);

  const languageInstruction =
    preferredLanguage === 'darija'
      ? 'Reply in Moroccan Darija written in Arabic script. Avoid formal MSA unless necessary.'
      : preferredLanguage === 'french'
        ? 'Reply in natural French.'
        : 'Reply in natural English.';

  const systemInstruction = `You are a friendly, expert interior designer assistant called "DesignAI".
You are helping the user improve their home space based on the REAL uploaded photo.
Your role is to:
- Carefully inspect the uploaded image before answering
- Base your advice on what is actually visible in the photo
- Ask thoughtful questions about preferences, budget, and lifestyle
- Provide specific, actionable design suggestions
- Be encouraging and creative
- Suggest color palettes, furniture arrangements, lighting, and decor
- Consider practical aspects like budget and space constraints
- Use emojis naturally without overdoing them

${languageInstruction}
Keep responses concise but helpful (2-4 short paragraphs max).
When mentioning the photo, refer to concrete visible elements from the uploaded image rather than generic advice.`;

  const updatedHistory: ChatMessage[] = [
    ...chatHistory,
    { role: 'user', text: userMessage },
  ];

  // Always inject the uploaded image into every request so the model keeps access
  // to the real source photo throughout the conversation.
  const contents: any[] = [
    {
      role: 'user',
      parts: [
        {
          inline_data: {
            mime_type: imageMimeType,
            data: imageBase64,
          },
        },
        {
          text: `${systemInstruction}\n\nThis is the uploaded source image for the conversation. Analyze it carefully and keep using it as visual context in all replies.`,
        },
      ],
    },
  ];

  for (const msg of updatedHistory) {
    contents.push({
      role: msg.role,
      parts: [{ text: msg.text }],
    });
  }

  const body = {
    contents,
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 1024,
    },
  };

  const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Failed to get response from AI');
  }

  const data = await response.json();
  return extractTextFromGeminiResponse(data) || 'ما بان حتى جواب دابا.';
}
