import { Route, BrowserRouter as Router, Routes, Navigate } from "react-router-dom"
import GitHubCorner from "./components/GitHubCorner"
import Toast from "./components/toast/Toast"
import EditorPage from "./pages/EditorPage"
import HomePage from "./pages/HomePage"
import LandingPage from "./pages/LandingPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"
import AdminPage from "./pages/AdminPage"
import MyFilesPage from "./pages/MyFilesPage"
import FileEditorPage from "./pages/FileEditorPage"
import RequireAuth from "./components/auth/RequireAuth"
import { useAuth } from "./context/AuthContext"

const RootRoute = () => {
    const { user, loading } = useAuth()
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-dark text-light">
                <p>Loading...</p>
            </div>
        )
    }
    return user ? <Navigate to="/rooms" replace /> : <LandingPage />
}

const App = () => {
    return (
        <>
            <Router basename={import.meta.env.BASE_URL}>
                <Routes>
                    <Route path="/" element={<RootRoute />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignupPage />} />
                    <Route
                        path="/rooms"
                        element={
                            <RequireAuth>
                                <HomePage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/files"
                        element={
                            <RequireAuth>
                                <MyFilesPage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/files/:id"
                        element={
                            <RequireAuth>
                                <FileEditorPage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/editor/:roomId"
                        element={
                            <RequireAuth>
                                <EditorPage />
                            </RequireAuth>
                        }
                    />
                    <Route
                        path="/admin"
                        element={
                            <RequireAuth requireAdmin>
                                <AdminPage />
                            </RequireAuth>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </Router>
            <Toast />
            <GitHubCorner />
        </>
    )
}

export default App
