import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";

interface FilterBarProps {
  value: string;
  onChange: (value: string) => void;
}

const FilterBar = ({
  value,
  onChange,
}: FilterBarProps) => {
  return (
    <FormControl
      fullWidth
      sx={{
        mb: 4,
        backgroundColor: "#ffffff",
        borderRadius: 3,
        boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
      }}
    >
      <InputLabel
        sx={{
          color: "#334155",
          fontWeight: 600,
        }}
      >
        Notification Type
      </InputLabel>

      <Select
        value={value}
        label="Notification Type"
        onChange={(e) =>
          onChange(e.target.value)
        }
        sx={{
          borderRadius: 3,
          backgroundColor: "#ffffff",
          color: "#0f172a",
          fontWeight: 500,

          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "#cbd5e1",
          },

          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#3b82f6",
          },

          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#2563eb",
          },
        }}
      >
        <MenuItem value="">
          All Notifications
        </MenuItem>

        <MenuItem value="Placement">
          Placement
        </MenuItem>

        <MenuItem value="Result">
          Result
        </MenuItem>

        <MenuItem value="Event">
          Event
        </MenuItem>
      </Select>
    </FormControl>
  );
};

export default FilterBar;