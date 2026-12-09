import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CourseProvider } from './context/CourseContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { DepartmentsManagerPage } from './pages/admin/DepartmentsManagerPage';
import { CoursesManagerPage } from './pages/admin/CoursesManagerPage';
import { UsersManagerPage } from './pages/admin/UsersManagerPage';
import { AdminStaffProvisioningPage } from './pages/admin/AdminStaffProvisioningPage';
import { DatabaseSyncPage } from './pages/admin/DatabaseSyncPage';

// HOD Pages
import { HodDashboardPage } from './pages/hod/HodDashboardPage';
import { HodAllocationsPage } from './pages/hod/HodAllocationsPage';

// Teacher Pages
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { CourseOverviewPage } from './pages/teacher/CourseOverviewPage';
import { SyllabusExplorerPage } from './pages/teacher/SyllabusExplorerPage';
import { ChallengeLibraryPage } from './pages/teacher/ChallengeLibraryPage';
import { StudentAttemptsPage } from './pages/teacher/StudentAttemptsPage';
import { EvaluationPage } from './pages/teacher/EvaluationPage';
import { ClassAnalyticsPage } from './pages/teacher/ClassAnalyticsPage';
import { SupervisedLabsManagerPage } from './pages/teacher/SupervisedLabsManagerPage';
import { AttendanceManagerPage } from './pages/teacher/AttendanceManagerPage';

// Student Pages
import { StudentDashboardPage } from './pages/student/StudentDashboardPage';
import { MyChallengesPage } from './pages/student/MyChallengesPage';
import { PracticalWorkspacePage } from './pages/student/PracticalWorkspacePage';
import { MyResultsPage } from './pages/student/MyResultsPage';
import { SkillProfilePage } from './pages/student/SkillProfilePage';
import { RecommendationsPage } from './pages/student/RecommendationsPage';
import { SupervisedLabsStudentPage } from './pages/student/SupervisedLabsStudentPage';
import { StudentFacultyAttendancePage } from './pages/student/StudentFacultyAttendancePage';
import { ProfilePage } from './pages/ProfilePage';
import { VirtualLabsPage } from './pages/VirtualLabsPage';

