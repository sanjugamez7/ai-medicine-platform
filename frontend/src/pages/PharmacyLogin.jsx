import React, { useState } from "react";
import axios from "axios";

function PharmacyLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
        role: "pharmacy"
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userId", res.data.user._id);
      localStorage.setItem("role", res.data.user.role);
      window.location.href = "/pharmacy-orders";
    } catch (error) {
      const message = error?.response?.data?.message || "Login failed";
      alert(message);
    }
  };

  return (
    <div>
      <h2>Pharmacy Login</h2>

      <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />

      <input
        type="password"
        placeholder="Password"
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

export default PharmacyLogin;
