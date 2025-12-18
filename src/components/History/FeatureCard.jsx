import ReactMarkdown from 'react-markdown';
import { FaCopy } from 'react-icons/fa';

// Use destructuring { data } to get the array directly from props
const FeatureCard = ({ data, copyToClipboard }) => {
    // Safety check: If data is undefined or not an array, show a loader or nothing
    if (!data || !Array.isArray(data)) {
        return <div className="text-gray-400">No history found.</div>;
    }

    return (
        <div className="w-full p-4">
            {data.map((day) => (
                <div key={day._id} className="mb-12">
                    {/* Date Header */}
                    <div className="flex items-center mb-2 sticky top-0 bg-[var(--primary-black)] py-2 px-2 z-10 border-b border-[var(--accent-teal)]/20">
                        <h2 className="text-2xl font-bold text-[var(--accent-teal)]">
                            {day.date}
                        </h2>
                        <span className="ml-4 px-2 py-1 bg-[var(--primary-violet)]/20 text-[var(--accent-teal)] text-xs rounded-full border border-[var(--accent-teal)]/30">
                            {day.activities?.length || 0} Actions
                        </span>
                    </div>

                    <div className="space-y-6">
                        {day.activities && day.activities.map((activity, index) => (
                            <div
                                key={`${day._id}-${index}`}
                                className="bg-gradient-to-br from-[var(--primary-black)]/80 to-[var(--primary-violet)]/10 p-3 rounded-xl border border-white/5 backdrop-blur-md hover:border-[var(--accent-teal)]/30 transition-all shadow-xl"
                            >
                                {/* Activity Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-white mb-1">
                                            {activity.feature}
                                        </h3>
                                        <p className="text-xs text-gray-500">
                                            {/* Converts MongoDB timestamp to readable time */}
                                            {new Date(activity.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => copyToClipboard(activity.output)}
                                        className="p-2 hover:bg-white/10 rounded-lg text-[var(--accent-teal)] transition-colors"
                                        title="Copy Response"
                                    >
                                        <FaCopy size={18} />
                                    </button>
                                </div>

                                {/* Input Section */}
                                <div className="mb-2">
                                    <span className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">Your Prompt</span>
                                    <p className="mt-1 text-sm text-gray-400 leading-relaxed bg-black/20 p-2 rounded-lg border border-white/5">
                                        {activity.input.length >200 ? activity.input.substring(0,200) + '...' : activity.input}
                                    </p>
                                </div>

                                {/* Output Section */}
                                <div className="mb-0">
                                    <span className="text-[10px] uppercase tracking-widest text-[var(--accent-teal)] font-bold">AI Response</span>
                                    <div className="mt-1 text-gray-300">
                                        <ReactMarkdown className="prose prose-invert prose-sm max-w-none">
                                            {/* If output length greater than 300 then show ....*/}
                                            {/* {activity.output.length > 300 ? activity.output.substring(0, 300) + '...' : activity.output} */}
                                            {activity.output.length >300 ? activity.output.substring(0,300) + '...' : activity.output}
                                        </ReactMarkdown>
                                    </div>
                                </div>

                                {/* Footer / Tokens
                                <div className="flex items-center gap-4 mt-6 pt-4 border-t border-white/5">
                                    <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                        <span className="w-2 h-2 rounded-full bg-green-500/50"></span>
                                        Status: {activity.action}
                                    </div>
                                    <div className="text-[10px] text-gray-500 ml-auto">
                                        Tokens: <span className="text-gray-300">{activity.tokens?.total || 0}</span>
                                    </div>
                                </div> */}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default FeatureCard;