import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import HomeButton from "../HomeButton";
import LoadingSpinner from "../LoadingSpinner";
import { useAuth } from "../../context/AuthContext";
import { FaHistory, FaCalendarAlt, FaFilter, FaSearch, FaCopy, FaEye } from "react-icons/fa";
import ReactMarkdown from "react-markdown";
import HistoryAPI from "./HistoryAPI";
import axios from "axios";
import api from '../../api/axios'
import FeatureCard from "./FeatureCard";
import HistoryFilters from "./HistoryFilters";


const HistoryPage = () => {
  const navigate = useNavigate();
  const { currentUser, isUserLoggedIn, Loading } = useAuth();
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [expandedItems, setExpandedItems] = useState(new Set());

  useEffect(() => {
    // Only check authentication if loading is complete
    if (!Loading) {
      const isLoggedIn = isUserLoggedIn(currentUser);
      if (!isLoggedIn) {
        navigate("/login");
      } else {
        fetchUserHistory();
      }
    }
  }, [currentUser, navigate, isUserLoggedIn, Loading]);

  // Show loading spinner while authentication is being checked
  if (Loading) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-[var(--primary-black)] via-[var(--primary-violet)]/30 to-[var(--primary-black)] text-white py-10 px-6 relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-t-4 border-[var(--accent-teal)] border-solid rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-[var(--accent-teal)]">Loading...</p>
        </div>
      </div>
    );
  }

  const fetchUserHistory = async () => {
    try {
      setLoading(true);
      console.log("Doing fetchUserHistory")
      const response = await api.post(`/api/user/user-history`, { userId: currentUser.id });
      console.log(response)
      // Sort by date (earliest first)
      setHistoryData(response.data.history);
    } catch (err) {
      console.error("Error fetching history:", err);
      setError("Failed to load history. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert("Copied to clipboard successfully!");
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredData = historyData.map(day => {
    // 1. Filter the activities within the day
    const filteredActivities = day.activities.filter(activity => {
      const matchesSearch = searchTerm === "" ||
        activity.input.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.output.toLowerCase().includes(searchTerm.toLowerCase()) ||
        activity.feature.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDate = selectedDate === "" || day.date === selectedDate;

      return matchesSearch && matchesDate;
    });

    // Return a copy of the day with ONLY matching activities
    return { ...day, activities: filteredActivities };
  }).filter(day => day.activities.length > 0); // Hide days that have 0 matching activities


  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-gradient-to-br from-[var(--primary-black)] via-[var(--primary-violet)]/30 to-[var(--primary-black)] text-white py-10 px-6 relative overflow-hidden flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner />
          <p className="mt-4 text-lg animate-pulse">Loading your activity history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-[var(--primary-black)] via-[var(--primary-violet)]/30 to-[var(--primary-black)] text-white py-6 md:py-10 px-4 md:px-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--accent-teal)]/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[var(--primary-violet)]/20 rounded-full blur-3xl"></div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-teal)] via-white to-[var(--primary-violet)]">
            <FaHistory className="inline-block mr-3" />
            Activity History
          </h2>
        </div>

        <HistoryFilters
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          onClear={() => { setSearchTerm(""); setSelectedDate(""); }}
        />
        
        {/* Error Message */}
        {error && (
          <div className="bg-red-500/20 border border-red-600 rounded-xl p-6 text-center text-white mb-6">
            {error}
          </div>
        )}

        {/* History List */}
        {historyData.length === 0 ? (
          <div className="bg-gradient-to-br from-[var(--primary-black)]/80 to-[var(--primary-violet)]/20 p-12 rounded-xl shadow-2xl border border-[var(--accent-teal)]/10 backdrop-blur-sm text-center">
            <FaHistory className="text-6xl text-[var(--accent-teal)] mx-auto mb-4" />
            <p className="text-xl text-gray-300">
              {searchTerm || selectedDate ? "No activities found matching your filters." : "No activities found."}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <FeatureCard data={filteredData} copyToClipboard={copyToClipboard} />
          </div>
        )}
      </div>

      {/* Home Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <HomeButton />
      </div>
    </div>
  );
};

export default HistoryPage;
