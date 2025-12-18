import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import APIService from "../../API";
import LoadingSpinner from "../../LoadingSpinner";
import ReactMarkdown from "react-markdown";
import HomeButton from "../../HomeButton";
// import { useAuth } from "../../../context/AuthContext";
//import SubscriptionCheck from "../Subscription/SubscriptionCheck";
import { FaCopy, FaFilePdf } from "react-icons/fa";
import { useAuth } from "../../../context/AuthContext";


const AICarrierGuidance = () => {
  const navigate = useNavigate();
  const { saveFeatureToDb , formData } = useAuth();
  const [plan, setPlan] = useState("none");
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState(false);
  const [downloadStarted, setDownloadStarted] = useState(false);
  const location = useLocation();
  const { language, userId } = location.state || { language: "English", userId: "" };
  // console.log(userId)
  const date = new Date().toISOString();
  const time = new Date().toTimeString();
  formData.activities.feature='AI Career Guidance'

  const fetchCareerGuidance = async () => {
    if (loading) {
      // Prevent multiple simultaneous calls
      let prompt = `"Provide an overview of AI career opportunities in India, including 
chip-level, fundamental model, and application segments. Include 
latest government initiatives, career maps for the next 10 years, 
free/paid learning resources, and in-demand AI jobs.

Please provide the latest information on the above in ${language} language.
Prepare your proper report which proper advice on the subject for date: ${date} and time: ${time}(dont display it in output)`;

      try {
        formData.activities.input=prompt;
        await APIService({ question: prompt, onResponse: handleOnResponse });
      } catch (error) {
        console.error("Error calling API service:", error);
        setLoading(false);
      }
    }
  };

  // Use effect to fetch career guidance once subscription is confirmed
  useEffect(() => {
    if (!userId){
      navigate('/login');
    }
    fetchCareerGuidance();
  }, []); // Remove loading from dependencies to prevent continuous calls

  const handleOnResponse = (response) => {
    try {
      const text = response?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        setPlan(text);
        formData.userId=userId;
        formData.activities.output = text;
        formData.activities.token.input=response.usageMetadata.promptTokenCount;
        formData.activities.token.output=response.usageMetadata.candidatesTokenCount;
        formData.activities.token.total=response.usageMetadata.totalTokenCount;
      } else {
        setPlan("Sorry, no guidance available right now.");
      }
      setLoading(false);
    } catch (error) {
      console.error("Error fetching response:", error);
      setPlan(
        "An error occurred while processing your request. Please try again later."
      );
      setLoading(false);
    }
    finally{
      // console.log(formData)
      // backend APi call
      const response = saveFeatureToDb(formData);

    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(plan);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleDownloadPdf = () => {
    setDownloadStarted(true);

    import("jspdf").then(({ default: jsPDF }) => {
      import("html2canvas").then(({ default: html2canvas }) => {
        try {
          const contentElement = document.getElementById("ai-career-content");
          if (!contentElement) {
            console.error("Content element not found");
            setDownloadStarted(false);
            return;
          }

          // Create PDF with A4 dimensions
          const pdf = new jsPDF("p", "mm", "a4");
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const margin = 15; // margin in mm

          // Add header
          pdf.setFontSize(18);
          pdf.setTextColor(23, 162, 184); // Teal color
          pdf.text("AI Career Opportunities", pageWidth / 2, margin, {
            align: "center",
          });

          // Add date
          pdf.setFontSize(10);
          pdf.setTextColor(100, 100, 100); // Gray
          pdf.text(
            `Generated on: ${new Date().toLocaleDateString()}`,
            margin,
            margin + 10
          );

          // Add line
          pdf.setDrawColor(23, 162, 184); // Teal
          pdf.line(margin, margin + 15, pageWidth - margin, margin + 15);

          // Convert content to canvas
          html2canvas(contentElement, {
            scale: 2, // Higher scale for better quality
            useCORS: true,
            logging: false,
            backgroundColor: "#ffffff",
          }).then((canvas) => {
            // Calculate the number of pages needed
            const imgData = canvas.toDataURL("image/png");
            const imgWidth = pageWidth - margin * 2;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            let heightLeft = imgHeight;
            let position = margin + 20; // Start position after header

            // Add first page
            pdf.addImage(imgData, "PNG", margin, position, imgWidth, imgHeight);
            heightLeft -= pageHeight - position - margin;

            // Add subsequent pages if needed
            while (heightLeft > 0) {
              position = margin;
              pdf.addPage();
              pdf.addImage(
                imgData,
                "PNG",
                margin,
                position - imgHeight + heightLeft,
                imgWidth,
                imgHeight
              );
              heightLeft -= pageHeight - margin * 2;
            }

            // Add footer to all pages
            const pageCount = pdf.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
              pdf.setPage(i);
              pdf.setFontSize(8);
              pdf.setTextColor(100, 100, 100);
              pdf.text(
                `Page ${i} of ${pageCount} | MeriShiksha AI Career Guidance`,
                pageWidth / 2,
                pageHeight - 10,
                { align: "center" }
              );
            }

            // Save the PDF
            pdf.save(
              `AI_Career_Opportunities_${language}_${new Date()
                .toISOString()
                .slice(0, 10)}.pdf`
            );
            setDownloadStarted(false);
          });
        } catch (error) {
          console.error("Error generating PDF:", error);
          setDownloadStarted(false);
        }
      });
    });
  };

  return (
    <div className="min-h-screen w-screen bg-[var(--primary-black)] text-white py-16 px-4">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute top-20 left-10 w-64 h-64 bg-[var(--accent-teal)]/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-[var(--primary-violet)]/20 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">
          <span className="text-[var(--accent-teal)]">AI Career</span> Guidance
        </h1>
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-[var(--accent-teal)] via-white to-[var(--primary-violet)]">
            AI Career Opportunities
          </h1>
          <p className="text-xl text-teal-100 max-w-3xl mx-auto">
            Comprehensive guide to AI career paths in India
          </p>
        </div>

        {/* Content Section */}
        <div className="mt-8 bg-gradient-to-br from-[var(--primary-black)]/80 to-[var(--primary-violet)]/20 p-6 rounded-xl border border-[var(--accent-teal)]/20 relative overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <LoadingSpinner />
              <p className="mt-4 text-lg text-[var(--accent-teal)]">
                Generating AI Career Guidance...
              </p>
            </div>
          ) : (
            <div>
              <div className="absolute top-4 right-4 flex space-x-2">
                <button
                  onClick={handleCopyToClipboard}
                  className="p-2 bg-[var(--primary-violet)]/30 hover:bg-[var(--primary-violet)]/50 rounded-lg transition-all duration-300"
                  title="Copy to clipboard"
                >
                  <FaCopy className="text-[var(--accent-teal)]" />
                </button>
                {copySuccess && (
                  <span className="absolute -top-8 right-0 text-sm bg-[var(--accent-teal)] text-[var(--primary-black)] px-2 py-1 rounded">
                    Copied!
                  </span>
                )}
              </div>
              <div
                id="ai-career-content"
                className="prose prose-invert max-w-none prose-headings:text-[var(--accent-teal)] prose-a:text-[var(--accent-teal)]"
              >
                {plan === "none" ? (
                  <p>
                    No content generated yet. Please wait while we prepare your
                    career guidance.
                  </p>
                ) : (
                  <ReactMarkdown>{plan}</ReactMarkdown>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons - Only show when not loading */}
        {!loading && (
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
            <button
              onClick={handleCopyToClipboard}
              className="px-6 py-3 bg-[var(--primary-black)] border border-[var(--accent-teal)] text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 flex items-center justify-center space-x-2"
            >
              {copySuccess ? (
                <>
                  <FaCopy className="mr-2" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <FaCopy className="mr-2" />
                  <span>Copy to Clipboard</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={downloadStarted}
              className="px-6 py-3 bg-gradient-to-r from-[var(--primary-violet)] to-[var(--accent-teal)] text-white rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[var(--accent-teal)] focus:ring-opacity-50 disabled:opacity-70 flex items-center justify-center space-x-2"
            >
              {downloadStarted ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Preparing PDF...</span>
                </div>
              ) : (
                <>
                  <FaFilePdf className="mr-2" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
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

export default AICarrierGuidance;
