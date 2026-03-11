// client/src/components/AlgorithmCard.jsx
import { AlertTriangle, CheckCircle } from "lucide-react";

export default function AlgorithmCard({ name, confidence, isPhishing, reason }) {
  const isPhishingStatus = isPhishing === true;
  const displayConfidence = Math.min(100, Math.max(0, confidence));

  return (
    <div className={`p-4 rounded-lg border ${isPhishingStatus ? "border-red-500 bg-slate-800" : "border-green-500 bg-slate-800"} transition-all hover:shadow-md`}>
      <div className="flex items-center justify-between mb-2">
        <h4 className="font-bold text-white text-sm">{name}</h4>
        {isPhishingStatus ? (
          <AlertTriangle className="w-5 h-5 text-red-500" />
        ) : (
          <CheckCircle className="w-5 h-5 text-green-500" />
        )}
      </div>
      
      <div className="mb-2">
        <div className="flex justify-between text-xs text-gray-400 mb-1">
          <span>Confidence</span>
          <span className="font-bold text-white">{displayConfidence}%</span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${isPhishingStatus ? "bg-red-500" : "bg-green-500"}`} 
            style={{ width: `${displayConfidence}%` }}
          ></div>
        </div>
      </div>

      <p className="text-xs text-gray-400 line-clamp-2">
        {reason || "No reason provided"}
      </p>
    </div>
  );
}