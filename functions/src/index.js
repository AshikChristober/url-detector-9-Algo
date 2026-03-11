// functions/src/index.js
const functions = require("firebase-functions");
const admin = require("firebase-admin");
const axios = require("axios");

admin.initializeApp();

const GROQ_API_KEY = process.env.GROQ_API_KEY;

// 9 Algorithm Prompts
const ALGORITHM_PROMPTS = {
  "XGBoost": `
    You are an XGBoost classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Random Forest": `
    You are a Random Forest classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Multilayer Perceptron (MLP)": `
    You are a Multilayer Perceptron (Neural Network). Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Gradient Boosting": `
    You are a Gradient Boosting classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Support Vector Machine (SVM)": `
    You are a Support Vector Machine. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Decision Tree": `
    You are a Decision Tree classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "K-Nearest Neighbors (KNN)": `
    You are a K-Nearest Neighbors classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Logistic Regression": `
    You are a Logistic Regression classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `,
  "Naive Bayes": `
    You are a Naive Bayes classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), reason (string).
    URL: {url}
  `
};

exports.analyzeUrl = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError("unauthenticated", "User must be logged in");
  }

  if (!GROQ_API_KEY) {
    throw new functions.https.HttpsError("internal", "Server configuration error: GROQ_API_KEY missing");
  }

  const { url } = data;
  const results = {};
  const phishingCount = [];

  // Run all 9 algorithms
  for (const [algoName, prompt] of Object.entries(ALGORITHM_PROMPTS)) {
    try {
      const response = await axios.post(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          model: "llama-3.1-8b-instant",
          messages: [{ 
            role: "user", 
            content: prompt.replace("{url}", url) 
          }],
          temperature: 0.2,
        },
        {
          headers: {
            Authorization: `Bearer ${GROQ_API_KEY}`,
            "Content-Type": "application/json",
          },
          timeout: 30000, // 30 second timeout per call
        }
      );

      // Clean JSON from markdown
      let content = response.data.choices[0].message.content;
      content = content.replace(/```json/g, "").replace(/```/g, "").trim();
      const algoResult = JSON.parse(content);

      results[algoName] = {
        is_phishing: algoResult.is_phishing,
        confidence: algoResult.confidence,
        reason: algoResult.reason,
        timestamp: new Date().toISOString(),
      };

      if (algoResult.is_phishing) {
        phishingCount.push(algoName);
      }
    } catch (error) {
      console.error(`Error with ${algoName}:`, error.message);
      results[algoName] = {
        is_phishing: false,
        confidence: 0,
        reason: "AI Error",
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Calculate consensus
  const consensus = phishingCount.length > 4.5 ? "Phishing Detected" : "Legitimate URL";

  // Save to Firestore
  await admin.firestore().collection("detections").add({
    userId: context.auth.uid,
    url,
    results,
    consensus,
    phishingCount: phishingCount.length,
    totalAlgorithms: 9,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { results, consensus, phishingCount: phishingCount.length };
});