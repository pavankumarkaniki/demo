
import React, { useEffect, useState } from 'react';

import Header from './components/Header';
import LandingPage from './components/LandingPage';
import StudentDashboard from './components/StudentDashboard';
import InteractiveChapterViewer from './components/InteractiveChapterViewer';
import Workspace from './components/Workspace';
import EntryTerminal from './components/EntryTerminal';
import AuthPage from './components/auth/AuthPage';
import type { UserProfile } from './components/AuthModal';
import LearningPath from './components/LearningPath';
import ModuleDiscoveryPage from './components/modules/ModuleDiscoveryPage';
import ModuleLearningPage from './components/modules/ModuleLearningPage';
import PlaygroundPage from './components/playground/PlaygroundPage';
import SetPasswordPage from './components/SetPasswordPage';

import { ApplicationTheme, ActiveView } from './types';
import { useAppRouter, AppRoute } from './routing';
import {
  getCurrentStudent,
  logoutStudent,
} from './services/authService';

export default function App() {
  const [theme] =
    useState<ApplicationTheme>('cad-paper');

  const { path, navigate } = useAppRouter();

  const [isTerminalOpen, setIsTerminalOpen] =
    useState<boolean>(false);

  const [selectedMissionId, setSelectedMissionId] =
    useState<string>('TP-401');

  // Logged-in user session state
  const [currentUser, setCurrentUser] =
    useState<UserProfile | null>(null);

  const [isAuthChecked, setIsAuthChecked] =
    useState(false);

  // Student profile visibility
  const [isStudentProfileOpen, setIsStudentProfileOpen] =
    useState(false);

  // =====================================================
  // AUTHENTICATION PAGE ROUTES
  // =====================================================

  const isAuthPage =
    path === '/signin' ||
    path === '/signup';

  const authMode: 'login' | 'signup' =
    path === '/signup' ? 'signup' : 'login';

  // =====================================================
  // CHECK EXISTING STUDENT SESSION
  // =====================================================

  useEffect(() => {
    let isMounted = true;

    getCurrentStudent()
      .then(user => {
        if (isMounted) {
          setCurrentUser(user);
        }
      })
      .catch(() => {
        if (isMounted) {
          setCurrentUser(null);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsAuthChecked(true);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // The product currently uses the approved CAD Paper light theme only.

  // =====================================================
  // OPEN AUTHENTICATION PAGE
  // =====================================================

  const handleOpenAuthModal = (
    mode: 'login' | 'signup' = 'login'
  ) => {
    navigate(mode === 'signup' ? '/signup' : '/signin');
  };

  // =====================================================
  // SUCCESSFUL LOGIN
  // =====================================================

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    setIsStudentProfileOpen(false);
    navigate('/learn');
  };

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = async () => {
    await logoutStudent().catch(() => undefined);

    setCurrentUser(null);
    setIsStudentProfileOpen(false);

    navigate('/');
  };

  // =====================================================
  // STUDENT PROFILE
  // =====================================================

  const handleToggleStudentProfile = () => {
    setIsStudentProfileOpen(prev => !prev);
  };

  // =====================================================
  // PROTECTED ROUTES
  // =====================================================

  useEffect(() => {
    const isProtectedRoute =
      path.startsWith('/learn') ||
      path.startsWith('/workspace') ||
      path.startsWith('/playground') ||
      path === '/library';

    if (
      isAuthChecked &&
      isProtectedRoute &&
      !currentUser
    ) {
      navigate('/signin');
    }
  }, [
    currentUser,
    isAuthChecked,
    navigate,
    path,
  ]);

  // =====================================================
  // LAUNCH WORKSPACE
  // =====================================================

  const handleLaunchWorkspace = (
    missionId: string = 'TP-401'
  ) => {
    setSelectedMissionId(missionId);

    if (!currentUser) {
      handleOpenAuthModal('signup');
    } else {
      navigate(
        `/workspace/${missionId.toLowerCase()}`
      );
    }
  };

  // =====================================================
  // ACTIVE NAVIGATION VIEW
  // =====================================================

  const activeView: ActiveView =
    path === '/'
      ? 'landing'
      : path === '/playground'
        ? 'playground'
        : path.startsWith('/learn/modules') || path.startsWith('/workspace/')
          ? 'workspace'
          : path === '/library'
            ? 'chapter_viewer'
            : 'dashboard';

  // =====================================================
  // NAVIGATION SELECTION
  // =====================================================

  const selectView = (view: ActiveView) => {
    const routes: Partial<Record<ActiveView, AppRoute>> = {
      landing: '/',
      dashboard: '/learn',
      chapter_viewer: '/library',
      workspace: '/learn/modules',
      playground: '/playground',
    };

    const nextPath = routes[view] || '/';

    if (
      (view === 'workspace' || view === 'dashboard' || view === 'playground') &&
      !currentUser
    ) {
      handleOpenAuthModal('login');
      return;
    }

    navigate(nextPath);
  };

  // =====================================================
  // APPLICATION RENDER
  // =====================================================

  return (
    <div className="min-h-screen relative isolate bg-[#FAF9F6] text-slate-800">
      {/* =====================================
          APPLICATION CONTENT
      ====================================== */}

      <div className="relative z-10 min-h-screen">

        {/* HEADER
            HIDDEN ON AUTHENTICATION PAGES
        */}

        {!isAuthPage && (
          <Header
            theme={theme}
            activeView={activeView}
            onSelectView={selectView}
            onOpenTerminal={() =>
              setIsTerminalOpen(true)
            }
            currentUser={currentUser}
            onOpenAuthModal={handleOpenAuthModal}
            onLogout={handleLogout}
            onToggleStudentProfile={
              handleToggleStudentProfile
            }
          />
        )}

        {/* =====================================
            SESSION VERIFICATION
        ====================================== */}

        {!isAuthChecked && path !== '/' && (
          <div className="min-h-screen pt-32 flex items-center justify-center font-mono text-sm text-purple-500">
            VERIFYING STUDENT SESSION...
          </div>
        )}

        {/* =====================================
            LANDING PAGE
        ====================================== */}

        {isAuthChecked && path === '/' && (
          <LandingPage
            theme={theme}
            onOpenTerminal={() =>
              setIsTerminalOpen(true)
            }
          />
        )}

        {/* =====================================
            FULL PAGE AUTHENTICATION
            SIGN IN / SIGN UP
        ====================================== */}

        {isAuthChecked && isAuthPage && (
          <AuthPage
            theme={theme}
            initialMode={authMode}
            onModeChange={(mode) =>
              navigate(mode === 'signup' ? '/signup' : '/signin')
            }
            onLoginSuccess={handleLoginSuccess}
            onBackToHome={() => navigate('/')}
          />
        )}

        {/* =====================================
            SET PASSWORD
        ====================================== */}

        {isAuthChecked &&
          path === '/set-password' && (
            <SetPasswordPage
              theme={theme}
              onComplete={handleLoginSuccess}
            />
          )}

        {/* =====================================
            STUDENT DASHBOARD
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path === '/learn' && (
            <StudentDashboard
              theme={theme}
              currentUser={currentUser}
              onBackToLanding={() => navigate('/')}
              onOpenChapterViewer={() =>
                navigate('/learn/modules')
              }
              onOpenModule={(moduleId) =>
                navigate(`/learn/modules/${moduleId}`)
              }
              showStudentProfile={
                isStudentProfileOpen
              }
              onCloseStudentProfile={() =>
                setIsStudentProfileOpen(false)
              }
              onLogout={handleLogout}
            />
          )}

        {/* =====================================
            MODULE DISCOVERY (/learn/modules)
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path === '/learn/modules' && (
            <ModuleDiscoveryPage
              theme={theme}
              onBackToDashboard={() => navigate('/learn')}
              onOpenModule={(moduleId) =>
                navigate(`/learn/modules/${moduleId}`)
              }
              onOpenPlayground={() => navigate('/playground')}
            />
          )}

        {/* =====================================
            MODULE LEARNING PAGE (/learn/modules/:moduleId)
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path.startsWith('/learn/modules/') && (
            <ModuleLearningPage
              theme={theme}
              moduleId={path.replace('/learn/modules/', '')}
              onBackToModules={() => navigate('/learn/modules')}
            />
          )}

        {/* =====================================
            ENGINEERING PLAYGROUND (/playground)
            REQUIRES AUTHENTICATION
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path === '/playground' && (
            <PlaygroundPage
              theme={theme}
              onBackToModules={() => navigate('/learn/modules')}
            />
          )}

        {/* =====================================
            CHAPTER LIBRARY
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path === '/library' && (
            <InteractiveChapterViewer
              theme={theme}
              onBackToDashboard={() =>
                navigate('/learn')
              }
              onLaunchWorkspace={
                handleLaunchWorkspace
              }
            />
          )}

        {/* =====================================
            WORKSPACE
        ====================================== */}

        {isAuthChecked &&
          currentUser &&
          path.startsWith('/workspace/') && (
            <Workspace
              theme={theme}
              activeMissionId={selectedMissionId}
              onBackToLanding={() =>
                navigate('/learn')
              }
            />
          )}

        {/* =====================================
            ENTRY TERMINAL
        ====================================== */}

        <EntryTerminal
          isOpen={isTerminalOpen}
          onClose={() =>
            setIsTerminalOpen(false)
          }
        />

      </div>
    </div>
  );
}
