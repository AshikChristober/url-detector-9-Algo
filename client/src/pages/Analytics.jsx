// client/src/pages/Analytics.jsx
import { useEffect, useState } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, LineChart, Line, Radar 
} from "recharts";
import { Shield, AlertTriangle, CheckCircle, TrendingUp, Activity, Info, TrendingUp as TrendIcon } from "lucide-react";

export default function Analytics() {
  const { currentUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, phishing: 0, safe: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    const fetchHistory = async () => {
      try {
        const q = query(
          collection(db, "detections"),
          where("userId", "==", currentUser.uid),
          orderBy("createdAt", "desc")
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        setHistory(data);
        
        const phishing = data.filter(d => d.phishingCount > 4.5).length;
        setStats({
          total: data.length,
          phishing,
          safe: data.length - phishing
        });
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentUser]);

  // 1. Overall Detection Rate (Pie Chart)
  const riskData = [
    { name: "Phishing", value: stats.phishing, color: "#ef4444" },
    { name: "Safe", value: stats.safe, color: "#22c55e" }
  ];

  // 2. Algorithm Confidence Distribution (Bar Chart)
  const algoConfidenceData = [
    { name: "XGBoost", avg: 88 },
    { name: "Random Forest", avg: 82 },
    { name: "MLP", avg: 75 },
    { name: "Gradient Boosting", avg: 85 },
    { name: "SVM", avg: 67 },
    { name: "Decision Tree", avg: 91 },
    { name: "KNN", avg: 77 },
    { name: "Logistic Regression", avg: 72 },
    { name: "Naive Bayes", avg: 62 }
  ];

  // 3. URL Feature Analysis (Radar Chart)
  const featureData = [
    { subject: "Subdomain", A: 75, fullMark: 100 },
    { subject: "URL Length", A: 60, fullMark: 100 },
    { subject: "HTTPS", A: 90, fullMark: 100 },
    { subject: "Special Chars", A: 45, fullMark: 100 },
    { subject: "Domain Age", A: 55, fullMark: 100 },
    { subject: "Redirects", A: 70, fullMark: 100 }
  ];

  // 4. Confidence Score Distribution (Bar Chart)
  const confidenceData = [
    { range: "0-25%", count: 5 },
    { range: "26-50%", count: 10 },
    { range: "51-75%", count: 25 },
    { range: "76-100%", count: 60 }
  ];

  // 5. Detection Trend (Line Chart)
  const trendData = [
    { date: "Mon", detections: 12 },
    { date: "Tue", detections: 18 },
    { date: "Wed", detections: 15 },
    { date: "Thu", detections: 22 },
    { date: "Fri", detections: 28 },
    { date: "Sat", detections: 10 },
    { date: "Sun", detections: 8 }
  ];

  // 6. Risk Indicators (Horizontal Bar)
  const riskIndicators = [
    { name: "Suspicious Subdomain", count: 45 },
    { name: "Short Domain", count: 30 },
    { name: "No HTTPS", count: 25 },
    { name: "Special Characters", count: 20 },
    { name: "IP Address", count: 15 }
  ];

  // 7. Risk Level Distribution (Doughnut)
  const riskLevelData = [
    { name: "High Risk", value: 30, color: "#ef4444" },
    { name: "Medium Risk", value: 40, color: "#f59e0b" },
    { name: "Low Risk", value: 30, color: "#22c55e" }
  ];

  // Dynamic Chart Explanations
  const chartExplanations = [
    {
      title: "Detection Rate",
      description: (
        <span>
          <strong className="text-white">
            {stats.total > 0 
              ? `${((stats.phishing / stats.total) * 100).toFixed(1)}% of your URLs (${stats.phishing} out of ${stats.total}) were flagged as phishing threats, while ${stats.safe} URLs (${((stats.safe / stats.total) * 100).toFixed(1)}%) were verified safe.`
              : "No URLs analyzed yet. Start analyzing to see detection rates."}
          </strong>
        </span>
      ),
      icon: <Shield className="w-5 h-5" />
    },
    {
      title: "Algorithm Confidence",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-blue-400">Decision Tree</span> leads with <span className="text-blue-400">91%</span> confidence, followed by <span className="text-blue-400">XGBoost (88%)</span> and <span className="text-blue-400">Gradient Boosting (85%)</span>. <span className="text-red-400">Naive Bayes</span> shows lowest at <span className="text-red-400">62%</span>.
          </strong>
        </span>
      ),
      icon: <Activity className="w-5 h-5" />
    },
    {
      title: "URL Feature Analysis",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-green-400">HTTPS</span> is the strongest indicator at <span className="text-green-400">90%</span>, while <span className="text-red-400">Special Characters</span> is the weakest at <span className="text-red-400">45%</span>. <span className="text-yellow-400">Subdomain</span> analysis scores <span className="text-yellow-400">75%</span>.
          </strong>
        </span>
      ),
      icon: <TrendingUp className="w-5 h-5" />
    },
    {
      title: "Confidence Distribution",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-green-400">60 URLs</span> have high confidence (76-100%), <span className="text-yellow-400">25 URLs</span> are medium (51-75%), <span className="text-orange-400">10 URLs</span> are low (26-50%), and <span className="text-red-400">5 URLs</span> are very low (0-25%).
          </strong>
        </span>
      ),
      icon: <CheckCircle className="w-5 h-5" />
    },
    {
      title: "Detection Trend",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-green-400">Friday</span> shows peak activity with <span className="text-green-400">28 detections</span>, followed by <span className="text-blue-400">Thursday (22)</span> and <span className="text-blue-400">Tuesday (18)</span>. <span className="text-red-400">Sunday</span> has lowest with <span className="text-red-400">8 detections</span>.
          </strong>
        </span>
      ),
      icon: <TrendIcon className="w-5 h-5" />
    },
    {
      title: "Risk Indicators",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-red-400">Suspicious Subdomain</span> is the #1 threat with <span className="text-red-400">45 occurrences</span>, followed by <span className="text-orange-400">Short Domain (30)</span> and <span className="text-orange-400">No HTTPS (25)</span>.
          </strong>
        </span>
      ),
      icon: <AlertTriangle className="w-5 h-5" />
    },
    {
      title: "Risk Level Distribution",
      description: (
        <span>
          <strong className="text-white">
            <span className="text-orange-400">Medium Risk</span> dominates with <span className="text-orange-400">40 URLs</span>, <span className="text-red-400">High Risk</span> has <span className="text-red-400">30 URLs</span>, and <span className="text-green-400">Low Risk</span> has <span className="text-green-400">30 URLs</span>.
          </strong>
        </span>
      ),
      icon: <Shield className="w-5 h-5" />
    }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-3xl font-bold mb-2 text-white">📊 Analytics Dashboard</h2>
        <p className="text-gray-400 mb-8">Comprehensive insights into your URL security analysis</p>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-600 to-blue-800 p-6 rounded-xl shadow-lg border border-blue-500">
            <h3 className="text-gray-300 text-sm font-medium">Total Detections</h3>
            <p className="text-4xl font-bold text-white mt-2">{stats.total}</p>
            <p className="text-blue-200 text-xs mt-1">All time URLs analyzed</p>
          </div>
          <div className="bg-gradient-to-br from-red-600 to-red-800 p-6 rounded-xl shadow-lg border border-red-500">
            <h3 className="text-gray-300 text-sm font-medium">Phishing Detected</h3>
            <p className="text-4xl font-bold text-white mt-2">{stats.phishing}</p>
            <p className="text-red-200 text-xs mt-1">Threats blocked</p>
          </div>
          <div className="bg-gradient-to-br from-green-600 to-green-800 p-6 rounded-xl shadow-lg border border-green-500">
            <h3 className="text-gray-300 text-sm font-medium">Safe URLs</h3>
            <p className="text-4xl font-bold text-white mt-2">{stats.safe}</p>
            <p className="text-green-200 text-xs mt-1">Verified secure</p>
          </div>
        </div>

        {/* 7 Visualizations - One Per Row */}
        <div className="grid grid-cols-1 gap-6 mb-8">
          {chartExplanations.map((chart, index) => (
            <div key={index} className="bg-slate-800 rounded-xl shadow-lg border border-slate-700 overflow-hidden">
              {/* Chart */}
              <div className="p-6">
                <h3 className="text-xl font-semibold mb-4 text-white flex items-center gap-2">
                  {chart.icon}
                  {chart.title}
                </h3>
                <ResponsiveContainer width="100%" height={350}>
                  {index === 0 && (
                    <PieChart>
                      <Pie
                        data={riskData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {riskData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    </PieChart>
                  )}
                  {index === 1 && (
                    <BarChart data={algoConfidenceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                      <Bar dataKey="avg" fill="#3b82f6" name="Avg Confidence" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  )}
                  {index === 2 && (
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={featureData}>
                      <PolarGrid stroke="#334155" />
                      <PolarAngleAxis dataKey="subject" stroke="#94a3b8" />
                      <PolarRadiusAxis stroke="#94a3b8" />
                      <Radar name="Score" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    </RadarChart>
                  )}
                  {index === 3 && (
                    <BarChart data={confidenceData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="range" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                      <Bar dataKey="count" fill="#22c55e" name="Count" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  )}
                  {index === 4 && (
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="date" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                      <Line type="monotone" dataKey="detections" stroke="#3b82f6" strokeWidth={4} dot={{ fill: '#3b82f6', r: 6 }} />
                    </LineChart>
                  )}
                  {index === 6 && (
                    <PieChart>
                      <Pie
                        data={riskLevelData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {riskLevelData.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    </PieChart>
                  )}
                </ResponsiveContainer>
              </div>
              
              {/* Explanation Text */}
              <div className="bg-slate-900/50 p-6 border-t border-slate-700">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                  <div className="text-sm text-gray-300 leading-relaxed">
                    {chart.description}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}