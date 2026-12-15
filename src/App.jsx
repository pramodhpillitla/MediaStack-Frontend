import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Watch from "./pages/Watch";
import Channel from "./pages/Channel";
import Upload from "./pages/Upload";
import Studio from "./pages/Studio";
import Subscriptions from "./pages/Subscriptions";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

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
                        <Route path="/" element={<Home />} />
                        <Route path="/watch/:videoId" element={<Watch />} />
                        <Route path="/c/:username" element={<Channel />} />

                        {/* Protected */}
                        <Route element={<ProtectedRoute />}>
                            <Route path="/upload" element={<Upload />} />
                            <Route path="/studio" element={<Studio />} />
                            <Route path="/subscriptions" element={<Subscriptions />} />
                            <Route path="/settings" element={<Settings />} />
                        </Route>
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<NotFound />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}
