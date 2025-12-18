import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../api/axios";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [Loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // form data to save in database
  let formData = {
    userId :'', 
    activities: {
      feature:'',
      input : '' , 
      output : '' , 
      token:{
        input : '', 
        output : '', 
        total : ''
      }
    },
  };

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("userId");
    if (storedUser) {
      try {
        api.post("/api/user/get-user-details", { userId: JSON.parse(storedUser) })
          .then(response => {
            console.log(response);
            // Set current user from the API response
            setCurrentUser(response.data.user);
          })
          .catch(error => {
            console.error("Error fetching user details:", error);
            // Fallback to stored user data if API fails
            setCurrentUser(JSON.parse(storedUser));
          })
          .finally(() => {
            setLoading(false);
          });
      } catch (error) {
        console.error("Error parsing stored user:", error);
        setCurrentUser(JSON.parse(storedUser));
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const response = await api.post("/api/user/login", { email, password });
      
      // Store token and user data
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("userId", JSON.stringify(response.data.user.id));
      
      // console.log(response.data.user.id)
      setCurrentUser(response.data.user);
      console.log(response)
      return response;
    } catch (err) {
      setError(err.response?.data?.error || "An error occurred during login");
      throw err;
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const response = await api.post("/api/user/register", userData);
      
      // Store token and user data
      
      setCurrentUser(response.data.user);
      return response.data.user;
    } catch (err) {
      setError(err.response?.data?.error || "An error occurred during registration");
      throw err;
    }
  };

  const logout = () => {
    // Remove token and user data from localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    // Refresh page.
    window.location.reload();
    setCurrentUser(null);
  };

  const updateProfile = async (userData) => {
    setError(null);
    try {
      // If userData is directly provided (e.g., from API response), use it directly
      if (!userData.hasOwnProperty('name')) {
        console.log('Updating user profile with API data:', userData);
        // Update user data in localStorage
        const updatedUser = { ...currentUser, ...userData };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        
        setCurrentUser(updatedUser);
        return updatedUser;
      }
      
      // Otherwise, make an API call to update the profile
      console.log('Updating user profile with form data');
      const response = await api.put("/api/user/profile", userData);
      
      // Update user data in localStorage
      // localStorage.setItem("user", JSON.stringify(response.data));
      
      setCurrentUser(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.error || "An error occurred while updating profile");
      throw err;
    }
  };

  const isUserLoggedIn = (currentuser) => {
    if (!currentuser) return false;
    if (!currentuser.id) return false;
    return true;
  };

  const saveFeatureToDb= async (formData)=>  {
    setError(null);
    try {
      const response = await api.post("/api/userfeature/save-feature", formData);
      
      return response;
    } catch (err) {
      setError(err.response?.data?.error || "An error occurred while saving to Database");
      throw err;
    }
    
  }

  const value = {
    formData,
    currentUser,
    Loading,
    error,
    login,
    register,
    logout,
    updateProfile,
    isUserLoggedIn,
    saveFeatureToDb
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
