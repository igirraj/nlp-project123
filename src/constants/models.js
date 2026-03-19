import {
  AlignLeft,
  BarChart3,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react'

export const MODEL_TYPES = {
  CHAT: 'chat',
  SENTIMENT: 'sentiment',
  SUMMARY: 'summary',
  SPAM: 'spam',
}

export const MODEL_ORDER = [
  MODEL_TYPES.CHAT,
  MODEL_TYPES.SENTIMENT,
  MODEL_TYPES.SUMMARY,
  MODEL_TYPES.SPAM,
]

export const TOOL_MODELS = [
  MODEL_TYPES.SENTIMENT,
  MODEL_TYPES.SUMMARY,
  MODEL_TYPES.SPAM,
]

export const MODEL_META = {
  [MODEL_TYPES.CHAT]: {
    title: 'AI Chatbot',
    shortTitle: 'Chat',
    description: 'Conversational assistant for your writing and workflows.',
    icon: MessageSquare,
    badge: 'General Purpose',
    badgeColor: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/20',
    points: [
      'Ask questions in plain English and get instant answers',
      'Great for drafting emails, essays, and creative ideas',
      'Remembers full context within the conversation',
      'Supports voice input for hands-free interaction',
    ],
  },
  [MODEL_TYPES.SENTIMENT]: {
    title: 'Sentiment Analysis',
    shortTitle: 'Sentiment',
    description: 'Classify tone and emotional polarity in seconds.',
    icon: BarChart3,
    badge: 'NLP Tool',
    badgeColor: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/20',
    points: [
      'Detects positive, negative, or neutral tone instantly',
      'Works on customer reviews, feedback, and social posts',
      'Returns a confidence score with every classification',
      'Helps teams monitor brand sentiment at scale',
    ],
  },
  [MODEL_TYPES.SUMMARY]: {
    title: 'Text Summarizer',
    shortTitle: 'Summary',
    description: 'Condense long passages into actionable highlights.',
    icon: AlignLeft,
    badge: 'NLP Tool',
    badgeColor: 'text-amber-300 bg-amber-500/10 border-amber-500/20',
    points: [
      'Reduces long articles and reports to key takeaways',
      'Ideal for research papers, transcripts, and documents',
      'Preserves core meaning while cutting 80%+ of length',
      'Export summaries as PDF or plain text instantly',
    ],
  },
  [MODEL_TYPES.SPAM]: {
    title: 'Spam Detection',
    shortTitle: 'Spam',
    description: 'Spot suspicious and unwanted content fast.',
    icon: ShieldCheck,
    badge: 'NLP Tool',
    badgeColor: 'text-rose-300 bg-rose-500/10 border-rose-500/20',
    points: [
      'Flags promotional and urgency-trigger language patterns',
      'Works on emails, messages, and ad copy',
      'Returns a spam likelihood score: Low / Medium / High',
      'Helps protect inboxes and filter unwanted content',
    ],
  },
}
