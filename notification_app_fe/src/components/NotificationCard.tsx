import {
  Card,
  CardContent,
  Typography,
  Chip,
} from "@mui/material";

import WorkIcon from "@mui/icons-material/Work";
import EventIcon from "@mui/icons-material/Event";
import AssignmentTurnedInIcon from "@mui/icons-material/AssignmentTurnedIn";

interface NotificationProps {
  id: string;
  type: string;
  message: string;
  timestamp: string;
}

const NotificationCard = ({
  type,
  message,
  timestamp,
}: NotificationProps) => {
  const getChipColor = () => {
    switch (type) {
      case "Placement":
        return "#16a34a";
      case "Result":
        return "#2563eb";
      case "Event":
        return "#f97316";
      default:
        return "#64748b";
    }
  };

  const getIcon = () => {
    switch (type) {
      case "Placement":
        return <WorkIcon />;
      case "Result":
        return <AssignmentTurnedInIcon />;
      case "Event":
        return <EventIcon />;
      default:
        return <EventIcon />;
    }
  };

  return (
    <Card
      sx={{
        mb: 3,
        borderRadius: 4,
        backgroundColor: "#ffffff",
        boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
        transition: "all 0.3s ease",

        "&:hover": {
          transform: "translateY(-5px)",
          boxShadow: "0 12px 28px rgba(0,0,0,0.15)",
        },
      }}
    >
      <CardContent
        sx={{
          textAlign: "center",
          py: 3,
        }}
      >
        <Chip
          icon={getIcon()}
          label={type}
          sx={{
            mb: 2,
            fontWeight: 700,
            color: "#ffffff",
            backgroundColor: getChipColor(),
          }}
        />

        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            mb: 1.5,
            color: "#0f172a",
          }}
        >
          {message}
        </Typography>

        <Typography
          variant="body2"
          sx={{
            color: "#64748b",
            fontWeight: 500,
          }}
        >
          {new Date(timestamp).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </Typography>
      </CardContent>
    </Card>
  );
};

export default NotificationCard;