import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";

function PlaceholderPage({ title }) {
    return (
        <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
            <h1 className="text-2xl font-semibold text-zinc-100">{title}</h1>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Standalone Auth Routes */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Main App Shell Routes */}
                    <Route element={<AppLayout />}>
                        {/* Public */}
                        <Route path="/" element={<PlaceholderPage title="Home" />} />
                        <Route
                            path="/watch/:videoId"
                            element={<PlaceholderPage title="Watch" />}
                        />
                        <Route
                            path="/c/:username"
                            element={<PlaceholderPage title="Channel" />}
                        />

                        {/* Protected */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/upload" element={<PlaceholderPage title="Upload" />} />
                            <Route path="/studio" element={<PlaceholderPage title="Studio" />} />
                            <Route
                                path="/subscriptions"
                                element={<PlaceholderPage title="Subscriptions" />}
                            />
                            <Route
                                path="/settings"
                                element={<PlaceholderPage title="Settings" />}
                            />
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<PlaceholderPage title="404 - Not Found" />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
