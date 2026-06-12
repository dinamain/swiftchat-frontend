import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import ChatRoom from "./pages/ChatRoom";
import ProtectedRoute from "./components/ProtectedRoute";
import NewChat from "./pages/NewChat";
import NewGroup from "./pages/NewGroup";
import GroupSettings from "./pages/GroupSettings";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:conversationId"
          element={
            <ProtectedRoute>
              <ChatRoom />
            </ProtectedRoute>
          }
        />
        <Route
  path="/new-chat"
  element={
    <ProtectedRoute>
      <NewChat />
    </ProtectedRoute>
  }
/>
<Route
  path="/new-group"
  element={
    <ProtectedRoute>
      <NewGroup />
    </ProtectedRoute>
  }
/>
<Route
  path="/chat/:conversationId/settings"
  element={
    <ProtectedRoute>
      <GroupSettings />
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;