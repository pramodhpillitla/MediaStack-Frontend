import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";

function PlaceholderPage({ title }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0f0f0f] text-zinc-100">
            <h1 className="text-2xl font-semibold">{title}</h1>
        </div>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Standalone Auth Routes */}
                    <Route path="/login" element={<PlaceholderPage title="Login" />} />
                    <Route path="/register" element={<PlaceholderPage title="Register" />} />

                    {/* Public App Routes */}
                    <Route path="/" element={<PlaceholderPage title="Home" />} />
                    <Route path="/watch/:videoId" element={<PlaceholderPage title="Watch" />} />
                    <Route path="/c/:username" element={<PlaceholderPage title="Channel" />} />

                    {/* Protected App Routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path="/upload" element={<PlaceholderPage title="Upload" />} />
                        <Route path="/studio" element={<PlaceholderPage title="Studio" />} />
                        <Route
                            path="/subscriptions"
                            element={<PlaceholderPage title="Subscriptions" />}
                        />
                        <Route path="/settings" element={<PlaceholderPage title="Settings" />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<PlaceholderPage title="404 - Not Found" />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
