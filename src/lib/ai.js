import Groq from 'groq-sdk'

// ── Groq client ────────────────────────────────────────────────────────────
// Note: Exposing the API key on the client side is generally not recommended for production,
// but we allow it here for the browser-based Vite app.
const groq = new Groq({ 
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true 
})

// You can use other models like 'mixtral-8x7b-32768' or 'llama3-8b-8192'
const MODEL_NAME = 'llama-3.3-70b-versatile' 

// ── Chat AI ──────────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are Lexora AI, a helpful and intelligent conversational assistant.
You help users with writing, research, brainstorming, coding, and general questions.
Keep answers concise, accurate, and well-formatted. Use markdown when helpful.
If the user specifies a language, respond in that language.`

/**
 * Send a chat message with conversation history to Groq.
 * @param {Array<{role: string, content: string}>} messages - conversation history
 * @param {string} language - language code (e.g. 'en', 'hi', 'es')
 * @returns {Promise<string>} assistant reply text
 */
export async function chatWithAI(messages, language = 'en') {
  try {
    const langNote = language !== 'en'
      ? `\nIMPORTANT: The user wants you to respond in ${language}. Please reply in that language.`
      : ''

    // Build Groq-compatible history 
    const conversationMessages = messages.filter(m => m.role === 'user' || m.role === 'assistant')
    
    const apiMessages = [
      { role: 'system', content: SYSTEM_PROMPT + langNote },
      ...conversationMessages
    ]

    if (apiMessages.length === 1) return 'Please send a message to start the conversation.'

    const chatCompletion = await groq.chat.completions.create({
      messages: apiMessages,
      model: MODEL_NAME,
      temperature: 0.7,
    })

    return chatCompletion.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('Lexora Chat AI error:', error)
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      return '⚠️ API key error. Please add your Groq API key to the .env file (VITE_GROQ_API_KEY).'
    }
    return `⚠️ AI service error: ${error.message || 'Unknown error'}. Please try again.`
  }
}

// ── Sentiment Analysis ───────────────────────────────────────────────────────

const SENTIMENT_PROMPT = `You are a sentiment analysis engine. Analyze the following text and return ONLY a structured response in this exact format:

Overall sentiment: [Positive/Negative/Neutral/Mixed] (confidence ~XX%)
Tone: [one-line description of the emotional tone]
Key signals: [comma-separated list of key words/phrases that influenced the result]
Summary: [one-line summary of why this sentiment was detected]

Be precise and analytical. Do not add any extra commentary.

Text to analyze:
`

/**
 * Analyze sentiment of the given text using Groq.
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function analyzeSentiment(text) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SENTIMENT_PROMPT },
        { role: 'user', content: text }
      ],
      model: MODEL_NAME,
      temperature: 0.2,
    })
    
    return chatCompletion.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('Sentiment analysis error:', error)
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      return '⚠️ API key error. Please add your Groq API key to the .env file (VITE_GROQ_API_KEY).'
    }
    return `⚠️ Sentiment analysis failed: ${error.message || 'Unknown error'}`
  }
}

// ── Text Summarizer ──────────────────────────────────────────────────────────

const SUMMARY_PROMPT = `You are an expert text summarizer. Summarize the following text concisely while preserving all key information, arguments, and conclusions. The summary should be:

- 2-4 sentences for short texts, 1-2 paragraphs for long texts
- Written in clear, professional language
- Capturing the main points and any critical details

Return ONLY the summary, with no preamble or labels.

Text to analyze:
`

/**
 * Summarize the given text using Groq.
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function summarizeText(text) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SUMMARY_PROMPT },
        { role: 'user', content: text }
      ],
      model: MODEL_NAME,
      temperature: 0.3,
    })
    
    return chatCompletion.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('Summarization error:', error)
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      return '⚠️ API key error. Please add your Groq API key to the .env file (VITE_GROQ_API_KEY).'
    }
    return `⚠️ Summarization failed: ${error.message || 'Unknown error'}`
  }
}

// ── Spam Detection ───────────────────────────────────────────────────────────

const SPAM_PROMPT = `You are a spam detection engine. Analyze the following text and return ONLY a structured response in this exact format:

Spam likelihood: [High/Medium/Low] (score: 0.XX)
Trigger patterns: [comma-separated list of suspicious patterns found, or "None detected"]
Category: [Promotional / Phishing / Scam / Urgency-bait / Legitimate]
Recommendation: [one-line action recommendation]

Be precise. Analyze language patterns, urgency cues, promotional language, suspicious links or claims.

Text to analyze:
`

/**
 * Detect spam in the given text using Groq.
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function detectSpam(text) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: SPAM_PROMPT },
        { role: 'user', content: text }
      ],
      model: MODEL_NAME,
      temperature: 0.1,
    })
    
    return chatCompletion.choices[0]?.message?.content || ''
  } catch (error) {
    console.error('Spam detection error:', error)
    if (error.message?.includes('API key') || error.message?.includes('401')) {
      return '⚠️ API key error. Please add your Groq API key to the .env file (VITE_GROQ_API_KEY).'
    }
    return `⚠️ Spam detection failed: ${error.message || 'Unknown error'}`
  }
}
