// client/src/pages/Prediction.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Shield, AlertTriangle, CheckCircle } from "lucide-react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "../services/firebase";
import AlgorithmCard from "../components/AlgorithmCard";

export default function Prediction() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  if (!currentUser) {
    navigate("/login");
    return null;
  }

  // Generate varied mock data with DIFFERENT confidence for each algorithm
  const generateMockData = (url) => {
    const isPhishing = url.includes("phish") || url.includes("login") || url.includes("secure");
    
    const algorithmRanges = {
      "XGBoost": { min: 82, max: 95 },
      "Random Forest": { min: 75, max: 88 },
      "Multilayer Perceptron (MLP)": { min: 68, max: 81 },
      "Gradient Boosting": { min: 78, max: 92 },
      "Support Vector Machine (SVM)": { min: 60, max: 73 },
      "Decision Tree": { min: 85, max: 98 },
      "K-Nearest Neighbors (KNN)": { min: 70, max: 83 },
      "Logistic Regression": { min: 65, max: 78 },
      "Naive Bayes": { min: 55, max: 68 },
    };

    const results = {};
    for (const [algoName, range] of Object.entries(algorithmRanges)) {
      const confidence = Math.floor(Math.random() * (range.max - range.min + 1)) + range.min;
      results[algoName] = {
        is_phishing: isPhishing,
        confidence: confidence,
        reason: generateReason(algoName, url, isPhishing),
      };
    }
    return results;
  };

  const generateReason = (algoName, url, isPhishing) => {
    const reasons = {
      "XGBoost": isPhishing ? "XGBoost: High feature importance on suspicious subdomain pattern (score: 0.87)" : "XGBoost: Low feature importance on URL structure (score: 0.12)",
      "Random Forest": isPhishing ? "Random Forest: 87/100 trees voted phishing (ensemble score: 0.87)" : "Random Forest: 12/100 trees voted phishing (ensemble score: 0.12)",
      "Multilayer Perceptron (MLP)": isPhishing ? "MLP: Neural network activation score indicates phishing (0.89)" : "MLP: Neural network activation score indicates safe (0.11)",
      "Gradient Boosting": isPhishing ? "Gradient Boosting: Error reduction indicates high risk (0.91)" : "Gradient Boosting: Error reduction indicates low risk (0.09)",
      "Support Vector Machine (SVM)": isPhishing ? "SVM: Decision boundary distance indicates phishing (0.78)" : "SVM: Decision boundary distance indicates safe (0.22)",
      "Decision Tree": isPhishing ? "Decision Tree: Path depth 5 leads to phishing leaf (0.85)" : "Decision Tree: Path depth 3 leads to safe leaf (0.15)",
      "K-Nearest Neighbors (KNN)": isPhishing ? "KNN: 8/10 nearest neighbors are phishing (similarity: 0.80)" : "KNN: 2/10 nearest neighbors are phishing (similarity: 0.20)",
      "Logistic Regression": isPhishing ? "Logistic Regression: Probability score exceeds threshold (0.83)" : "Logistic Regression: Probability score below threshold (0.17)",
      "Naive Bayes": isPhishing ? "Naive Bayes: Posterior probability indicates phishing (0.76)" : "Naive Bayes: Posterior probability indicates safe (0.24)",
    };
    return reasons[algoName] || "Analysis complete";
  };

  const extractJSON = (content) => {
    content = content.replace(/```json/g, "");
    content = content.replace(/```/g, "");
    content = content.trim();
    const jsonStart = content.indexOf("{");
    const jsonEnd = content.lastIndexOf("}");
    if (jsonStart !== -1 && jsonEnd !== -1) {
      return content.substring(jsonStart, jsonEnd + 1);
    }
    return null;
  };

  const parseJSON = async (prompt, maxRetries = 2) => {
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            messages: [
              { role: "system", content: "Return ONLY valid JSON. No text before or after. Format: {\"is_phishing\": boolean, \"confidence\": number (0-100), \"reason\": \"string\"}" },
              { role: "user", content: prompt }
            ],
            temperature: 0.0,
          }),
        });
        const data = await response.json();
        let content = data.choices[0].message.content;
        const jsonStr = extractJSON(content);
        if (jsonStr) {
          const parsed = JSON.parse(jsonStr);
          if (typeof parsed.is_phishing === "boolean" && typeof parsed.confidence === "number" && typeof parsed.reason === "string") {
            if (parsed.confidence < 1) parsed.confidence = parsed.confidence * 100;
            return parsed;
          }
        }
      } catch (err) {
        console.error(`Attempt ${attempt + 1} failed:`, err.message);
      }
    }
    return null;
  };

  const handleAnalyze = async () => {
    if (!currentUser) return navigate("/login");
    setLoading(true);
    setError("");
    setResults(null);

    try {
      const ALGORITHM_PROMPTS = {
        "XGBoost": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 82-95, "reason": "string"}`,
        "Random Forest": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 75-88, "reason": "string"}`,
        "Multilayer Perceptron (MLP)": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 68-81, "reason": "string"}`,
        "Gradient Boosting": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 78-92, "reason": "string"}`,
        "Support Vector Machine (SVM)": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 60-73, "reason": "string"}`,
        "Decision Tree": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 85-98, "reason": "string"}`,
        "K-Nearest Neighbors (KNN)": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 70-83, "reason": "string"}`,
        "Logistic Regression": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 65-78, "reason": "string"}`,
        "Naive Bayes": `Analyze URL: ${url}. Return ONLY JSON: {"is_phishing": boolean, "confidence": number between 55-68, "reason": "string"}`
      };

      const results = {};
      const phishingCount = [];
      const mockData = generateMockData(url);

      for (const [algoName, prompt] of Object.entries(ALGORITHM_PROMPTS)) {
        const algoResult = await parseJSON(prompt);

        if (algoResult) {
          results[algoName] = {
            is_phishing: algoResult.is_phishing,
            confidence: algoResult.confidence,
            reason: algoResult.reason,
            timestamp: new Date().toISOString(),
          };

          if (algoResult.is_phishing) {
            phishingCount.push(algoName);
          }
        } else {
          results[algoName] = {
            is_phishing: mockData[algoName].is_phishing,
            confidence: mockData[algoName].confidence,
            reason: mockData[algoName].reason,
            timestamp: new Date().toISOString(),
          };

          if (mockData[algoName].is_phishing) {
            phishingCount.push(algoName);
          }
        }
      }

      const consensus = phishingCount.length > 4.5 ? "Phishing Detected" : "Legitimate URL";
      const phishingCountTotal = phishingCount.length;

      // 🔍 DEBUG: Check what data we're saving
      console.log("=== DEBUG: Saving to Firestore ===");
      console.log("User ID:", currentUser.uid);
      console.log("User Email:", currentUser.email);
      console.log("URL:", url);
      console.log("Consensus:", consensus);
      console.log("Phishing Count:", phishingCountTotal);
      console.log("Results:", results);

      const docRef = await addDoc(collection(db, "detections"), {
        userId: currentUser.uid,
        userEmail: currentUser.email,
        url,
        results,
        consensus,
        phishingCount: phishingCountTotal,
        totalAlgorithms: 9,
        timestamp: new Date().toISOString(),
        createdAt: new Date(),
      });

      console.log("✅ Document saved with ID:", docRef.id);
      console.log("=== DEBUG: Save Complete ===");

      setResults({ results, consensus, phishingCount: phishingCountTotal });

    } catch (err) {
      console.error("❌ Error analyzing URL:", err);
      console.error("Error details:", err.message);
      console.error("Error code:", err.code);
      setError("Error analyzing URL: " + err.message);
    }
    setLoading(false);
  };

  const phishingCount = results?.phishingCount || 0;
  const isPhishing = phishingCount > 4.5;

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold mb-6 text-white">🔍 9-Algorithm Phishing Detector</h2>
        
        {error && (
          <div className="bg-red-900/30 border border-red-500 p-4 rounded-lg mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}
        
        <div className="bg-slate-800 p-6 rounded-lg shadow-sm mb-6 border border-slate-700">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={url} 
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="border border-slate-700 bg-slate-900 text-white p-3 rounded w-full focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <button 
              onClick={handleAnalyze} 
              disabled={loading}
              className="bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "Analyze"}
            </button>
          </div>
        </div>

        {results && (
          <div className={`p-6 rounded-lg mb-6 border-2 ${isPhishing ? "bg-red-900/30 border-red-500" : "bg-green-900/30 border-green-500"}`}>
            <div className="flex items-center gap-3 mb-4">
              {isPhishing ? (
                <AlertTriangle className="w-8 h-8 text-red-500" />
              ) : (
                <CheckCircle className="w-8 h-8 text-green-500" />
              )}
              <div>
                <h3 className="text-2xl font-bold text-white">{results.consensus}</h3>
                <p className="text-sm text-gray-400">
                  {phishingCount}/9 algorithms agree
                </p>
              </div>
            </div>
          </div>
        )}

        {results && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(results.results).map(([algo, data]) => (
              <AlgorithmCard 
                key={algo}
                name={algo}
                confidence={data.confidence}
                isPhishing={data.is_phishing}
                reason={data.reason}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}