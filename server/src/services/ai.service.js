/**
 * Service communicating with Google Gemini API using Node native fetch.
 */
const generateSubmissionDraft = async (idea, theme) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Gemini API key is not configured on the server');
  }

  const promptText = `
You are an expert developer and technical copywriter. 
Based on the project concept and theme details below, write a professional, high-quality hackathon project submission document in clean Markdown.

Project Concept: ${idea}
Hackathon Theme: ${theme || 'General Hackathon'}

The document must include:
1. **Catchy Title**
2. **Problem Statement**: The specific real-world problem being solved.
3. **Proposed Solution**: A technical breakdown of the proposed architecture.
4. **Key Features**: A bulleted list of 3-4 core features.
5. **Technology Stack**: Recommended frontend, backend, database, and third-party APIs.
6. **Future Expansion**: 2-3 future roadmap enhancements.

Return ONLY the formatted Markdown document. Do not include any introductory remarks, conversational text, or Markdown code blocks wrapper (like \`\`\`markdown).
`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: promptText }]
      }]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Gemini API error (Status ${response.status}): ${errorBody}`);
  }

  const result = await response.json();
  const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!generatedText) {
    throw new Error('Gemini returned an empty response candidates block');
  }

  return generatedText.trim();
};

module.exports = {
  generateSubmissionDraft
};
