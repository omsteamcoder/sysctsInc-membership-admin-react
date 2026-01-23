import AppRoutes from "./routes/AppRoutes";
import "./index.css";
import { ThemeProvider } from "./contexts/ThemeContext";
const Name = "Subha Yathra Services - Admin";
document.title = Name;
if (typeof window !== "undefined") {
  window.TINYMCE_BASE_URL =
    "/node_modules/oms-custom-tinymce/dist/assets/tinymce";
}
const App = () => {
  return(
    <ThemeProvider>
     <AppRoutes />
     </ThemeProvider>
    )};

export default App;
