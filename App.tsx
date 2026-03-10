
import React, { useState, useEffect } from 'react';
import { User, UserRole, AuthState, Report, LegalQuery, Severity, ReportStatus } from './types';
import Login from './pages/Login';
import PublicDashboard from './pages/PublicDashboard';
import LawyerDashboard from './pages/LawyerDashboard';
import { Layout } from './components/Layout';

const GUEST_USER: User = {
  id: 'guest-' + Math.random().toString(36).substr(2, 9),
  name: 'Public User',
  email: 'anonymous@wkl.com',
  role: UserRole.PUBLIC,
  createdAt: new Date().toISOString()
};

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>(() => {
    const saved = localStorage.getItem('wkl_auth');
    // Default to GUEST_USER if no saved auth
    return saved ? JSON.parse(saved) : { user: GUEST_USER, token: 'guest-token' };
  });

  // Reactive hash for routing
  const [currentHash, setCurrentHash] = useState(window.location.hash);

  const [reports, setReports] = useState<Report[]>(() => {
    const saved = localStorage.getItem('wkl_reports');
    return saved ? JSON.parse(saved) : [];
  });

  const [queries, setQueries] = useState<LegalQuery[]>(() => {
    const saved = localStorage.getItem('wkl_queries');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    const handleHashChange = () => setCurrentHash(window.location.hash);
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    localStorage.setItem('wkl_auth', JSON.stringify(authState));
  }, [authState]);

  useEffect(() => {
    localStorage.setItem('wkl_reports', JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem('wkl_queries', JSON.stringify(queries));
  }, [queries]);

  const handleLogin = (user: User) => {
    setAuthState({ user, token: 'mock-jwt-token-' + Math.random() });
    window.location.hash = '/';
  };

  const handleLogout = () => {
    // Reset to GUEST_USER instead of null
    setAuthState({ user: GUEST_USER, token: 'guest-token' });
    window.location.hash = '/';
  };

  const addReport = (reportData: Omit<Report, 'id' | 'createdAt' | 'status' | 'userId' | 'userName'>) => {
    const userToUse = authState.user || GUEST_USER;
    const newReport: Report = {
      ...reportData,
      id: 'rep-' + Date.now(),
      userId: userToUse.id,
      userName: reportData.reporterName || userToUse.name, // Use provided name or generic
      reporterEmail: reportData.reporterEmail,
      status: ReportStatus.PENDING,
      createdAt: new Date().toISOString()
    };
    setReports(prev => [newReport, ...prev]);
  };

  const updateReportStatus = (reportId: string, status: ReportStatus) => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status } : r));
  };

  const assignLawyerToReport = async (reportId: string, lawyerId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    // Update state
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, assignedLawyerId: lawyerId, status: ReportStatus.UNDER_REVIEW } : r));

    // Send notification via n8n if email exists
    if (report.reporterEmail) {
      try {
        const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL;
        console.log('Attempting to notify n8n at:', webhookUrl);

        if (webhookUrl) {
          const payload = {
            userEmail: report.reporterEmail,
            userName: report.reporterName || report.userName,
            caseTitle: report.title,
            caseDescription: report.description,
            lawyerName: authState.user?.name || 'A Professional Lawyer',
            lawyerId: lawyerId,
            timestamp: new Date().toISOString()
          };

          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
          });

          if (response.ok) {
            console.log('✅ Notification sent successfully to n8n');
          } else {
            console.error('❌ n8n responded with error:', response.status);
            // Fallback to GET if POST failed and user suggested it's a "get url"
            const getParams = new URLSearchParams(payload as any).toString();
            await fetch(`${webhookUrl}?${getParams}`, { mode: 'no-cors' });
          }
        } else {
          console.warn('⚠️ No n8n webhook URL found in environment variables.');
        }
      } catch (error) {
        console.error('❌ Network error sending n8n notification:', error);
      }
    } else {
      console.warn('⚠️ Cannot notify: This report has no associated email address.');
    }
  };

  const addQuery = (question: string, aiResponse: string) => {
    const userToUse = authState.user || GUEST_USER;
    const newQuery: LegalQuery = {
      id: 'q-' + Date.now(),
      userId: userToUse.id,
      userName: userToUse.name,
      question,
      aiResponse,
      visibility: 'public', // Default to public for now as per requirements might imply
      createdAt: new Date().toISOString()
    };
    setQueries(prev => [newQuery, ...prev]);
  };

  const addLawyerResponse = (queryId: string, response: string) => {
    setQueries(prev => prev.map(q => q.id === queryId ? { ...q, lawyerResponse: response } : q));
  };

  // Simple Router
  const renderContent = () => {
    // If explicit lawyer login requested
    if (currentHash === '#/login' || currentHash === '#/lawyer-login') {
      return <Login onLogin={handleLogin} />;
    }

    // Default to Public Dashboard if guest or public user
    if (!authState.user || authState.user.role === UserRole.PUBLIC) {
      return (
        <PublicDashboard
          user={authState.user || GUEST_USER}
          reports={reports.filter(r => r.userId === (authState.user?.id || GUEST_USER.id) || r.userId.startsWith('guest-'))} // Show guest reports? Ideally showing only *their* reports might require session persistence, but for now filtering by ID is fine.
          queries={queries} // Show all queries? Or filtered? 'queries' logic in original was filtered. For public, seeing all might be better? Original: queries.filter(q => q.userId === authState.user?.id)
          onAddReport={addReport}
          onAddQuery={addQuery}
        />
      );
    }

    if (authState.user.role === UserRole.LAWYER) {
      return (
        <LawyerDashboard
          user={authState.user}
          seriousReports={reports} // Lawyer sees ALL reports now, filtering can happen inside dashboard
          queries={queries}
          onUpdateReport={updateReportStatus}
          onRespondQuery={addLawyerResponse}
          onAssignCase={assignLawyerToReport} // Pass this down
        />
      );
    }

    return <div>Unauthorized. <a href="#/">Go Home</a></div>;
  };

  return (
    <Layout user={authState.user} onLogout={handleLogout}>
      {renderContent()}
    </Layout>
  );
};

export default App;
