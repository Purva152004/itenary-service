import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
     await register({
  name: form.name.trim(),
  email: form.email.trim().toLowerCase(),
  password: form.password
});
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page auth-page">
      <motion.form className="auth-card" onSubmit={submit} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="eyebrow">Create your workspace</span>
        <h1>Start planning smarter</h1>

        <label>
          Name
          <input name="name" value={form.name} onChange={update} required />
        </label>

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={update} required />
        </label>

        <label>
          Password
          <input name="password" type="password" minLength="6" value={form.password} onChange={update} required />
        </label>

        <button className="btn primary full" disabled={loading} type="submit">
          <UserPlus size={18} />
          {loading ? "Creating..." : "Create account"}
        </button>

        <p className="muted">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </motion.form>
    </main>
  );
};

export default Register;