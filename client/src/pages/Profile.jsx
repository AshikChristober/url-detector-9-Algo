// client/src/pages/Profile.jsx
import { useAuth } from "../context/AuthContext";
import { User, Mail, Shield, LogOut, Calendar } from "lucide-react";

export default function Profile() {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      alert("Failed to logout: " + error.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold mb-6 text-white">👤 Profile</h2>
        
        {/* User Info Card */}
        <div className="bg-slate-800 rounded-lg shadow-sm p-6 mb-6 border border-slate-700">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-20 w-20 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-2xl">
              {currentUser?.email?.charAt(0).toUpperCase() || "?"}
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">
                {currentUser?.email || "User"}
              </h3>
              <p className="text-sm text-gray-400">
                {currentUser?.email || "No email"}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-center gap-3 p-3 bg-slate-700 rounded-lg">
              <Mail className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-400">Email</p>
                <p className="text-sm font-medium text-white">{currentUser?.email || "N/A"}</p>
              </div>
            </div>

            {/* Account Type */}
            <div className="flex items-center gap-3 p-3 bg-slate-700 rounded-lg">
              <Shield className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-400">Account Type</p>
                <p className="text-sm font-medium text-white">Free Tier</p>
              </div>
            </div>

            {/* Member Since */}
            <div className="flex items-center gap-3 p-3 bg-slate-700 rounded-lg">
              <Calendar className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-400">Member Since</p>
                <p className="text-sm font-medium text-white">
                  {currentUser?.metadata?.creationTime 
                    ? new Date(currentUser.metadata.creationTime).toLocaleDateString() 
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="bg-slate-800 rounded-lg shadow-sm p-6 border border-slate-700">
          <h3 className="text-lg font-bold mb-4 text-white">Account Actions</h3>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}