// Main App Inner Router
const AppContent: React.FC = () => {
  const { user, role, isAuthenticated, authLoading, isPasswordRecovery, clearPasswordRecovery } = useAuth();

  // Navigation states for unauthenticated users
  const [authView, setAuthView] = useState<'landing' | 'login' | 'register' | 'forgot-password'>('landing');

  // Navigation states for authenticated users
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Reset active tab when authenticated user's DB role changes
  useEffect(() => {
    if (role === 'admin') {
      setActiveTab('admin-dashboard');
    } else if (role === 'hod') {
      setActiveTab('hod-dashboard');
    } else {
      setActiveTab('dashboard');
    }
  }, [role]);

  // Active challenge session in progress
  const [activeWorkspaceParams, setActiveWorkspaceParams] = useState<{
    challengeId: string;
    mode: 'practice' | 'assessment';
  } | null>(null);

  // Active attempt for teacher review
  const [reviewAttemptId, setReviewAttemptId] = useState<string | null>(null);

  const handleSelectTab = (newTab: string) => {
    setActiveTab(newTab);
  };

  // 0. Session verification loading state (prevents flash or unverified access during refresh)
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-200 flex items-center justify-center font-mono text-xs">
        <div className="cyber-glass px-6 py-4 rounded-2xl border border-cyan-500/30 flex items-center space-x-3">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-bold tracking-wider uppercase text-cyan-300">
            Verifying Supabase Authentication Session...
          </span>
        </div>
      </div>
    );
  }

  // 0.5 Password Recovery screen from Supabase Auth email link
  if (isPasswordRecovery) {
    return (
      <ForgotPasswordPage
        initialMode="update_password"
        onRecoveryComplete={clearPasswordRecovery}
        onNavigateLogin={() => {
          clearPasswordRecovery();
          setAuthView('login');
        }}
      />
    );
  }

  // 1. Unauthenticated views (strictly guard all dashboards behind Supabase Auth + verified DB profile)
  if (!isAuthenticated || !user || !role) {
    if (authView === 'login') {
      return (
        <LoginPage
          onNavigateRegister={() => setAuthView('register')}
          onNavigateLanding={() => setAuthView('landing')}
          onNavigateForgotPassword={() => setAuthView('forgot-password')}
        />
      );
    }
    if (authView === 'register') {
      return (
        <RegisterPage
          onNavigateLogin={() => setAuthView('login')}
          onNavigateLanding={() => setAuthView('landing')}
        />
      );
    }
    if (authView === 'forgot-password') {
      return (
        <ForgotPasswordPage
          onNavigateLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LandingPage
        onNavigateLogin={() => setAuthView('login')}
        onNavigateRegister={() => setAuthView('register')}
      />
    );
  }

  // 2. Active Workspace (full focus workspace mode for Students and Teacher/Admin preview)
  if (activeWorkspaceParams) {
    return (
      <div className="min-h-screen bg-slate-950/60 text-slate-100 flex flex-col font-sans">
        <Navbar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <PracticalWorkspacePage
            challengeId={activeWorkspaceParams.challengeId}
            mode={activeWorkspaceParams.mode}
            onBack={() => setActiveWorkspaceParams(null)}
            onSubmitted={() => {
              setActiveWorkspaceParams(null);
              if (role === 'student') {
                handleSelectTab('my-results');
              } else {
                handleSelectTab('dashboard');
              }
            }}
            onSwitchChallenge={(newId, newMode) => {
              setActiveWorkspaceParams({ challengeId: newId, mode: newMode });
            }}
          />
        </main>
      </div>
    );
  }

  // 3. Authenticated Dashboard Layout
  return (
    <div className="min-h-screen bg-slate-950/50 text-slate-100 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <Sidebar currentTab={activeTab} onSelectTab={handleSelectTab} />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* ADMIN ROLE VIEWS */}
          {role === 'admin' && (
            <>
              {(activeTab === 'dashboard' || activeTab === 'admin-dashboard') && (
                <AdminDashboardPage
                  onNavigateTab={handleSelectTab}
                  onOpenAddDeptModal={() => handleSelectTab('admin-departments')}
                />
              )}
              {activeTab === 'admin-departments' && (
                <DepartmentsManagerPage
                  onSelectDepartmentForCourses={() => handleSelectTab('admin-courses')}
                />
              )}
              {activeTab === 'admin-staff' && <AdminStaffProvisioningPage />}
              {activeTab === 'admin-courses' && <CoursesManagerPage />}
              {activeTab === 'admin-users' && <UsersManagerPage />}
              {activeTab === 'admin-database' && <DatabaseSyncPage />}
              {activeTab === 'class-analytics' && <ClassAnalyticsPage />}
              {activeTab === 'profile' && <ProfilePage />}
            </>
          )}

          {/* HOD ROLE VIEWS */}
          {role === 'hod' && (
            <>
              {(activeTab === 'dashboard' || activeTab === 'hod-dashboard') && (
                <HodDashboardPage
                  onNavigateTab={handleSelectTab}
                />
              )}
              {activeTab === 'hod-courses' && <CoursesManagerPage isHodView={true} />}
              {activeTab === 'hod-allocations' && <HodAllocationsPage />}
              {activeTab === 'challenge-library' && <ChallengeLibraryPage />}
              {activeTab === 'student-attempts' && (
                <StudentAttemptsPage
                  onSelectAttempt={(attemptId) => {
                    setReviewAttemptId(attemptId);
                    handleSelectTab('evaluation');
                  }}
                />
              )}
              {activeTab === 'evaluation' && (
                <EvaluationPage
                  attemptId={reviewAttemptId}
                  onBack={() => handleSelectTab('student-attempts')}
                />
              )}
              {activeTab === 'class-analytics' && <ClassAnalyticsPage />}
              {activeTab === 'profile' && <ProfilePage />}
            </>
          )}

          {/* TEACHER ROLE VIEWS */}
          {role === 'teacher' && (
            <>
              {activeTab === 'dashboard' && (
                <TeacherDashboardPage
                  onNavigateTab={handleSelectTab}
                  onSelectAttemptForReview={(attemptId) => {
                    setReviewAttemptId(attemptId);
                    handleSelectTab('evaluation');
                  }}
                />
              )}
              {activeTab === 'my-course' && <CourseOverviewPage />}
              {activeTab === 'attendance' && <AttendanceManagerPage />}
              {activeTab === 'syllabus-explorer' && <SyllabusExplorerPage />}
              {(activeTab === 'generate-assessments' || activeTab === 'generate-challenge') && (
                <SyllabusExplorerPage autoOpenGenerator={true} />
              )}
              {activeTab === 'supervised-labs' && <SupervisedLabsManagerPage />}
              {activeTab === 'challenge-library' && <ChallengeLibraryPage />}
              {activeTab === 'student-attempts' && (
                <StudentAttemptsPage
                  onSelectAttempt={(attemptId) => {
                    setReviewAttemptId(attemptId);
                    handleSelectTab('evaluation');
                  }}
                />
              )}
              {activeTab === 'evaluation' && (
                <EvaluationPage
                  attemptId={reviewAttemptId}
                  onBack={() => handleSelectTab('student-attempts')}
                />
              )}
              {activeTab === 'class-analytics' && <ClassAnalyticsPage />}
              {activeTab === 'profile' && <ProfilePage />}
            </>
          )}

          {/* STUDENT ROLE VIEWS */}
          {role === 'student' && (
            <>
              {activeTab === 'dashboard' && (
                <StudentDashboardPage
                  onNavigateTab={handleSelectTab}
                  onLaunchChallenge={(challengeId, mode) => {
                    setActiveWorkspaceParams({ challengeId, mode });
                  }}
                />
              )}
              {activeTab === 'faculty-attendance' && <StudentFacultyAttendancePage />}
              {(activeTab === 'scenario-learning' || activeTab === 'virtual-labs') && (
                <VirtualLabsPage
                  onLaunchLab={(challengeId, mode) => {
                    setActiveWorkspaceParams({ challengeId, mode });
                  }}
                />
              )}
              {activeTab === 'supervised-labs' && <SupervisedLabsStudentPage />}
              {(activeTab === 'practice' || activeTab === 'assessments') && (
                <MyChallengesPage
                  activeTab={activeTab}
                  onStartChallenge={(challengeId, mode) => {
                    setActiveWorkspaceParams({ challengeId, mode });
                  }}
                />
              )}
              {activeTab === 'my-results' && (
                <MyResultsPage
                  onPracticeRecommended={(challengeId) => {
                    setActiveWorkspaceParams({ challengeId, mode: 'practice' });
                  }}
                />
              )}
              {activeTab === 'skill-profile' && <SkillProfilePage />}
              {activeTab === 'recommendations' && (
                <RecommendationsPage
                  onStartChallenge={(challengeId, mode) => {
                    setActiveWorkspaceParams({ challengeId, mode });
                  }}
                />
              )}
              {activeTab === 'profile' && <ProfilePage />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <CourseProvider>
        <AppContent />
      </CourseProvider>
    </AuthProvider>
  );
};

export default App;
