import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { Loader2 } from "lucide-react";
import { AuthProvider, useAuth } from "@/lib/auth";
import AppLayout from "@/components/layout/AppLayout";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import AuthCallback from "@/pages/AuthCallback";
import ResetPassword from "@/pages/ResetPassword";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Enquiries = lazy(() => import("@/pages/Enquiries"));
const Students = lazy(() => import("@/pages/Students"));
const Fees = lazy(() => import("@/pages/Fees"));
const Attendance = lazy(() => import("@/pages/Attendance"));
const Notices = lazy(() => import("@/pages/Notices"));
const Team = lazy(() => import("@/pages/Team"));
const NoAccess = lazy(() => import("@/pages/NoAccess"));

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1, staleTime: 20_000 } } });

export function Spinner() {
  return (
    <div className="grid min-h-[50vh] place-items-center">
      <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
    </div>
  );
}

function Protected({ children, adminOnly = false }) {
  const { loading, user, isStaff, isAdmin } = useAuth();
  if (loading) return <Spinner />;
  if (!user) return <Navigate to={`/login?returnTo=${encodeURIComponent(window.location.pathname)}`} replace />;
  if (!isStaff) return <NoAccess />;
  if (adminOnly && !isAdmin) return <Navigate to="/app" replace />;
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<Spinner />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/app" element={<Protected><Dashboard /></Protected>} />
              <Route path="/app/enquiries" element={<Protected><Enquiries /></Protected>} />
              <Route path="/app/students" element={<Protected><Students /></Protected>} />
              <Route path="/app/fees" element={<Protected adminOnly><Fees /></Protected>} />
              <Route path="/app/attendance" element={<Protected><Attendance /></Protected>} />
              <Route path="/app/notices" element={<Protected><Notices /></Protected>} />
              <Route path="/app/team" element={<Protected adminOnly><Team /></Protected>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster richColors position="top-right" />
      </AuthProvider>
    </QueryClientProvider>
  );
}
