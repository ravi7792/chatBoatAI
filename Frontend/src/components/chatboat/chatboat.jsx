import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Nav from "../nav/nav";
import Workspace from "../workspace/workspace";
import Mascot from "../mascot/mascot";
import { createReply } from "../../utils/chatReplies";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const usernameSchema = z
  .string()
  .trim()
  .min(3, "Username must be at least 3 characters.")
  .max(30, "Username must be 30 characters or less.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Use letters, numbers, underscores or hyphens.");

const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Password is required."),
});

const registerSchema = z.object({
  username: usernameSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Za-z]/, "Password must include at least one letter.")
    .regex(/[0-9]/, "Password must include at least one number."),
});

const forgotSchema = z.object({
  username: usernameSchema,
  new_password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[A-Za-z]/, "Password must include at least one letter.")
    .regex(/[0-9]/, "Password must include at least one number."),
});

export default function Chatboat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [provider, setProvider] = useState("gemini");
  const [token, setToken] = useState(() => localStorage.getItem("accessToken") || "");
  const [authMode, setAuthMode] = useState("login");
  const [authError, setAuthError] = useState("");
  const [forgotStatus, setForgotStatus] = useState("");

  useEffect(() => {
    if (!forgotStatus) return undefined;
    const timeoutId = window.setTimeout(() => setForgotStatus(""), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [forgotStatus]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(authMode === "register" ? registerSchema : loginSchema),
    mode: "onBlur",
  });

  const forgotForm = useForm({
    resolver: zodResolver(forgotSchema),
    mode: "onBlur",
  });

  async function resetPassword(values) {
    setAuthError("");
    setForgotStatus("");
    try {
      const response = await fetch(`${API_URL}/auth/reset-password/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Password could not be reset.");
      setForgotStatus(data.detail);
      forgotForm.reset();
      reset();
      setAuthMode("login");
    } catch (error) {
      setAuthError(error.message);
    }
  }

  async function authenticate(values) {
    setAuthError("");

    try {
      if (authMode === "register") {
        const registerResponse = await fetch(`${API_URL}/auth/register/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        if (!registerResponse.ok) {
          const data = await registerResponse.json();
          throw new Error(data.detail || "Could not create account.");
        }
      }

      const response = await fetch(`${API_URL}/auth/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Invalid username or password.");
      }

      const data = await response.json();
      localStorage.setItem("accessToken", data.access);
      localStorage.setItem("refreshToken", data.refresh);
      setToken(data.access);
    } catch (error) {
      setAuthError(error.message);
    }
  }

  function logout() {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setToken("");
    setMessages([]);
  }

  async function sendMessage(event) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || isTyping || !token) return;

    setMessages((current) => [...current, { id: Date.now(), sender: "user", text }]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch(`${API_URL}/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: text, provider }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not get a response.");

      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, sender: "bot", text: data.reply || createReply(text) },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, sender: "bot", text: error.message },
      ]);
    } finally {
      setIsTyping(false);
    }
  }

  if (!token) {
    if (authMode === "forgot") {
      return (
        <main className="auth-shell">
          <section className="auth-panel auth-panel-compact">
            <div className="auth-brand" aria-label="CHRIMP AI">
              <span className="auth-brand-mark">◆</span>
              <span>CHRIMP AI</span>
            </div>
            <div className="auth-showcase">
              <Mascot />
            </div>
            <form className="auth-card" onSubmit={forgotForm.handleSubmit(resetPassword)} noValidate>
              <div className="auth-card-heading">
                <span className="auth-eyebrow">Account recovery</span>
                <h2>Reset your password</h2>
                <p>Enter your username and choose a new password.</p>
              </div>
              <label className="auth-field">
                <span>Username</span>
                <input
                  {...forgotForm.register("username")}
                  placeholder="Enter your username"
                  autoComplete="username"
                />
                {forgotForm.formState.errors.username && (
                  <small className="auth-field-error">{forgotForm.formState.errors.username.message}</small>
                )}
              </label>
              <label className="auth-field">
                <span>New password</span>
                <input {...forgotForm.register("new_password")} type="password" autoComplete="new-password" />
                {forgotForm.formState.errors.new_password && (
                  <small className="auth-field-error">{forgotForm.formState.errors.new_password.message}</small>
                )}
              </label>
              {authError && <p className="auth-error" role="alert">{authError}</p>}
              {forgotStatus && <p className="auth-success" role="status">{forgotStatus}</p>}
              <button className="auth-submit" type="submit" disabled={forgotForm.formState.isSubmitting}>
                {forgotForm.formState.isSubmitting ? "Please wait..." : "Reset password"}
              </button>
              <p className="auth-switch">
                <button type="button" onClick={() => { setAuthMode("login"); setAuthError(""); setForgotStatus(""); reset(); }}>
                  Back to sign in
                </button>
              </p>
            </form>
          </section>
        </main>
      );
    }

    return (
      <main className="auth-shell">
        <section className="auth-panel">
          <div className="auth-brand" aria-label="CHRIMP AI">
            <span className="auth-brand-mark">◆</span>
            <span>CHRIMP AI</span>
          </div>

          <div className="auth-showcase">
            <div className="auth-orbit orbit-one" />
            <div className="auth-orbit orbit-two" />
            <Mascot />
            <div className="auth-showcase-copy">
              <h1>Your ideas deserve<br />a smarter conversation.</h1>
              <p>Chat, explore and get things done with your AI companion.</p>
            </div>
          </div>

          <form className="auth-card" onSubmit={handleSubmit(authenticate)} noValidate>
            <div className="auth-card-heading">
              <span className="auth-eyebrow">{authMode === "login" ? "Welcome back" : "Get started"}</span>
              <h2>{authMode === "login" ? "Sign in to CHRIMP" : "Create your account"}</h2>
              <p>{authMode === "login" ? "Continue your AI conversations." : "Start chatting with your AI companion."}</p>
              {forgotStatus && authMode === "login" && <p className="auth-success" role="status">{forgotStatus}</p>}
            </div>

            <label className="auth-field">
              <span>Username</span>
              <input
                {...register("username")}
                placeholder="Enter your username"
                autoComplete="username"
                aria-invalid={Boolean(errors.username)}
              />
              {errors.username && <small className="auth-field-error">{errors.username.message}</small>}
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                {...register("password")}
                placeholder="Enter your password"
                type="password"
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
                aria-invalid={Boolean(errors.password)}
              />
              {errors.password && <small className="auth-field-error">{errors.password.message}</small>}
            </label>

            {authMode === "login" && (
              <div className="auth-options">
                <label><input type="checkbox" /> Remember me</label>
                <button type="button" onClick={() => { setAuthError(""); setForgotStatus(""); reset(); setAuthMode("forgot"); }}>
                  Forgot password?
                </button>
              </div>
            )}

            {authError && <p className="auth-error" role="alert">{authError}</p>}

            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Please wait..." : (authMode === "login" ? "Sign in" : "Create account")}
            </button>

            <p className="auth-switch">
              {authMode === "login" ? "New to CHRIMP?" : "Already have an account?"}
              <button type="button" onClick={() => {
                setAuthError("");
                reset();
                setAuthMode((mode) => mode === "login" ? "register" : "login");
              }}>
                {authMode === "login" ? "Create account" : "Sign in"}
              </button>
            </p>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className={`app-shell ${isSidebarOpen ? "" : "sidebar-collapsed"}`}>
      <Nav
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
        onLogout={logout}
      />
      <Workspace
        messages={messages}
        input={input}
        setInput={setInput}
        isTyping={isTyping}
        sendMessage={sendMessage}
        provider={provider}
        setProvider={setProvider}
      />
    </main>
  );
}
