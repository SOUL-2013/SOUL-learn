import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { WorkspaceProvider } from './context/WorkspaceContext';
import { PortalLayout } from './layouts/PortalLayout';
import { PublicLayout } from './layouts/PublicLayout';

import { HomePage } from './pages/public/HomePage';
import {
  AboutPage,
  ContactPage,
  FeaturesPage,
  HelpPage,
  PrivacyPage,
  TermsPage,
} from './pages/public/InfoPages';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';

import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import {
  StudentCoursesPage,
  StudentLessonsPage,
  StudentSubjectsPage,
} from './pages/student/AcademicsPages';
import { StudentExamsPage, StudentResultsPage } from './pages/student/ExamsPages';
import { AiTutorPage } from './pages/student/AiTutorPage';
import { CodingLabPage } from './pages/student/CodingLabPage';
import { StudentLibraryPage, StudentNotesPage } from './pages/student/NotesAndLibraryPages';
import { StudentFlashcardsPage, StudentStudyPlannerPage } from './pages/student/StudyToolsPages';
import {
  StudentAchievementsPage,
  StudentCommunityPage,
  StudentProfilePage,
  StudentSettingsPage,
} from './pages/student/CommunityAndAccountPages';

import {
  TeacherAnnouncementsPage,
  TeacherAssignmentsPage,
  TeacherClassesPage,
  TeacherCoursesPage,
  TeacherDashboardPage,
  TeacherExamsPage,
  TeacherLessonsPage,
  TeacherResultsPage,
  TeacherStudentsPage,
} from './pages/teacher/TeacherPages';

import {
  ParentAssignmentsPage,
  ParentDashboardPage,
  ParentProgressPage,
  ParentResultsPage,
  ParentSettingsPage,
} from './pages/parent/ParentPages';

import {
  AdminContentPage,
  AdminCoursesPage,
  AdminDashboardPage,
  AdminExamsPage,
  AdminModerationPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminSubjectsPage,
  AdminUsersPage,
} from './pages/admin/AdminPages';

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <WorkspaceProvider>
              <BrowserRouter>
                <Routes>
                  {/* Public Routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/features" element={<FeaturesPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/help" element={<HelpPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                  </Route>

                  {/* Student Portal */}
                  <Route
                    path="/student"
                    element={
                      <ProtectedRoute>
                        <PortalLayout portalRole="student" />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Navigate to="/student/dashboard" replace />} />
                    <Route path="dashboard" element={<StudentDashboardPage />} />
                    <Route path="courses" element={<StudentCoursesPage />} />
                    <Route path="subjects" element={<StudentSubjectsPage />} />
                    <Route path="lessons" element={<StudentLessonsPage />} />
                    <Route path="lessons/:lessonId" element={<StudentLessonsPage />} />
                    <Route path="notes" element={<StudentNotesPage />} />
                    <Route path="exams" element={<StudentExamsPage />} />
                    <Route path="results" element={<StudentResultsPage />} />
                    <Route path="ai-tutor" element={<AiTutorPage />} />
                    <Route path="coding-lab" element={<CodingLabPage />} />
                    <Route path="library" element={<StudentLibraryPage />} />
                    <Route path="study-planner" element={<StudentStudyPlannerPage />} />
                    <Route path="flashcards" element={<StudentFlashcardsPage />} />
                    <Route path="achievements" element={<StudentAchievementsPage />} />
                    <Route path="community" element={<StudentCommunityPage />} />
                    <Route path="profile" element={<StudentProfilePage />} />
                    <Route path="settings" element={<StudentSettingsPage />} />
                  </Route>

                  {/* Teacher Portal */}
                  <Route
                    path="/teacher"
                    element={
                      <ProtectedRoute>
                        <PortalLayout portalRole="teacher" />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Navigate to="/teacher/dashboard" replace />} />
                    <Route path="dashboard" element={<TeacherDashboardPage />} />
                    <Route path="classes" element={<TeacherClassesPage />} />
                    <Route path="students" element={<TeacherStudentsPage />} />
                    <Route path="courses" element={<TeacherCoursesPage />} />
                    <Route path="lessons" element={<TeacherLessonsPage />} />
                    <Route path="assignments" element={<TeacherAssignmentsPage />} />
                    <Route path="exams" element={<TeacherExamsPage />} />
                    <Route path="results" element={<TeacherResultsPage />} />
                    <Route path="announcements" element={<TeacherAnnouncementsPage />} />
                  </Route>

                  {/* Parent / Guardian Portal */}
                  <Route
                    path="/parent"
                    element={
                      <ProtectedRoute>
                        <PortalLayout portalRole="parent" />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Navigate to="/parent/dashboard" replace />} />
                    <Route path="dashboard" element={<ParentDashboardPage />} />
                    <Route path="progress" element={<ParentProgressPage />} />
                    <Route path="results" element={<ParentResultsPage />} />
                    <Route path="assignments" element={<ParentAssignmentsPage />} />
                    <Route path="settings" element={<ParentSettingsPage />} />
                  </Route>

                  {/* Administrator Portal */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <PortalLayout portalRole="admin" />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<Navigate to="/admin/dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="users" element={<AdminUsersPage />} />
                    <Route path="students" element={<AdminUsersPage roleFilter="student" />} />
                    <Route path="teachers" element={<AdminUsersPage roleFilter="teacher" />} />
                    <Route path="courses" element={<AdminCoursesPage />} />
                    <Route path="subjects" element={<AdminSubjectsPage />} />
                    <Route path="content" element={<AdminContentPage />} />
                    <Route path="exams" element={<AdminExamsPage />} />
                    <Route path="moderation" element={<AdminModerationPage />} />
                    <Route path="reports" element={<AdminReportsPage />} />
                    <Route path="settings" element={<AdminSettingsPage />} />
                  </Route>

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </BrowserRouter>
            </WorkspaceProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
