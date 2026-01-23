import AppRoutes from "./routes/AppRoutes";
import "./index.css";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
const Name = "Subha Yathra Services - Admin";
document.title = Name;
if (typeof window !== "undefined") {
  window.TINYMCE_BASE_URL =
    "/node_modules/oms-custom-tinymce/dist/assets/tinymce";
}
const App = () => {
  return (
    <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
