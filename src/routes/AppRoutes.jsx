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

// Tour Management Pages
import TourPackageList from "../pages/TourPackageList";
import TourCategoryList from "../pages/TourCategoryList";
import TourDashboard from "../pages/TourDashboard";
import TourBookingList from "../components/tours/TourBookingList";
import TourPackageForm from "../components/tours/TourPackageForm";
import TourCategoryForm from "../components/tours/TourCategoryForm";
// Import RoleProtectedRoute for role-based access
import RoleProtectedRoute from "../components/RoleProtectedRoute";
import UsersRecycleBin from "../components/users/UsersRecycleBin";
import EditProfilePage from "../pages/EditProfilePage";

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
        {/* Main Dashboard */}
        <Route path="dashboard" element={<Dashboard />} />

        {/* User Management */}
        <Route path="manage-users" element={<UserList />} />
        <Route path="add-user" element={<UserForm />} />
        <Route path="edit-user/:id" element={<UserForm />} />
        <Route path="manage-profiles" element={<ProfileList />} />

        {/* Profile Management */}
        <Route path="add-profile" element={<AddProfilePage />} />
        <Route path="edit-profile/:userId" element={<EditProfilePage />} />

        {/* Blog Management */}
        <Route path="addblogs" element={<BlogForm />} />
        <Route path="manage-blogs" element={<BlogList />} />
        <Route path="edit-blog/:slug" element={<BlogForm />} />

        {/* Package Management (Membership Plans) */}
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

        {/* ========================= */}
        {/* TOUR MANAGEMENT ROUTES */}
        {/* ========================= */}

        {/* Tour Dashboard */}
        <Route
          path="tour-dashboard"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourDashboard />
            </RoleProtectedRoute>
          }
        />

        {/* Tour Packages */}
        <Route
          path="tour-packages"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourPackageList />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="tour-packages/create"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourPackageForm />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="tour-packages/:id"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourPackageForm />
            </RoleProtectedRoute>
          }
        />

        {/* Tour Categories */}
        <Route
          path="tour-categories"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourCategoryList />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="tour-categories/create"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourCategoryForm />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="tour-categories/:id"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourCategoryForm />
            </RoleProtectedRoute>
          }
        />

        {/* Tour Bookings */}
        <Route
          path="tour-bookings"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <TourBookingList />
            </RoleProtectedRoute>
          }
        />

        <Route
          path="/users/recycle-bin"
          element={
            <RoleProtectedRoute allowedRoles={["admin"]}>
              <UsersRecycleBin />
            </RoleProtectedRoute>
          }
        />

        {/* Settings */}
        <Route path="settings" element={<SettingsEdit />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<NotFound />} />
    </>,
  ),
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
