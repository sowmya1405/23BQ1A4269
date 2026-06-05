import { Box } from "@mui/material";
import NotificationsPage from "./pages/NotificationsPage";

function App() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 50%, #93c5fd 100%)",
        py: 4,
      }}
    >
      <NotificationsPage />
    </Box>
  );
}

export default App;