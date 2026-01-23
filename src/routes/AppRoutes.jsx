import {
  createBrowserRouter,
  RouterProvider,
  Route,
  createRoutesFromElements,
} from "react-router-dom";

// Layouts
import AdminLayout from "../layouts/AdminLayouts";

// Admin Pages
import Login from "../components/Login";
import Dashboard from "../components/Dashboard";
import ProtectedRoute from "../components/ProtectedRoute";
import NotFound from "../pages/NotFound";
import SettingsEdit from "../components/SettingsEdit";
import { ToastContainer } from "../components/ToastContainer";
import { ToastProvider } from "../contexts/ToastContext";
import { BlogForm } from "../components/BlogForm";
import { BlogList } from "../pages/BlogList";
import UserList from "../pages/UserList";
import { UserForm } from "../components/UserForm";
import AddProfilePage from "../pages/AddProfilePage";
import ProfileForm from "../components/profiles/ProfileForm";
import { PackageList } from "../pages/PackageList";
import { PaymentList } from "../pages/PaymentList";
import { TicketList } from "../pages/TicketList";
import { RoleList } from "../pages/RoleList";
import { AuditLogsList } from "../pages/AuditLogsList";
import PackageForm from "../components/forms/PackageForm";
import PaymentForm from "../components/forms/PaymentForm";
import TicketForm from "../components/forms/TicketForm";
import RoleForm from "../components/forms/RoleForm";
import ProfileList from "../components/profiles/ProfileList";

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public route as root login */}
      <Route path="/" element={<Login />} />

      {/* 🔐 Protected Admin Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />
        {/* User Management */}
        <Route path="manage-users" element={<UserList />} />
        <Route path="add-user" element={<UserForm />} />
        <Route path="edit-user/:id" element={<UserForm />} />
        <Route path="manage-profiles" element={<ProfileList />} />

        {/* 2. Use AddProfilePage (the wrapper) for adding new profiles */}
        <Route path="add-profile" element={<AddProfilePage />} />

        {/* 3. This stays as is, or use a similar Edit wrapper if needed */}
        <Route path="edit-profile/:studentId" element={<ProfileForm />} />
        {/* Blog Management */}
        <Route path="addblogs" element={<BlogForm />} />
        <Route path="manage-blogs" element={<BlogList />} />
        <Route path="edit-blog/:slug" element={<BlogForm />} />
        {/* Package Management */}
        <Route path="manage-packages" element={<PackageList />} />
        <Route path="add-package" element={<PackageForm />} />
        <Route path="edit-package/:id" element={<PackageForm />} />
        {/* Payment Management */}
        <Route path="manage-payments" element={<PaymentList />} />
        <Route path="add-payment" element={<PaymentForm />} />
        <Route path="edit-payment/:id" element={<PaymentForm />} />
        {/* Ticket Management */}
        <Route path="manage-tickets" element={<TicketList />} />
        <Route path="add-ticket" element={<TicketForm />} />
        <Route path="edit-ticket/:id" element={<TicketForm />} />
        {/* Role Management */}
        <Route path="manage-roles" element={<RoleList />} />
        <Route path="add-role" element={<RoleForm />} />
        <Route path="edit-role/:id" element={<RoleForm />} />
        {/* Audit Logs */}
        <Route path="audit-logs" element={<AuditLogsList />} />
        {/* Settings */}
        <Route path="settings" element={<SettingsEdit />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </>
  )
);

const AppRoutes = () => {
  return (
    <ToastProvider>
      <RouterProvider router={router} />
      <ToastContainer />
    </ToastProvider>
  );
};

export default AppRoutes;
