// client/src/pages/History.jsx
import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore"; // Removed orderBy
import { db } from "../services/firebase";
import { useAuth } from "../context/AuthContext";
import { Shield, AlertTriangle, CheckCircle, Calendar, Link } from "lucide-react";

export default function History() {
  const { currentUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!currentUser) return;
    
    console.log("=== DEBUG: History Fetch ===");
    console.log("Current User ID:", currentUser.uid);
    console.log("Current User Email:", currentUser.email);
    
    const fetchHistory = async () => {
      try {
        // 🔍 FIXED: Removed orderBy to avoid index requirement
        const q = query(
          collection(db, "detections"),
          where("userId", "==", currentUser.uid)
        );
        
        console.log("Query created, fetching...");
        const snapshot = await getDocs(q);
        console.log("Documents fetched:", snapshot.size);
        
        const data = snapshot.docs.map(doc => ({ 
          ...doc.data(), 
          id: doc.id,
          userId: doc.data().userId
        }));
        
        // 🔍 FIXED: Sort manually by createdAt (descending)
        data.sort((a, b) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA; // Descending order (newest first)
        });
        
        console.log("History data:", data);
        setHistory(data);
      } catch (error) {
        console.error("❌ Error fetching history:", error);
        setError("Error: " + error.message);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [currentUser]);

  const getStatusColor = (consensus) => {
    return consensus === "Phishing Detected" 
      ? "bg-red-900/30 text-red-400 border-red-500" 
      : "bg-green-900/30 text-green-400 border-green-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white">Loading history...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-900/30 border border-red-500 p-4 rounded-lg">
            <p className="text-red-400">Error: {error}</p>
            <p className="text-gray-400 mt-2">Please check the console for more details.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold mb-6 text-white">📜 Detection History</h2>
        
        {history.length === 0 ? (
          <div className="bg-slate-800 p-8 rounded-lg text-center border border-slate-700">
            <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-400">No detection history yet. Analyze a URL to see it here!</p>
          </div>
        ) : (
          <div className="bg-slate-800 rounded-lg shadow-sm border border-slate-700 overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-700">
                <tr>
                  <th className="p-4 text-gray-300">Date</th>
                  <th className="p-4 text-gray-300">URL</th>
                  <th className="p-4 text-gray-300">Status</th>
                  <th className="p-4 text-gray-300">Detection</th>
                  <th className="p-4 text-gray-300">Algorithms</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr key={item.id} className="border-b border-slate-700 hover:bg-slate-700/50">
                    <td className="p-4 text-white">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        {item.createdAt?.seconds 
                          ? new Date(item.createdAt.seconds * 1000).toLocaleDateString() 
                          : "N/A"}
                      </div>
                    </td>
                    <td className="p-4 text-white truncate max-w-xs">
                      <div className="flex items-center gap-2">
                        <Link className="w-4 h-4 text-gray-400" />
                        {item.url}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-sm border ${getStatusColor(item.consensus)}`}>
                        {item.consensus}
                      </span>
                    </td>
                    <td className="p-4 text-white">
                      {item.phishingCount} / {item.totalAlgorithms}
                    </td>
                    <td className="p-4">
                      <button className="text-blue-400 hover:text-blue-300 text-sm">
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}