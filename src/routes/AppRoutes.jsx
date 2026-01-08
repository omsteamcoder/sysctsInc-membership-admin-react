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
import  UserList  from "../pages/UserList";
import { UserForm } from "../components/UserForm";
import  ProfileList  from "../pages/ProfileList";
import ProfileForm from "../components/profiles/ProfileForm";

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
        <Route path="manage-users" element={<UserList />} />
        <Route
          path="manage-profiles"
          element={<ProfileList />}
        />
        <Route path="add-user" element={<UserForm />} />
        <Route path="add-profile" element={<ProfileForm />} />
        <Route path="addblogs" element={<BlogForm />} />
        <Route path="manage-blogs" element={<BlogList />} />

        <Route path="edit-user/:id" element={<UserForm />} />
        <Route
          path="edit-profile/:studentId"
          element={<ProfileForm />}
        />
        <Route path="edit-blog/:slug" element={<BlogForm />} />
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
