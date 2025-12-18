import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import APIService from "../../API";
import LoadingSpinner from "../../LoadingSpinner";
import ReactMarkdown from "react-markdown";
import HomeButton from "../../HomeButton";
import { FaCopy, FaDownload, FaArrowLeft } from "react-icons/fa";
// //import SubscriptionCheck from "../Subscription/SubscriptionCheck";

// Cache keys for localStorage
const CACHE_KEY = 'jobHuntResponses';
const FORMATTED_CACHE_KEY = 'jobHuntFormattedResponses';

import { useAuth } from "../../../context/AuthContext";

const HuntedPage = () => {
  const [summary, setSummary] = useState("none");
  const [loading, setLoading] = useState(true);
  const [copyStatus, setCopyStatus] = useState("Copy to Clipboard");
  const [downloadStatus, setDownloadStatus] = useState("Download PDF");
  const [hasSubscription, setHasSubscription] = useState(true); // Default to true to avoid loading issues
  const navigate = useNavigate();
  const location = useLocation(null);
  const { initialPrompt, userId } = location.state || { initialPrompt: null, userId: '' };
  const { saveFeatureToDb, formData } = useAuth();
  formData.activities.feature='AI Job Hunt'

  // Function to get response from cache
  const getFromCache = (prompt) => {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      const cachedData = cache[prompt];
      
      // Check if we have valid cached data
      if (cachedData && Object.keys(cachedData).length > 0) {
        return cachedData;
      }
      return null;
    } catch (error) {
      console.error('Error reading from cache:', error);
      return null;
    }
  };

  // Function to save response to cache
  const saveToCache = (prompt, data) => {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}');
      cache[prompt] = data;
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
      console.error('Error saving to cache:', error);
    }
  };

  // Function to save formatted response to cache
  const saveFormattedToCache = (prompt, formattedData) => {
    try {
      const cache = JSON.parse(localStorage.getItem(FORMATTED_CACHE_KEY) || '{}');
      cache[prompt] = formattedData;
      localStorage.setItem(FORMATTED_CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
      console.error('Error saving formatted data to cache:', error);
    }
  };

  // Function to get formatted response from cache
  const getFormattedFromCache = (prompt) => {
    try {
      const cache = JSON.parse(localStorage.getItem(FORMATTED_CACHE_KEY) || '{}');
      return cache[prompt];
    } catch (error) {
      console.error('Error reading formatted data from cache:', error);
      return null;
    }
  };

  // Function to format the response data into markdown
  const formatResponse = (data) => {
    try {
      let formattedMarkdown = `#\n`;
      
      data.companies.forEach((company, index) => {
        formattedMarkdown += `## ${index + 1}. ${company.name}\n\n`;
        formattedMarkdown += `🏢 **Location:** ${company.address}\n\n`;
        formattedMarkdown += `🔗 **Apply Here:** [Click to Apply](${company.link})\n\n`;
        formattedMarkdown += `---\n\n`;
      });

      // Save the formatted response to cache
      if (initialPrompt) {
        saveFormattedToCache(initialPrompt, formattedMarkdown);
      }

      return formattedMarkdown;
    } catch (error) {
      console.error("Error formatting response:", error);
      return "Error formatting the job listings. Please try again.";
    }
  };

  // Subscription handlers
  const handleSubscriptionSuccess = () => {
    setHasSubscription(true);
  };

  const handleSubscriptionError = (error) => {
    console.error("Subscription check error:", error.message);
    setLoading(false);
  };

  // Load data from cache on component mount
  useEffect(() => {
    // Check if we have a valid prompt and userId
    if (!initialPrompt || !userId) {
      setLoading(false);
      if (!userId) {
        navigate('/login');
      }
      return;
    }
    
    // First try to load formatted response from cache
    const formattedCache = getFormattedFromCache(initialPrompt);
    if (formattedCache) {
      // Use pre-formatted data immediately
      setSummary(formattedCache);
      setLoading(false);
      return;
    }
    
    // If no formatted cache, try to load raw data and format it
    const cachedData = getFromCache(initialPrompt);
    if (cachedData) {
      // Format and use cached data
      const formatted = formatResponse(cachedData);
      setSummary(formatted);
      setLoading(false);
    } else {
      // If no cache at all, set loading state and prepare for API call
      setLoading(true);
    }
  }, []); // Empty dependency array - only run once on mount
  
  // Separate effect for API calls to prevent unnecessary re-fetching
  useEffect(() => {
    // Only make API call if we have a prompt and no cached data
    if (!initialPrompt) return;
    
    const cachedData = getFromCache(initialPrompt);
    if (cachedData) return; // Skip API call if we have cached data
    
    const fetchData = async () => {
      try {
        formData.activities.input = initialPrompt;
        await APIService({
          question: initialPrompt,
          onResponse: handleOnResponse,
        });
      } catch (error) {
        console.error("Error fetching data:", error);
        setSummary("Error fetching job listings. Please try again.");
        setLoading(false);
      }
    };

    fetchData();
  }, [initialPrompt]); // Only run when initialPrompt changes

  const handleOnResponse = (response) => {
    try {
      let responseText = response["candidates"][0]["content"]["parts"][0]["text"];
      
      // More robust JSON extraction using regex to find JSON content
      const jsonMatch = responseText.match(/\{[\s\S]*\}/); // Match anything between { and }
      
      if (!jsonMatch) {
        throw new Error("Could not find valid JSON in response");
      }
      
      const jsonStr = jsonMatch[0];
      
      // Parse JSON data
      const parsedData = JSON.parse(jsonStr);
      
      // Save to cache
      saveToCache(initialPrompt, parsedData);
      
      // Format and display
      setSummary(formatResponse(parsedData));
      setLoading(false);
      
      // Save to database
      try {
        formData.userId = userId;
        formData.activities.output = JSON.stringify(parsedData);
        if (response.usageMetadata) {
          formData.activities.token.input = response.usageMetadata.promptTokenCount;
          formData.activities.token.output = response.usageMetadata.candidatesTokenCount;
          formData.activities.token.total = response.usageMetadata.totalTokenCount;
        }
        saveFeatureToDb(formData);
      } catch (error) {
        console.error("Error saving to database:", error);
      }
    } catch (error) {
      console.error("Error processing response:", error);
      setSummary("Error processing job listings. Please try again.");
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(summary).then(() => {
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus("Copy to Clipboard"), 2000);
    });
  };

  const handleDownloadPdf = async () => {
    setDownloadStatus("Preparing PDF...");
    const { default: jsPDF } = await import("jspdf");
    const { default: html2canvas } = await import("html2canvas");
    const input = document.getElementById("output-container");
    html2canvas(input, { scale: 2 })
      .then((canvas) => {
        const imgData = canvas.toDataURL("image/jpeg", 0.8);
        const pdfWidth = canvas.width * 0.75;
        const pdfHeight = canvas.height * 0.75;

        const pdf = new jsPDF({
          orientation: pdfWidth > pdfHeight ? "landscape" : "portrait",
          unit: "pt",
          format: [pdfWidth, pdfHeight],
        });

        pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`JOB HUNT.pdf`);
        setDownloadStatus("Downloaded!");
        setTimeout(() => setDownloadStatus("Download PDF"), 2000);
      })
      .catch((err) => {
        console.error("Failed to generate PDF: ", err);
        setDownloadStatus("Download Failed");
        setTimeout(() => setDownloadStatus("Download PDF"), 2000);
      });
  };

  return (
    
      <div className="min-h-screen w-screen bg-gradient-to-br from-[var(--primary-black)] via-[var(--primary-violet)]/30 to-[var(--primary-black)] text-white py-10 px-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--accent-teal)]/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-[var(--primary-violet)]/20 rounded-full blur-3xl"></div>
      
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-teal)] via-white to-[var(--primary-violet)]">
            Job Hunt Results
          </h1>
          <p className="text-xl text-teal-100 max-w-3xl mx-auto">
            Here are the job opportunities that match your profile
          </p>
        </div>

        {/* Main Content */}
        <div className="bg-gradient-to-br from-[var(--primary-black)]/80 to-[var(--primary-violet)]/20 p-2 xs:p-4 rounded-xl shadow-2xl border border-[var(--accent-teal)]/10 backdrop-blur-sm mb-8 h-120">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <LoadingSpinner />
              <p className="mt-4 text-teal-100">Finding the best job matches for you...</p>
            </div>
          ) : (
            <>
              <div
                id="output-container"
                className="p-3 h-116 sm:p-4 rounded-lg bg-[var(--primary-black)]/40 border border-[var(--accent-teal)]/20 text-white overflow-auto  markdown-content scroll-hidden"
              >
                <ReactMarkdown
                  className="text-white"
                  children={summary}
                />
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <button
            className="px-6 py-3 bg-gradient-to-r from-[var(--primary-black)] to-[var(--primary-violet)]/70 text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 flex items-center justify-center"
            onClick={() => {
              // Ensure form data persists when navigating back
              if (location.state?.formData) {
                localStorage.setItem('jobHuntFormData', JSON.stringify(location.state.formData));
              }
              navigate(-1);
            }}
          >
            <FaArrowLeft className="mr-2"/>
            Back to Search
          </button>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              className="px-6 py-3 bg-gradient-to-r from-[var(--accent-teal)] to-[var(--primary-violet)] text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 flex items-center justify-center"
              onClick={handleCopyToClipboard}
            >
              <FaCopy className="mr-2"/>
              {copyStatus}
            </button>
            
            <button
              className="px-6 py-3 bg-gradient-to-r from-[var(--primary-violet)] to-[var(--accent-teal)] text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 flex items-center justify-center"
              onClick={handleDownloadPdf}
            >
              <FaDownload className="mr-2"/>
              {downloadStatus}
            </button>
          </div>
        </div>
      </div>

      {/* Home Button */}
      <div className="fixed bottom-6 right-6 z-10">
        <HomeButton />
      </div>
    </div>
  );
};

export default HuntedPage;
