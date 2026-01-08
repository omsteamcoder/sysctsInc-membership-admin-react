import AppRoutes from "./routes/AppRoutes";
import "./index.css";
const Name = "AADHMA CAREER FOUNDATION - Admin";
document.title = Name;
if (typeof window !== "undefined") {
  window.TINYMCE_BASE_URL =
    "/node_modules/oms-custom-tinymce/dist/assets/tinymce";
}
const App = () => {
  return <AppRoutes />;
};

export default App;
