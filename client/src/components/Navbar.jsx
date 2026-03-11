// client/src/components/Navbar.jsx
import { useAuth } from "../context/AuthContext";
import { Shield } from "lucide-react";

export default function Navbar() {
  const { currentUser } = useAuth();

  return (
    <nav className="bg-slate-900 shadow-sm border-b border-slate-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-blue-500" />
            <span className="ml-2 text-xl font-bold text-white">PhishGuard</span>
          </div>
          <div className="flex items-center">
            {currentUser && (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                  {currentUser.email?.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-gray-300 hidden sm:block">
                  {currentUser.email}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}