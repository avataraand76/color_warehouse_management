import React, { useState } from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Paper,
  Stack,
  Avatar,
  IconButton,
  Divider,
  LinearProgress,
} from "@mui/material";
import {
  Send as SendIcon,
  Science as ScienceIcon,
  Add as AddIcon,
  ColorLens as ColorLensIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Business as BusinessIcon,
  Delete as DeleteIcon,
  Edit as EditIcon,
} from "@mui/icons-material";

const RequestPage = () => {
  const [requestData, setRequestData] = useState({
    requestType: "",
    colorCode: "",
    quantity: "",
    urgency: "",
    description: "",
    department: "",
  });
  const [requests, setRequests] = useState([
    {
      id: 1,
      requestType: "new_color",
      colorCode: "RAL 9010",
      quantity: "50L",
      urgency: "high",
      department: "Sản xuất",
      description: "Cần màu trắng tinh khiết cho dự án mới",
      status: "completed",
      createdAt: "2024-01-15",
    },
    {
      id: 2,
      requestType: "restock",
      colorCode: "#FF5733",
      quantity: "25kg",
      urgency: "medium",
      department: "R&D",
      description: "Bổ sung màu cam cho thử nghiệm",
      status: "pending",
      createdAt: "2024-01-14",
    },
  ]);
  const [success, setSuccess] = useState("");

  const requestTypes = [
    { value: "new_color", label: "Yêu cầu màu mới", icon: "🎨" },
    { value: "restock", label: "Yêu cầu nhập kho", icon: "📦" },
    { value: "quality_check", label: "Kiểm tra chất lượng", icon: "🔍" },
    { value: "custom_mix", label: "Pha màu tùy chỉnh", icon: "⚗️" },
  ];

  const urgencyLevels = [
    { value: "low", label: "Thấp", color: "success", icon: "🟢" },
    { value: "medium", label: "Trung bình", color: "warning", icon: "🟡" },
    { value: "high", label: "Cao", color: "error", icon: "🔴" },
  ];

  const departments = [
    { value: "production", label: "Sản xuất", icon: "🏭" },
    { value: "quality", label: "Kiểm tra chất lượng", icon: "✅" },
    { value: "warehouse", label: "Kho vận", icon: "📦" },
    { value: "rnd", label: "R&D", icon: "🔬" },
    { value: "sales", label: "Bán hàng", icon: "💼" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setRequestData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newRequest = {
      ...requestData,
      id: Date.now(),
      createdAt: new Date().toISOString().split("T")[0],
      status: "pending",
    };

    setRequests((prev) => [newRequest, ...prev]);
    setRequestData({
      requestType: "",
      colorCode: "",
      quantity: "",
      urgency: "",
      description: "",
      department: "",
    });
    setSuccess("Yêu cầu đã được gửi thành công!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const getStatusInfo = (status) => {
    switch (status) {
      case "pending":
        return { label: "Đang chờ", color: "warning", icon: <PendingIcon /> };
      case "completed":
        return {
          label: "Hoàn thành",
          color: "success",
          icon: <CheckCircleIcon />,
        };
      case "processing":
        return { label: "Đang xử lý", color: "info", icon: <ScheduleIcon /> };
      default:
        return {
          label: "Không xác định",
          color: "default",
          icon: <PendingIcon />,
        };
    }
  };

  const getTypeInfo = (type) => {
    const typeInfo = requestTypes.find((t) => t.value === type);
    return typeInfo || { label: "N/A", icon: "❓" };
  };

  const getUrgencyInfo = (urgency) => {
    const urgencyInfo = urgencyLevels.find((u) => u.value === urgency);
    return urgencyInfo || { label: "N/A", color: "default", icon: "⚪" };
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 6 }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
            }}
          >
            <ScienceIcon sx={{ fontSize: 30 }} />
          </Avatar>
          <Box>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: 700,
                background: "linear-gradient(45deg, #667eea, #764ba2)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Yêu cầu màu sắc
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Tạo và quản lý yêu cầu màu sắc một cách hiệu quả
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Grid container spacing={4}>
        {/* Form tạo yêu cầu */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card
            elevation={0}
            sx={{
              borderRadius: "20px",
              background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
              border: "1px solid rgba(0, 0, 0, 0.05)",
              position: "sticky",
              top: 100,
            }}
          >
            <CardContent sx={{ p: 4 }}>
              <Stack spacing={3}>
                <Box>
                  <Typography variant="h5" fontWeight="bold" gutterBottom>
                    🎨 Tạo yêu cầu mới
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Điền thông tin chi tiết để tạo yêu cầu màu sắc
                  </Typography>
                </Box>

                {success && (
                  <Alert
                    severity="success"
                    sx={{
                      borderRadius: "12px",
                      "& .MuiAlert-icon": {
                        fontSize: "1.5rem",
                      },
                    }}
                  >
                    {success}
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={3}>
                    <FormControl fullWidth required>
                      <InputLabel>Loại yêu cầu</InputLabel>
                      <Select
                        name="requestType"
                        value={requestData.requestType}
                        onChange={handleChange}
                        label="Loại yêu cầu"
                        sx={{ borderRadius: "12px" }}
                      >
                        {requestTypes.map((type) => (
                          <MenuItem key={type.value} value={type.value}>
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                            >
                              <span>{type.icon}</span>
                              <span>{type.label}</span>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Mã màu"
                          name="colorCode"
                          value={requestData.colorCode}
                          onChange={handleChange}
                          placeholder="VD: RAL9010, #FF5733"
                          required
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "12px",
                            },
                          }}
                          InputProps={{
                            startAdornment: (
                              <ColorLensIcon
                                sx={{ mr: 1, color: "text.secondary" }}
                              />
                            ),
                          }}
                        />
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Số lượng"
                          name="quantity"
                          value={requestData.quantity}
                          onChange={handleChange}
                          placeholder="VD: 10kg, 5L"
                          required
                          sx={{
                            "& .MuiOutlinedInput-root": {
                              borderRadius: "12px",
                            },
                          }}
                        />
                      </Grid>
                    </Grid>

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth required>
                          <InputLabel>Mức độ ưu tiên</InputLabel>
                          <Select
                            name="urgency"
                            value={requestData.urgency}
                            onChange={handleChange}
                            label="Mức độ ưu tiên"
                            sx={{ borderRadius: "12px" }}
                          >
                            {urgencyLevels.map((level) => (
                              <MenuItem key={level.value} value={level.value}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                >
                                  <span>{level.icon}</span>
                                  <span>{level.label}</span>
                                </Stack>
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>

                      <Grid size={{ xs: 12, sm: 6 }}>
                        <FormControl fullWidth required>
                          <InputLabel>Phòng ban</InputLabel>
                          <Select
                            name="department"
                            value={requestData.department}
                            onChange={handleChange}
                            label="Phòng ban"
                            sx={{ borderRadius: "12px" }}
                          >
                            {departments.map((dept) => (
                              <MenuItem key={dept.value} value={dept.value}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  spacing={1}
                                >
                                  <span>{dept.icon}</span>
                                  <span>{dept.label}</span>
                                </Stack>
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>

                    <TextField
                      fullWidth
                      label="Mô tả chi tiết"
                      name="description"
                      value={requestData.description}
                      onChange={handleChange}
                      multiline
                      rows={4}
                      placeholder="Mô tả chi tiết về yêu cầu màu sắc..."
                      sx={{
                        "& .MuiOutlinedInput-root": {
                          borderRadius: "12px",
                        },
                      }}
                    />

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      startIcon={<SendIcon />}
                      sx={{
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        borderRadius: "12px",
                        py: 1.5,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "1.1rem",
                        "&:hover": {
                          transform: "translateY(-2px)",
                          boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                        },
                        transition: "all 0.3s ease",
                      }}
                    >
                      Gửi yêu cầu
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Danh sách yêu cầu */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Stack spacing={3}>
            <Box>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                📋 Yêu cầu gần đây
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Theo dõi trạng thái và quản lý các yêu cầu đã gửi
              </Typography>
            </Box>

            {requests.length === 0 ? (
              <Paper
                elevation={0}
                sx={{
                  p: 6,
                  textAlign: "center",
                  borderRadius: "20px",
                  background:
                    "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                }}
              >
                <ScienceIcon
                  sx={{ fontSize: 60, color: "text.secondary", mb: 2 }}
                />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  Chưa có yêu cầu nào
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Tạo yêu cầu đầu tiên để bắt đầu quản lý màu sắc
                </Typography>
              </Paper>
            ) : (
              <Stack spacing={3}>
                {requests.map((request) => {
                  const statusInfo = getStatusInfo(request.status);
                  const typeInfo = getTypeInfo(request.requestType);
                  const urgencyInfo = getUrgencyInfo(request.urgency);

                  return (
                    <Card
                      key={request.id}
                      elevation={0}
                      sx={{
                        borderRadius: "20px",
                        border: "1px solid rgba(0, 0, 0, 0.05)",
                        transition: "all 0.3s ease",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: "0 12px 24px rgba(0, 0, 0, 0.1)",
                        },
                      }}
                    >
                      <CardContent sx={{ p: 4 }}>
                        <Stack spacing={3}>
                          {/* Header */}
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              flexWrap: "wrap",
                              gap: 2,
                            }}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={2}
                            >
                              <Avatar
                                sx={{
                                  width: 50,
                                  height: 50,
                                  background:
                                    "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                                }}
                              >
                                <span style={{ fontSize: "1.5rem" }}>
                                  {typeInfo.icon}
                                </span>
                              </Avatar>
                              <Box>
                                <Typography variant="h6" fontWeight="bold">
                                  {typeInfo.label}
                                </Typography>
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                >
                                  #{request.id} • {request.createdAt}
                                </Typography>
                              </Box>
                            </Stack>

                            <Stack direction="row" spacing={1}>
                              <Chip
                                label={statusInfo.label}
                                color={statusInfo.color}
                                icon={statusInfo.icon}
                                sx={{ fontWeight: 600 }}
                              />
                              <IconButton size="small">
                                <EditIcon />
                              </IconButton>
                              <IconButton size="small" color="error">
                                <DeleteIcon />
                              </IconButton>
                            </Stack>
                          </Box>

                          <Divider />

                          {/* Content */}
                          <Grid container spacing={3}>
                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                              <Stack spacing={1}>
                                <Typography
                                  variant="caption"
                                  fontWeight="bold"
                                  color="text.secondary"
                                >
                                  MÃ MÀU
                                </Typography>
                                <Chip
                                  label={request.colorCode}
                                  variant="outlined"
                                  icon={<ColorLensIcon />}
                                  sx={{ alignSelf: "flex-start" }}
                                />
                              </Stack>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                              <Stack spacing={1}>
                                <Typography
                                  variant="caption"
                                  fontWeight="bold"
                                  color="text.secondary"
                                >
                                  SỐ LƯỢNG
                                </Typography>
                                <Typography variant="body1" fontWeight="600">
                                  {request.quantity}
                                </Typography>
                              </Stack>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                              <Stack spacing={1}>
                                <Typography
                                  variant="caption"
                                  fontWeight="bold"
                                  color="text.secondary"
                                >
                                  ƯU TIÊN
                                </Typography>
                                <Chip
                                  label={urgencyInfo.label}
                                  color={urgencyInfo.color}
                                  size="small"
                                  sx={{ alignSelf: "flex-start" }}
                                />
                              </Stack>
                            </Grid>

                            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                              <Stack spacing={1}>
                                <Typography
                                  variant="caption"
                                  fontWeight="bold"
                                  color="text.secondary"
                                >
                                  PHÒNG BAN
                                </Typography>
                                <Chip
                                  label={request.department}
                                  variant="outlined"
                                  icon={<BusinessIcon />}
                                  size="small"
                                  sx={{ alignSelf: "flex-start" }}
                                />
                              </Stack>
                            </Grid>
                          </Grid>

                          {request.description && (
                            <>
                              <Divider />
                              <Box>
                                <Typography
                                  variant="caption"
                                  fontWeight="bold"
                                  color="text.secondary"
                                  gutterBottom
                                >
                                  MÔ TÁ CHI TIẾT
                                </Typography>
                                <Typography variant="body2" sx={{ mt: 1 }}>
                                  {request.description}
                                </Typography>
                              </Box>
                            </>
                          )}

                          {/* Progress bar for pending requests */}
                          {request.status === "pending" && (
                            <Box>
                              <Typography
                                variant="caption"
                                color="text.secondary"
                                gutterBottom
                              >
                                Đang chờ xử lý...
                              </Typography>
                              <LinearProgress
                                sx={{
                                  borderRadius: "4px",
                                  height: 6,
                                  backgroundColor: "rgba(0, 0, 0, 0.1)",
                                }}
                              />
                            </Box>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
              </Stack>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Container>
  );
};

export default RequestPage;
