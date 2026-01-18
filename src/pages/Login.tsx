import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Users, BarChart3, Lock, LogIn, Loader2 } from "lucide-react"; // Added Lock, LogIn, Loader2
import { useAuth } from "./AuthContext";

// --- Colors based on inspiration ---
const COLOR_PRIMARY = "#0000cc";
const COLOR_ACCENT_ICON = "text-red-500";

// Hardcoded credentials for testing
const HARDCODED_CREDENTIALS = {
  projectManager: {
    email: "pm@dotspeaks.com",
    password: "pm123456",
    role: "manager"
  },
  manager: {
    email: "manager@dotspeaks.com",
    password: "manager123",
    role: "manager"
  },
  employee: {
    email: "employee@dotspeaks.com",
    password: "employee123",
    role: "operator"
  }
};

export default function Login() {
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTypingEmail, setIsTypingEmail] = useState(false);
  const [isTypingPassword, setIsTypingPassword] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setUser } = useAuth();

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

  // Quick login function for hardcoded credentials
  const quickLogin = (credentialType: keyof typeof HARDCODED_CREDENTIALS) => {
    const credentials = HARDCODED_CREDENTIALS[credentialType];
    setEmail(credentials.email);
    setPassword(credentials.password);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast({
        title: "Error",
        description: "Please enter email and password",
        variant: "destructive",
      });
      return;
    }

    // Validate email format on client side
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid Email",
        description: "Please provide a valid email address",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // Call the dev-login API endpoint
      const response = await axios.post(
        `${API_BASE_URL}/auth/dev-login`,
        { email, password },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const data = response.data;

      // Store JWT and user info in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("userRole", data.role);
      localStorage.setItem("userEmail", data.email);
      localStorage.setItem("userId", data.userId);

      toast({
        title: "Login Successful",
        description: `Welcome back, ${data.name || data.email}!`,
      });

      setUser({
        id: data.userId,
        email: data.email,
        role: data.role.toLowerCase() as "manager" | "operator" | "project_manager",
      });

      // Redirect to role-based dashboard
      navigate(`/${data.role.toLowerCase()}`);
    } catch (err: any) {
      console.error("Login error:", err);

      // Extract error message from response
      const errorMessage = err.response?.data?.message
        || err.response?.data?.error
        || err.message
        || "Something went wrong";

      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // const roleCards = [
  //   // Operator: Use deep blue for icon when not selected
  //   { role: "operator" as const, title: "Operator", icon: Users, iconColor: COLOR_ACCENT_ICON  },
  //   // Manager: Use red for icon when not selected (as an accent)
  //   { role: "manager" as const, title: "Project Manager", icon: BarChart3, iconColor: COLOR_ACCENT_ICON },
  // ];

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 animate-gradient" />

      {/* Animated floating shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob" />
        <div className="absolute top-40 right-20 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-2000" />
        <div className="absolute bottom-20 left-40 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-30 animate-blob animation-delay-4000" />
      </div>

      {/* Geometric pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="1" fill="currentColor" className="text-blue-600" />
          </pattern>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="w-full max-w-md relative z-10">
        <Card
          className="shadow-2xl border-t-4 rounded-xl backdrop-blur-sm bg-white/90 border-0"
          style={{ borderTopColor: COLOR_PRIMARY }}
        >
          <CardHeader className="text-center space-y-2">
            <div className="mb-4">
              {/* Logo/Branding */}
              <div className="flex justify-center items-center gap-2 mb-2">
                <img
                  className="w-[12rem]"
                  src="https://i0.wp.com/dotspeaks.com/wp-content/uploads/2025/07/Dotspeaks-logo.png?fit=2560%2C591&ssl=1"
                  alt="Dotspeaks Logo"
                />
              </div>
            </div>
            <CardTitle className="text-2xl font-semibold" style={{ color: COLOR_PRIMARY }}>
              Sign In to Your Account
            </CardTitle>
            {/* <CardDescription className="text-gray-500">
              Select your role to access the correct dashboard.
            </CardDescription> */}
          </CardHeader>

          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              {/* <div className="space-y-3">
                <Label className="text-gray-700">Your Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  {roleCards.map((card) => {
                    const Icon = card.icon;
                    const isSelected = role === card.role;
                    return (
                      <div
                        key={card.role}
                        className={`p-4 border rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200 shadow-sm ${
                          isSelected
                            ? "border-[#0000cc] text-white font-semibold"
                            : "hover:bg-gray-100 border-gray-300 text-gray-700"
                        }`}
                        // Apply custom primary color background when selected
                        style={isSelected ? { backgroundColor: COLOR_PRIMARY } : {}}
                        onClick={() => setRole(card.role)}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`h-5 w-5 ${isSelected ? COLOR_ACCENT_ICON : card.iconColor}`} />
                          <span>{card.title}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div> */}

              <div className="space-y-2 relative">
                <Label
                  htmlFor="email"
                  className={`
                    font-medium transition-all duration-300
                    ${isTypingEmail || email
                      ? 'text-[#0000cc] text-xs -translate-y-1'
                      : 'text-gray-700'
                    }
                  `}
                >
                  Email
                </Label>
                <div className="relative">
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setIsTypingEmail(true);
                      setTimeout(() => setIsTypingEmail(false), 1000);
                    }}
                    autoComplete="email"
                    className={`
                      border-2 border-gray-300 
                      focus:border-[#0000cc] focus:ring-4 focus:ring-blue-100
                      transition-all duration-300 ease-in-out
                      hover:border-blue-400 hover:shadow-md
                      rounded-lg px-4 py-2.5
                      ${isTypingEmail
                        ? 'shadow-lg shadow-blue-200 border-blue-400 scale-[1.01]'
                        : ''
                      }
                    `}
                  />
                  {isTypingEmail && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 relative">
                <Label
                  htmlFor="password"
                  className={`
                    font-medium transition-all duration-300
                    ${isTypingPassword || password
                      ? 'text-[#0000cc] text-xs -translate-y-1'
                      : 'text-gray-700'
                    }
                  `}
                >
                  Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setIsTypingPassword(true);
                      setTimeout(() => setIsTypingPassword(false), 1000);
                    }}
                    autoComplete="current-password"
                    className={`
                      border-2 border-gray-300
                      focus:border-[#0000cc] focus:ring-4 focus:ring-blue-100
                      transition-all duration-300 ease-in-out
                      hover:border-blue-400 hover:shadow-md
                      rounded-lg px-4 py-2.5
                      ${isTypingPassword
                        ? 'shadow-lg shadow-blue-200 border-blue-400 scale-[1.01]'
                        : ''
                      }
                    `}
                  />
                  {isTypingPassword && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <div className="flex gap-1">
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                        <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                className="
                  w-full h-12 gap-2 text-lg font-semibold 
                  shadow-lg hover:shadow-xl
                  transition-all duration-300 ease-in-out
                  hover:scale-[1.02] active:scale-[0.98]
                  bg-gradient-to-r from-[#0000cc] to-[#0000ff]
                  hover:from-[#0000ff] hover:to-[#0000cc]
                  disabled:opacity-50 disabled:cursor-not-allowed
                  disabled:hover:scale-100
                  relative overflow-hidden
                  group
                "
                size="lg"
                disabled={loading}
              >
                {/* Shimmer effect */}
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-700" />

                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin text-white" />
                    <span className="text-white">Logging in...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="h-5 w-5 text-white transition-transform group-hover:translate-x-1" />
                    <span className="text-white">Login</span>
                  </>
                )}
              </Button>

            </form>

            {/* Quick Login Buttons for Testing */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-xs text-gray-500 mb-3 text-center">Quick Login (Development)</p>
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-sm"
                  onClick={() => quickLogin("projectManager")}
                >
                  <Users className="h-4 w-4 mr-2" />
                  Project Manager
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-sm"
                  onClick={() => quickLogin("manager")}
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Manager
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full text-sm"
                  onClick={() => quickLogin("employee")}
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Employee
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}