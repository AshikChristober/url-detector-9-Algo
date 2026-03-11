export const ALGORITHM_PROMPTS = {
  "XGBoost": `
    You are an XGBoost classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), boosting_iterations (number), error_reduction (number).
    URL: {url}
  `,
  "Random Forest": `
    You are a Random Forest classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), voting_trees (number), ensemble_score (number).
    URL: {url}
  `,
  "Multilayer Perceptron (MLP)": `
    You are a Multilayer Perceptron (Neural Network). Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), hidden_layer_patterns (array), activation_scores (object).
    URL: {url}
  `,
  "Gradient Boosting": `
    You are a Gradient Boosting classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), boosting_iterations (number), error_reduction (number).
    URL: {url}
  `,
  "Support Vector Machine (SVM)": `
    You are a Support Vector Machine. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), decision_boundary_distance (number), support_features (array).
    URL: {url}
  `,
  "Decision Tree": `
    You are a Decision Tree classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), decision_path (array), tree_depth (number).
    URL: {url}
  `,
  "K-Nearest Neighbors (KNN)": `
    You are a K-Nearest Neighbors classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), nearest_neighbors (array), similarity_scores (array).
    URL: {url}
  `,
  "Logistic Regression": `
    You are a Logistic Regression classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), probability_score (number), log_odds (number).
    URL: {url}
  `,
  "Naive Bayes": `
    You are a Naive Bayes classifier. Analyze this URL for phishing.
    Output ONLY valid JSON. Keys: is_phishing (boolean), confidence (0-100), 
    reason (string), prior_probability (number), likelihood_scores (object).
    URL: {url}
  `
};