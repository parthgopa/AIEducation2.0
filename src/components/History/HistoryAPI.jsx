import axios from "axios";

const HistoryAPI = {
  // Fetch user history from backend
  getUserHistory: async (userId) => {
    try {
      const response = await axios.get(`/api/user/user-history/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching user history:", error);
      throw error;
    }
  },

  // Get user history by date range
  getUserHistoryByDateRange: async (userId, startDate, endDate) => {
    try {
      const response = await axios.get(`/api/user-history/${userId}`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching user history by date range:", error);
      throw error;
    }
  },

  // Search user history
  searchUserHistory: async (userId, searchTerm) => {
    try {
      const response = await axios.get(`/api/user-history/${userId}/search`, {
        params: { searchTerm }
      });
      return response.data;
    } catch (error) {
      console.error("Error searching user history:", error);
      throw error;
    }
  },

  // Delete a specific history item
  deleteHistoryItem: async (userId, itemId) => {
    try {
      const response = await axios.delete(`/api/user-history/${userId}/${itemId}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting history item:", error);
      throw error;
    }
  },

  // Clear all user history
  clearUserHistory: async (userId) => {
    try {
      const response = await axios.delete(`/api/user-history/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error clearing user history:", error);
      throw error;
    }
  }
};

export default HistoryAPI;
