# Technical Approach (200 words)

## Architecture
Single-page React app with client-side voice recognition via Web Speech API (no API key). NLP uses regex-based pattern matching for add/remove/search intents, supporting varied phrases. Data persists in localStorage by default; Firebase Firestore is optional for cloud sync.

## Design Decisions
- **Web Speech API**: Free, browser-native, supports multiple languages. Chrome/Edge recommended.
- **Regex NLP**: Lightweight, offline, covers common phrases. Can be swapped for an LLM later if needed.
- **localStorage first**: Works without backend or keys. Firebase added as optional enhancement.
- **Categories & substitutes**: Predefined mappings for dairy, produce, etc., and common substitutes (e.g., almond milk for milk).

## Features Delivered
1. Voice add/remove with quantity parsing  
2. Multilingual voice (EN, HI, ES, FR, DE)  
3. Smart suggestions (history-based, seasonal, substitutes)  
4. Auto-categorization and quantity management  
5. Voice search with price filtering  
6. Minimalist mobile-friendly UI with real-time feedback  

## Future Improvements
- LLM-based NLP for complex queries  
- Real product search API  
- User authentication for per-user lists  
