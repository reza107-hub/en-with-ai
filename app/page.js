'use client';

// --- CHANGE 1: Import 'useState' and 'useRef' ---
import { useState } from 'react';

// --- CHANGE 2: Create a small SVG component for the icon ---
const CopyIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </svg>
);

export default function Home() {
  const [task, setTask] = useState('enhanced-text');
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // --- CHANGE 3: Add state to track if text is copied ---
  const [isCopied, setIsCopied] = useState(false);

  const handleSubmit = async (e) => {
    if (e) {
      e.preventDefault();
    }
    setIsLoading(true);
    setResult('');
    setError('');
    setIsCopied(false); // Reset copy status on new submit

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, task }),
      });

      if (!response.ok) {
        throw new Error('Failed to get a response from the server.');
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  };
  
  // --- CHANGE 4: Add the function to handle copying ---
  const handleCopy = () => {
    if (!result) return;

    navigator.clipboard.writeText(result).then(() => {
      setIsCopied(true);
      // Reset the "Copied!" text after 2 seconds
      setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const inputStyles =
    'w-full p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <main className="flex flex-col items-center min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg p-6 md:p-8">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-800 mb-8">
          Gemini AI Tools
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col">
            <label htmlFor="task" className="text-sm font-semibold text-gray-700 mb-2">
              Select Task
            </label>
            <select
              id="task"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              className={inputStyles}
            >
              <option value="enhanced-text">Enhanced Text</option>
              <option value="check-grammar">Check Grammar</option>
              <option value="en-to-bn">English to Bengali</option>
              <option value="bn-to-en">Bengali to English</option>
              <option value="banglish-to-bn">Banglish to Bengali</option>
              <option value="banglish-to-en">Banglish to English</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label htmlFor="prompt" className="text-sm font-semibold text-gray-700 mb-2">
              Your Text
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && e.ctrlKey) {
                  handleSubmit(e);
                }
              }}
              className={`${inputStyles} min-h-[150px]`}
              rows={10}
              placeholder="Enter your text here..."
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-6 text-base font-semibold text-white bg-blue-600 rounded-lg transition-colors hover:bg-blue-700 active:translate-y-px disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Processing...' : 'Run Task'}
          </button>
        </form>

        {/* --- Result Display --- */}
        {result && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            {/* --- CHANGE 5: Updated Result header with Copy Button --- */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold text-gray-800">Result</h2>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  isCopied
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isCopied ? (
                  'Copied!'
                ) : (
                  <>
                    <CopyIcon />
                    Copy
                  </>
                )}
              </button>
            </div>
            
            <pre className="p-4 bg-gray-100 border border-gray-200 rounded-lg whitespace-pre-wrap font-mono text-gray-800">
              {result}
            </pre>
          </div>
        )}

        {/* --- Error Display --- */}
        {error && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h2 className="text-2xl font-semibold mb-4 text-red-600">Error</h2>
            <p className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {error}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}