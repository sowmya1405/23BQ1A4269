import { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Box,
  Skeleton,
} from "@mui/material";

import NotificationCard from "../components/NotificationCard";
import FilterBar from "../components/FilterBar";
import { fetchNotifications } from "../api/notifications";

interface Notification {
  ID: string;
  Type: string;
  Message: string;
  Timestamp: string;
}

const getPriority = (type: string) => {
  switch (type) {
    case "Placement":
      return 3;
    case "Result":
      return 2;
    case "Event":
      return 1;
    default:
      return 0;
  }
};

function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadNotifications();
  }, [filter]);

  const loadNotifications = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchNotifications(
        1,
        10,
        filter
      );

      if (!Array.isArray(data)) {
        setError("Invalid API response");
        return;
      }

      const sorted = [...data]
        .sort((a, b) => {
          const priorityDiff =
            getPriority(b.Type) -
            getPriority(a.Type);

          if (priorityDiff !== 0) {
            return priorityDiff;
          }

          return (
            new Date(b.Timestamp).getTime() -
            new Date(a.Timestamp).getTime()
          );
        })
        .slice(0, 10);

      setNotifications(sorted);
    } catch (err) {
      console.error(err);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md">
      <Typography
        variant="h3"
        sx={{
          mt: 4,
          mb: 4,
          textAlign: "center",
          fontWeight: 700,
          color: "#1e293b",
          letterSpacing: "1px",
        }}
      >
        Campus Notifications
      </Typography>

      <FilterBar
        value={filter}
        onChange={setFilter}
      />

      {loading && (
        <>
          <Skeleton
            variant="rounded"
            height={120}
            sx={{
              mb: 2,
              borderRadius: 4,
            }}
          />

          <Skeleton
            variant="rounded"
            height={120}
            sx={{
              mb: 2,
              borderRadius: 4,
            }}
          />

          <Skeleton
            variant="rounded"
            height={120}
            sx={{
              mb: 2,
              borderRadius: 4,
            }}
          />
        </>
      )}

      {error && (
        <Typography
          color="error"
          align="center"
          sx={{
            mt: 3,
            fontWeight: 600,
          }}
        >
          {error}
        </Typography>
      )}

      {!loading &&
        !error &&
        notifications.length === 0 && (
          <Box
            sx={{
              mt: 4,
              p: 4,
              backgroundColor: "#ffffff",
              borderRadius: 3,
              textAlign: "center",
              boxShadow:
                "0 4px 20px rgba(0,0,0,0.08)",
            }}
          >
            <Typography
              variant="h6"
              color="#475569"
            >
              No notifications found
            </Typography>
          </Box>
        )}

      <Box sx={{ mt: 3 }}>
        {!loading &&
          notifications.map((notification) => (
            <NotificationCard
              key={notification.ID}
              id={notification.ID}
              type={notification.Type}
              message={notification.Message}
              timestamp={notification.Timestamp}
            />
          ))}
      </Box>

      <Typography
        align="center"
        sx={{
          mt: 5,
          mb: 2,
          color: "#64748b",
          fontSize: "14px",
        }}
      >
        Campus Notifications Portal
      </Typography>
    </Container>
  );
}

export default NotificationsPage;