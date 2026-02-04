import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();
export function useAuth() { return useContext(AuthContext); }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });
  const [userData, setUserData] = useState(() => {
    const saved = localStorage.getItem("userData");
    return saved ? JSON.parse(saved) : null;
  });
  const [loading] = useState(false);

  const login = (email, role = "Student") => {
    const mockUser = { uid: "mock-uid", email };
    const mockUserData = { role, email, displayName: email.split("@")[0] };
    setUser(mockUser);
    setUserData(mockUserData);
    localStorage.setItem("user", JSON.stringify(mockUser));
    localStorage.setItem("userData", JSON.stringify(mockUserData));
  };

  const logout = () => {
    setUser(null);
    setUserData(null);
    localStorage.removeItem("user");
    localStorage.removeItem("userData");
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
