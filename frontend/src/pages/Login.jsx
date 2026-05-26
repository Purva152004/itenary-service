import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      await login({
  email: form.email.trim().toLowerCase(),
  password: form.password
});
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page auth-page">
      <motion.form className="auth-card" onSubmit={submit} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">Welcome back</span>
        <h1>Login to TripForge</h1>

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={update} required />
        </label>

        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={update} required />
        </label>

        <button className="btn primary full" disabled={loading} type="submit">
          <LogIn size={18} />
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="muted">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </motion.form>
    </main>
  );
};

export default Login;