import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import img4 from "../../../assets/inputimages/jobhunt.jpg";
import LoadingSpinner from "../../LoadingSpinner";
import HomeButton from "../../HomeButton";
import { useAuth } from "../../../context/AuthContext";
import { FaExclamationCircle, FaArrowRight } from "react-icons/fa";
//import SubscriptionCheck from "../Subscription/SubscriptionCheck";

const AIJobHunt = () => {
  const [formData, setFormData] = useState({
    name: "",
    education: "",
    job: "",
    domain: "",
  });
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState(false);
  const [hasSubscription, setHasSubscription] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const activeInputId = useRef(null);

  const { currentUser, isUserLoggedIn, Loading } = useAuth();

  useEffect(() => {
    // Only check authentication if loading is complete
    if (!Loading) {
      const isLoggedIn = isUserLoggedIn(currentUser);
      if (!isLoggedIn) {
        navigate("/login");
      }
    }
  }, [currentUser, navigate, Loading]);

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

  // Load saved form data on component mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem("jobHuntFormData");
      if (savedData) {
        setFormData(JSON.parse(savedData));
      }
    } catch (error) {
      console.error("Error loading saved form data:", error);
    }
  }, []);

  // Memoized handleChange to prevent unnecessary re-renders
  const handleChange = useCallback((e) => {
    const { id, value } = e.target;
    activeInputId.current = id; // Track the active input
    setFormData((prev) => ({ ...prev, [id]: value }));
  }, []);

  // Debounced localStorage save
  useEffect(() => {
    const handler = setTimeout(() => {
      if (Object.values(formData).some((val) => val !== "")) {
        localStorage.setItem("jobHuntFormData", JSON.stringify(formData));
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(handler); // Cleanup timeout
  }, [formData]);

  // Restore focus after state update
  useEffect(() => {
    if (activeInputId.current && inputRef.current) {
      const input = document.getElementById(activeInputId.current);
      if (input) {
        input.focus();
        // Move cursor to end of input
        const valueLength = input.value.length;
        input.setSelectionRange(valueLength, valueLength);
      }
    }
  }, [formData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.name.trim() ||
      !formData.education.trim() ||
      !formData.job.trim() ||
      !formData.domain.trim()
    ) {
      return setWarning(true);
    }

    setLoading(true);

    let initialPrompt = `Name of the student - ${formData.name}
Is basic education - ${formData.education}
Job profile liked - ${formData.job}
Domain - ${formData.domain}

I do not know which companies of my interested domain where I can apply for ${formData.job}
I want your help to find out 20 companies of my interested domain where I can apply as ${formData.job}. 
The list should include MNCs and MSMS of different sizes.

Please provide me the following details of Indian companies in valid JSON object in the following format(only json object no need of disclaimers):
{
  "companies": [
    {
      "name": "company_name_1",
      "address": "address_1",
      "link": "application_link_1"
    },
    {
      "name": "company_name_2",
      "address": "address_2",
      "link": "application_link_2"
    },
    // Add the rest of the companies here
  ]
}.
`;

    let data = {
      initialPrompt: initialPrompt,
      formData: formData,
      userId: currentUser.id
    };

    setWarning(false);
    navigate("/hunted-page", { state: data });
  };

  const handleEnterPressed = (e) => {
    if (e.key === "Enter" && e.target.tagName.toLowerCase() !== "textarea") {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Subscription handlers
  const handleSubscriptionSuccess = () => {
    console.log("Subscription check succeeded, user has API calls available");
    setHasSubscription(true);
  };

  const handleSubscriptionError = (error) => {
    console.error("Subscription check error:", error.message);
    setLoading(false);
  };

  return (
    // <SubscriptionCheck
    //   onSuccess={handleSubscriptionSuccess}
    //   onError={handleSubscriptionError}
    //   checkOnMount={true}
    // >
      <div className="min-h-screen w-screen bg-gradient-to-br from-[var(--primary-black)] via-[var(--primary-violet)]/30 to-[var(--primary-black)] text-white py-10 px-6 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--accent-teal)]/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-[var(--primary-violet)]/20 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-teal)] via-white to-[var(--primary-violet)]">
              AI Job Hunt
            </h1>
            <p className="text-xl text-teal-100 max-w-3xl mx-auto">
              Discover the perfect companies for your career aspirations with
              AI-powered job matching
            </p>
          </div>

          <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
            {/* Image Section */}
            <div className="w-full lg:w-2/5 flex justify-center">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-[var(--accent-teal)] to-[var(--primary-violet)] rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <img
                  src={img4}
                  alt="Job Hunt"
                  className="relative w-full h-auto object-cover rounded-lg shadow-2xl transform transition-all duration-500 hover:scale-[1.01]"
                />
              </div>
            </div>

            {/* Form Section */}
            <div className="w-full lg:w-3/5">
              <div className="bg-gradient-to-br from-[var(--primary-black)]/80 to-[var(--primary-violet)]/20 p-8 rounded-xl shadow-2xl border border-[var(--accent-teal)]/10 backdrop-blur-sm">
                <h2 className="text-2xl md:text-3xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-white to-[var(--accent-teal)]">
                  Find Your Dream Job
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Input Fields with improved styling */}
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <label
                        htmlFor="name"
                        className="block text-lg font-medium text-white"
                      >
                        Full Name
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="name"
                          value={formData.name}
                          onChange={handleChange}
                          className="w-full p-4 rounded-lg bg-[var(--primary-black)]/50 border border-[var(--accent-teal)]/30 placeholder-gray-400 text-white focus:ring-2 focus:ring-[var(--accent-teal)] focus:border-transparent focus:outline-none transition-all duration-300"
                          placeholder="e.g., John Smith"
                          ref={inputRef}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="education"
                        className="block text-lg font-medium text-white"
                      >
                        Current Education
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="education"
                          value={formData.education}
                          onChange={handleChange}
                          className="w-full p-4 rounded-lg bg-[var(--primary-black)]/50 border border-[var(--accent-teal)]/30 placeholder-gray-400 text-white focus:ring-2 focus:ring-[var(--accent-teal)] focus:border-transparent focus:outline-none transition-all duration-300"
                          placeholder="e.g., B.Tech in Computer Science"
                          ref={inputRef}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="job"
                        className="block text-lg font-medium text-white"
                      >
                        Desired Job Profile
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="job"
                          value={formData.job}
                          onChange={handleChange}
                          className="w-full p-4 rounded-lg bg-[var(--primary-black)]/50 border border-[var(--accent-teal)]/30 placeholder-gray-400 text-white focus:ring-2 focus:ring-[var(--accent-teal)] focus:border-transparent focus:outline-none transition-all duration-300"
                          placeholder="e.g., Software Developer"
                          ref={inputRef}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="domain"
                        className="block text-lg font-medium text-white"
                      >
                        Domain Industry
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          id="domain"
                          value={formData.domain}
                          onChange={handleChange}
                          className="w-full p-4 rounded-lg bg-[var(--primary-black)]/50 border border-[var(--accent-teal)]/30 placeholder-gray-400 text-white focus:ring-2 focus:ring-[var(--accent-teal)] focus:border-transparent focus:outline-none transition-all duration-300"
                          placeholder="e.g., Information Technology"
                          onKeyDown={handleEnterPressed}
                          ref={inputRef}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Warning Message */}
                  {warning && (
                    <div className="p-4 bg-red-500/20 border border-red-500 rounded-lg flex items-center space-x-3 animate-fadeIn">
                      <FaExclamationCircle size={24}/>
                      <span className="text-white">
                        Please fill all the fields to continue.
                      </span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full px-8 py-4 bg-gradient-to-r from-[var(--accent-teal)] via-[var(--primary-violet)] to-[var(--accent-teal)] bg-size-200 bg-pos-0 hover:bg-pos-100 text-white rounded-lg shadow-lg transition-all duration-500 transform hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center group"
                    >
                      {loading ? (
                        <LoadingSpinner />
                      ) : (
                        <>
                          <span className="mr-2">Find Matching Companies</span>
                          <FaArrowRight size={24}/>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Home Button */}
        <div className="fixed bottom-6 right-6 z-10">
          <HomeButton />
        </div>
      </div>
    // </SubscriptionCheck>
  );
};

export default AIJobHunt;