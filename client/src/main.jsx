import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import "./index.css";

import PrivateRoute from "./components/PrivateRoute";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import StudentsPage from "./pages/StudentsPage";
import StudentDetailPage from "./pages/StudentDetailPage";
import TeachersPage from "./pages/TeachersPage";
import TeacherDetailPage from "./pages/TeacherDetailPage";
import ClassesPage from "./pages/ClassesPage";
import AttendancePage from "./pages/AttendancePage";
import ClassDetailPage from "./pages/ClassDetailPage";
import ChangePasswordPage from "./pages/ChangePasswordPage";
import MarksEntryPage from "./pages/MarksEntryPage";
import StudentReportCardPage from "./pages/StudentReportCardPage";

import StudentDashboardPage from "./pages/StudentDashboardPage";
import MyProfilePage from "./pages/MyProfilePage";
import MyAttendancePage from "./pages/MyAttendancePage";
import MyReportCardPage from "./pages/MyReportCardPage";
import AnnouncementsPage from "./pages/AnnouncementsPage";
import AssignmentsPage from "./pages/AssignmentsPage";
import FeesPage from "./pages/FeesPage";
import MyFeesPage from "./pages/MyFeesPage";
import TimetablePage from "./pages/TimetablePage";
import MyLeavesPage from "./pages/MyLeavesPage";
import LeaveRequestsPage from "./pages/LeaveRequestsPage";


// Decide which dashboard to show based on role in localStorage
function RootDashboardWrapper() {
  let role = "UNKNOWN";

  const raw = localStorage.getItem("user");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      role = parsed.role || "UNKNOWN";
    } catch {
      role = "UNKNOWN";
    }
  }

  if (role === "STUDENT") {
    return <StudentDashboardPage />;
  }

  // Default: admin / teacher dashboard
  return <DashboardPage />;
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route path="/login" element={<LoginPage />} />

        {/* PROTECTED */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <RootDashboardWrapper />
            </PrivateRoute>
          }
        />

        {/* Admin / Teacher management pages */}
        <Route
          path="/students"
          element={
            <PrivateRoute>
              <StudentsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/students/:id"
          element={
            <PrivateRoute>
              <StudentDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/teachers"
          element={
            <PrivateRoute>
              <TeachersPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/teachers/:id"
          element={
            <PrivateRoute>
              <TeacherDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/classes"
          element={
            <PrivateRoute>
              <ClassesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/classes/:id"
          element={
            <PrivateRoute>
              <ClassDetailPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/attendance"
          element={
            <PrivateRoute>
              <AttendancePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/account/change-password"
          element={
            <PrivateRoute>
              <ChangePasswordPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/marks"
          element={
            <PrivateRoute>
              <MarksEntryPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/students/:id/report"
          element={
            <PrivateRoute>
              <StudentReportCardPage />
            </PrivateRoute>
          }
        />

        {/* Student self-service pages */}
        <Route
          path="/my/profile"
          element={
            <PrivateRoute>
              <MyProfilePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/my/attendance"
          element={
            <PrivateRoute>
              <MyAttendancePage />
            </PrivateRoute>
          }
        />
        <Route
          path="/my/report"
          element={
            <PrivateRoute>
              <MyReportCardPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/announcements"
          element={
            <PrivateRoute>
              <AnnouncementsPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/assignments"
          element={
            <PrivateRoute>
              <AssignmentsPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/fees"
          element={
            <PrivateRoute>
              <FeesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/my/fees"
          element={
            <PrivateRoute>
              <MyFeesPage />
            </PrivateRoute>
          }
        />
        <Route
          path="/timetable"
          element={
            <PrivateRoute>
                <TimetablePage />
            </PrivateRoute>
          }
        />

        <Route
          path="/my/leaves"
          element={
            <PrivateRoute>
                <MyLeavesPage />
            </PrivateRoute>
          }
        />

        <Route
          path="/leaves"
          element={
            <PrivateRoute>
                  <LeaveRequestsPage />
            </PrivateRoute>
          }
        />






        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
