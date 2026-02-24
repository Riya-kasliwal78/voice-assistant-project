import { useState, useEffect, useCallback } from 'react';
import { useVoiceRecognition } from './hooks/useVoiceRecognition';
import { useShoppingList } from './hooks/useShoppingList';
import { parseVoiceCommand } from './lib/nlpParser';
import { parseWithLLM, hasLLM, suggestClosestItem } from './lib/llmParser';
import { matchToDatabase, findMatchingListItem, findRelatedItems, getBestSuggestionFromRelated, GROCERY_CATALOG, getProductByName } from './lib/itemsDatabase';
import { CATEGORY_LABELS } from './lib/categories';
import './App.css';

function App() {
  const [feedback, setFeedback] = useState(null);
  const [language, setLanguage] = useState('en-US');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [textInput, setTextInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [suggestionBanner, setSuggestionBanner] = useState(null);
  const {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearList,
    getSuggestions,
    getSubstituteSuggestions,
  } = useShoppingList();
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition(language);

  const showFeedback = useCallback((msg, type = 'success') => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3000);
  }, []);

  const processCommand = useCallback(
    async (text) => {
      if (!text?.trim()) return;
      setProcessing(true);
      let parsed = null;
      if (hasLLM) {
        parsed = await parseWithLLM(text);
      }
      if (!parsed) {
        const regexParsed = parseVoiceCommand(text);
        parsed = {
          action: regexParsed.action,
          rawItem: regexParsed.rawItem,
          quantity: regexParsed.quantity || 1,
          maxPrice: regexParsed.maxPrice,
        };
      }
      if (parsed.action === 'add') {
        const raw = parsed.item || parsed.rawItem || '';
        const match = matchToDatabase(raw);
        if (match) {
          setSuggestionBanner(null);
          addItem(match.item, parsed.quantity || 1, match.product);
          showFeedback(`Added: ${match.item}${(parsed.quantity || 1) > 1 ? ` (×${parsed.quantity})` : ''}`);
        } else {
          const related = findRelatedItems(raw);
          let suggestedProduct = null;
          if (hasLLM) {
            const catalogNames = [...new Set(GROCERY_CATALOG.map((p) => p.name))];
            const llmSuggestion = await suggestClosestItem(raw, catalogNames);
            if (llmSuggestion) {
              suggestedProduct = getProductByName(llmSuggestion) || GROCERY_CATALOG.find((p) => p.name === llmSuggestion);
            }
          }
          if (!suggestedProduct && related.length > 0) {
            suggestedProduct = getBestSuggestionFromRelated(related, raw) || related[0];
          }
          if (suggestedProduct || related.length > 0) {
            const product = suggestedProduct || related[0];
            setSuggestionBanner({
              original: raw,
              suggested: product.name,
              product,
              relatedProducts: related.length > 0 ? related : [product],
              quantity: parsed.quantity || 1,
              onYes: () => {
                addItem(product.name, parsed.quantity || 1, product);
                showFeedback(`Added: ${product.name}`);
                setSuggestionBanner(null);
              },
              onNo: () => {
                const others = related.filter((p) => p.name !== product.name);
                if (others.length > 0) {
                  const next = others[0];
                  const rest = others.slice(1);
                  const makeNextBanner = (n, remaining) => ({
                    original: suggestionBanner.original,
                    suggested: n.name,
                    product: n,
                    relatedProducts: remaining.length > 0 ? remaining : [n],
                    quantity: suggestionBanner.quantity,
                    onYes: () => {
                      addItem(n.name, suggestionBanner.quantity, n);
                      showFeedback(`Added: ${n.name}`);
                      setSuggestionBanner(null);
                    },
                    onNo: () => {
                      if (remaining.length > 0) {
                        setSuggestionBanner(makeNextBanner(remaining[0], remaining.slice(1)));
                      } else {
                        setSuggestionBanner(null);
                      }
                    },
                  });
                  setSuggestionBanner(makeNextBanner(next, rest));
                } else {
                  setSuggestionBanner(null);
                }
              },
            });
          } else {
            showFeedback(`"${raw}" not found. Try browsing the catalog.`, 'error');
          }
        }
      } else if (parsed.action === 'remove') {
        const raw = parsed.item || parsed.rawItem || '';
        const match = matchToDatabase(raw);
        const canonical = match?.item || raw;
        const listItem = findMatchingListItem(items, raw, canonical);
        if (listItem) {
          removeItem(listItem.id);
          showFeedback(`Removed: ${listItem.name}`);
        } else {
          showFeedback(`"${raw}" not found on your list.`, 'error');
        }
      } else if (parsed.action === 'search') {
        const raw = parsed.item || parsed.rawItem || '';
        const match = matchToDatabase(raw);
        const term = match?.item || raw;
        setSearchQuery(term);
        showFeedback(`Searching for: ${term}${parsed.maxPrice ? ` under $${parsed.maxPrice}` : ''}`);
      } else if (parsed.action === 'list') {
        showFeedback(`You have ${items.length} items on your list`);
      } else if (parsed.action === 'unknown' || parsed.action === 'none') {
        const raw = parsed.item || parsed.rawItem || text;
        const match = matchToDatabase(raw);
        if (match) {
          setSuggestionBanner(null);
          addItem(match.item, 1, match.product);
          showFeedback(`Added: ${match.item}`);
        } else {
          const related = findRelatedItems(raw);
          let suggestedProduct = null;
          if (hasLLM) {
            const catalogNames = [...new Set(GROCERY_CATALOG.map((p) => p.name))];
            const llmSuggestion = await suggestClosestItem(raw, catalogNames);
            if (llmSuggestion) {
              suggestedProduct = getProductByName(llmSuggestion) || GROCERY_CATALOG.find((p) => p.name === llmSuggestion);
            }
          }
          if (!suggestedProduct && related.length > 0) {
            suggestedProduct = getBestSuggestionFromRelated(related, raw) || related[0];
          }
          if (suggestedProduct || related.length > 0) {
            const product = suggestedProduct || related[0];
            setSuggestionBanner({
              original: raw,
              suggested: product.name,
              product,
              relatedProducts: related.length > 0 ? related : [product],
              quantity: 1,
              onYes: () => {
                addItem(product.name, 1, product);
                showFeedback(`Added: ${product.name}`);
                setSuggestionBanner(null);
              },
              onNo: () => {
                const others = related.filter((p) => p.name !== product.name);
                if (others.length > 0) {
                  const next = others[0];
                  const rest = others.slice(1);
                  const makeNextBanner = (n, remaining) => ({
                    original: suggestionBanner.original,
                    suggested: n.name,
                    product: n,
                    relatedProducts: remaining.length > 0 ? remaining : [n],
                    quantity: 1,
                    onYes: () => {
                      addItem(n.name, 1, n);
                      showFeedback(`Added: ${n.name}`);
                      setSuggestionBanner(null);
                    },
                    onNo: () => {
                      if (remaining.length > 0) {
                        setSuggestionBanner(makeNextBanner(remaining[0], remaining.slice(1)));
                      } else {
                        setSuggestionBanner(null);
                      }
                    },
                  });
                  setSuggestionBanner(makeNextBanner(next, rest));
                } else {
                  setSuggestionBanner(null);
                }
              },
            });
          } else {
            showFeedback(`"${raw}" not found. Try browsing the catalog.`, 'error');
          }
        }
      }
      setProcessing(false);
    },
    [addItem, removeItem, items, showFeedback]
  );

  useEffect(() => {
    if (!transcript) return;
    processCommand(transcript);
    resetTranscript();
  }, [transcript, resetTranscript, processCommand]);

  const suggestions = getSuggestions();
  const flatSuggestions = [
    ...suggestions.lowStock,
    ...suggestions.seasonal,
    ...suggestions.onSale,
  ].slice(0, 5);

  const filteredItems = searchQuery
    ? items.filter((i) => i.name.includes(searchQuery.toLowerCase()))
    : items;

  const groupedItems = filteredItems.reduce((acc, item) => {
    const cat = item.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(item);
    return acc;
  }, {});

  const getItemPrice = (item) => item.price ?? getProductByName(item.name)?.price ?? 0;
  const listTotal = filteredItems.reduce(
    (sum, i) => sum + getItemPrice(i) * (i.quantity || 1),
    0
  );

  const catalogByCategory = GROCERY_CATALOG.reduce((acc, p) => {
    const cat = p.category || 'other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(p);
    return acc;
  }, {});

  const handleAddSuggestion = (itemName) => {
    const match = matchToDatabase(itemName);
    addItem(itemName, 1, match?.product);
    showFeedback(`Added: ${itemName}`);
    setShowSuggestions(false);
  };

  const handleAddSubstitute = (original, substitute) => {
    removeItem(original);
    const match = matchToDatabase(substitute);
    addItem(substitute, 1, match?.product);
    showFeedback(`Replaced with: ${substitute}`);
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    const text = textInput.trim();
    if (!text || processing) return;
    processCommand(text);
    setTextInput('');
  };

  const langs = [
    { code: 'en-US', label: 'English' },
    { code: 'hi-IN', label: 'हिन्दी' },
    { code: 'es-ES', label: 'Español' },
    { code: 'fr-FR', label: 'Français' },
    { code: 'de-DE', label: 'Deutsch' },
  ];

  return (
    <div className="app">
      <header className="header">
        <h1>Voice Shopping</h1>
        <p className="subtitle">
          Speak to add, remove, or search items {hasLLM && '(LLM enabled)'}
        </p>
        <div className="lang-select">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Select language"
          >
            {langs.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      {feedback && (
        <div className={`feedback ${feedback.type}`} role="status">
          {feedback.msg}
        </div>
      )}

      {error && (
        <div className="feedback error" role="alert">
          {error}
        </div>
      )}

      {suggestionBanner && (
        <div className="suggestion-banner">
          <p className="did-you-mean">
            Did you mean <strong>{suggestionBanner.suggested}</strong> instead of "{suggestionBanner.original}"?
          </p>
          <div className="suggestion-actions">
            <button className="suggestion-btn yes" onClick={suggestionBanner.onYes}>
              ✓ Yes
            </button>
            <button className="suggestion-btn no" onClick={suggestionBanner.onNo}>
              ✗ No
            </button>
          </div>
          <div className="related-products">
            <span className="related-label">Related products:</span>
            {suggestionBanner.relatedProducts.map((p) => (
              <button
                key={p.name}
                className="related-chip"
                onClick={() => {
                  addItem(p.name, suggestionBanner.quantity, p);
                  showFeedback(`Added: ${p.name}`);
                  setSuggestionBanner(null);
                }}
              >
                {p.name} ₹{p.price}/{p.unit}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="voice-section">
        <button
          className={`mic-btn ${isListening ? 'listening' : ''}`}
          onClick={isListening ? stopListening : startListening}
          disabled={!isSupported || processing}
          aria-label={isListening ? 'Stop listening' : 'Start voice input'}
        >
          <span className="mic-icon">{isListening ? '■' : '🎤'}</span>
          <span>{isListening ? 'Listening…' : 'Tap to speak'}</span>
        </button>
        {(transcript || interimTranscript) && (
          <p className="transcript" aria-live="polite">
            {transcript || interimTranscript}
          </p>
        )}
        <form className="text-fallback" onSubmit={handleTextSubmit}>
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Or type: Add milk, Remove bread…"
            className="text-input"
            aria-label="Type command as fallback"
          />
          <button type="submit" className="text-submit" disabled={processing}>
            {processing ? '...' : 'Add'}
          </button>
        </form>
      </div>

      {searchQuery && (
        <div className="search-bar">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items…"
            className="search-input"
          />
          <button
            className="clear-search"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
          >
            ✕
          </button>
        </div>
      )}

      {showSuggestions && flatSuggestions.length > 0 && (
        <section className="suggestions">
          <h2>Suggestions</h2>
          <div className="suggestion-cards">
            {flatSuggestions.map((s, i) => (
              <button
                key={i}
                className="suggestion-card"
                onClick={() => handleAddSuggestion(s.item)}
              >
                {s.text}
                <span className="add-plus">+</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="catalog-section">
        <button
          className="catalog-toggle"
          onClick={() => setShowCatalog(!showCatalog)}
        >
          {showCatalog ? '▼' : '▶'} Browse products ({GROCERY_CATALOG.length} items)
        </button>
        {showCatalog && (
          <div className="catalog-grid">
            {Object.entries(catalogByCategory).map(([cat, products]) => (
              <div key={cat} className="catalog-category">
                <h3>{CATEGORY_LABELS[cat] || cat}</h3>
                <div className="catalog-items">
                  {products.map((p) => (
                    <button
                      key={p.name}
                      className="catalog-item"
                      onClick={() => {
                        addItem(p.name, 1, p);
                        showFeedback(`Added: ${p.name}`);
                      }}
                    >
                      <span className="cat-name">{p.name}</span>
                      <span className="cat-price">₹{p.price}/{p.unit}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="list-section">
        <div className="list-header">
          <h2>Shopping List</h2>
          {items.length > 0 && (
            <span className="list-total">Cart total: ₹{listTotal}</span>
          )}
          {items.length > 0 && (
            <button
              className="clear-btn"
              onClick={() => {
                clearList();
                showFeedback('List cleared');
              }}
              aria-label="Clear list"
            >
              Clear all
            </button>
          )}
        </div>

        {filteredItems.length === 0 ? (
          <p className="empty-state">
            {items.length === 0
              ? 'Use the microphone to add items, or try a suggestion above.'
              : 'No items match your search.'}
          </p>
        ) : (
          <ul className="item-list">
            {Object.entries(groupedItems).map(([cat, catItems]) => (
              <li key={cat} className="category-group">
                <h3 className="category-title">{CATEGORY_LABELS[cat] || cat}</h3>
                {catItems.map((item) => {
                  const subs = getSubstituteSuggestions(item.name);
                  const price = getItemPrice(item);
                  const lineTotal = price * (item.quantity || 1);
                  return (
                    <div key={item.id} className="item-row">
                      <div className="item-main">
                        <span className="item-name">{item.name}</span>
                        {price > 0 && (
                          <span className="item-price">₹{lineTotal}</span>
                        )}
                        <div className="item-actions">
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.id, -1)}
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="item-qty">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                          <button
                            className="remove-btn"
                            onClick={() => {
                              removeItem(item.id);
                              showFeedback(`Removed: ${item.name}`);
                            }}
                            aria-label={`Remove ${item.name}`}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      {subs.length > 0 && (
                        <div className="substitutes">
                          <span className="sub-label">Substitutes:</span>
                          {subs.slice(0, 3).map((sub) => (
                            <button
                              key={sub}
                              className="sub-btn"
                              onClick={() => handleAddSubstitute(item.name, sub)}
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && listTotal > 0 && (
          <div className="cart-total-bar">
            <span>Total</span>
            <span className="cart-total-amount">₹{listTotal}</span>
          </div>
        )}
      </section>

      <footer className="footer">
        <p>Prices are indicative (₹). Try: "Add milk", "I need 3 apples", "Remove bread"</p>
      </footer>
    </div>
  );
}

export default App;
