/**
 * App.jsx — Root application component
 *
 * Handles top-level view routing and shared navigation state.
 * In a future phase, replace the view-state router with
 * React Router v6: <BrowserRouter> + <Routes> + <Route>.
 */

import { useState } from "react";
import Navbar   from "@/components/layout/Navbar.jsx";
import Footer   from "@/components/layout/Footer.jsx";
import HomePage            from "@/pages/Home.jsx";
import SubmitComplaintPage from "@/pages/SubmitComplaint.jsx";
import SuccessPage         from "@/pages/SuccessPage.jsx";
import TrackComplaintPage  from "@/pages/TrackComplaint.jsx";

export default function App() {
  // ── Routing state ────────────────────────────────────────────
  const [view, setView]               = useState("home");
  const [complaintId, setComplaintId] = useState(null);   // ID returned after submission
  const [trackInitId, setTrackInitId] = useState(null);   // Pre-fill ID on track page

  /**
   * navigate(page, param?)
   *   page  — one of: "home" | "submit" | "success" | "track"
   *   param — optional data passed to target page (e.g. complaint ID)
   */
  const navigate = (page, param = null) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTrackInitId(page === "track" ? param : null);
    setView(page);
  };

  /** Called by ComplaintForm after a successful API response */
  const handleSuccess = (id) => {
    setComplaintId(id);
    navigate("success");
  };

  // ── Render ────────────────────────────────────────────────────
  return (
    <>
      <Navbar onNavigate={navigate} />
      <main id="main-content">
        {view === "home"    && <HomePage            onNavigate={navigate} />}
        {view === "submit"  && <SubmitComplaintPage onSuccess={handleSuccess} onNavigate={navigate} />}
        {view === "success" && <SuccessPage         complaintId={complaintId} onNavigate={navigate} />}
        {view === "track"   && <TrackComplaintPage  initialId={trackInitId}   onNavigate={navigate} />}
      </main>
      <Footer />
    </>
  );
}
