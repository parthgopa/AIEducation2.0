import React from 'react';
import { FaSearch, FaCalendarAlt, FaTimes } from 'react-icons/fa';

const HistoryFilters = ({
    searchTerm,
    setSearchTerm,
    selectedDate,
    setSelectedDate,
    onClear
}) => {
    return (
        <div className="bg-gradient-to-r from-[var(--primary-black)]/80 to-[var(--primary-violet)]/10 p-3 rounded-2xl border border-white/5 backdrop-blur-md mb-3 shadow-xl">
            <div className="flex flex-col md:flex-row gap-4 items-center">

                {/* 1. Search Bar */}
                <div className="relative flex-1 w-full">
                    <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent-teal)]/60" />
                    <input
                        type="text"
                        placeholder="Search in prompts or AI responses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm focus:border-[var(--accent-teal)] outline-none transition-all placeholder:text-gray-600"
                    />
                </div>

                {/* 2. Calendar Date */}
                <div className="relative w-full md:w-56">
                    <FaCalendarAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--accent-teal)]/60" />
                    <input
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        onClick={(e) => e.target.showPicker()}   // 👈 this line forces calendar to open
                        className="w-full pl-12 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-sm focus:border-[var(--accent-teal)] outline-none transition-all appearance-none"
                        style={{ colorScheme: 'dark' }} // Makes the calendar icon white in most browsers
                    />
                </div>

                {/* 3. Clear Button */}
                {(searchTerm || selectedDate) && (
                    <button
                        onClick={onClear}
                        className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-red-400 hover:bg-red-400/10 rounded-xl transition-colors border border-red-400/20"
                    >
                        <FaTimes />
                        Clear
                    </button>
                )}
            </div>
        </div>
    );
};

export default HistoryFilters;