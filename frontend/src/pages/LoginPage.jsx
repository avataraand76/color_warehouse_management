import React, { useState } from "react";
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  Alert,
  Stack,
  Divider,
  Chip,
  Paper,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Login as LoginIcon,
  Person as PersonIcon,
  Lock as LockIcon,
  Palette as PaletteIcon,
  Security as SecurityIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import { Link } from "react-router-dom";

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Simulate login process
      await new Promise((resolve) => setTimeout(resolve, 1500));

      if (formData.username === "admin" && formData.password === "admin") {
        // Simulate successful login
        window.location.href = "/dashboard";
      } else {
        setError("Tên đăng nhập hoặc mật khẩu không đúng");
      }
    } catch (err) {
      setError("Có lỗi xảy ra khi đăng nhập");
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const features = [
    "Bảo mật cao cấp với mã hóa end-to-end",
    "Quản lý màu sắc chuyên nghiệp",
    "Giao diện hiện đại và thân thiện",
    "Hỗ trợ 24/7 từ đội ngũ chuyên gia",
  ];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
        "&::before": {
          content: '""',
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        },
      }}
    >
      <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            minHeight: "80vh",
            gap: 6,
          }}
        >
          {/* Left Side - Branding */}
          <Box
            sx={{
              flex: 1,
              display: { xs: "none", md: "block" },
              color: "white",
            }}
          >
            <Stack spacing={4}>
              {/* Logo */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box
                  sx={{
                    background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                    borderRadius: "16px",
                    p: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <PaletteIcon sx={{ fontSize: 40, color: "white" }} />
                </Box>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 800,
                    background: "linear-gradient(45deg, #FFE066, #FF6B6B)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  ColorWare
                </Typography>
              </Box>

              {/* Heading */}
              <Box>
                <Typography variant="h4" fontWeight="bold" gutterBottom>
                  Chào mừng trở lại!
                </Typography>
                <Typography variant="h6" sx={{ opacity: 0.9, lineHeight: 1.6 }}>
                  Đăng nhập để truy cập vào hệ thống quản lý kho màu thông minh
                  và hiện đại nhất.
                </Typography>
              </Box>

              {/* Features */}
              <Stack spacing={2}>
                {features.map((feature, index) => (
                  <Box
                    key={index}
                    sx={{ display: "flex", alignItems: "center", gap: 2 }}
                  >
                    <CheckCircleIcon sx={{ color: "#4ECDC4" }} />
                    <Typography variant="body1" sx={{ opacity: 0.9 }}>
                      {feature}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              {/* Stats */}
              <Box
                sx={{
                  display: "flex",
                  gap: 4,
                  mt: 4,
                }}
              >
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" fontWeight="bold">
                    2.5K+
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Màu sắc
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" fontWeight="bold">
                    99.9%
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Uptime
                  </Typography>
                </Box>
                <Box sx={{ textAlign: "center" }}>
                  <Typography variant="h4" fontWeight="bold">
                    500+
                  </Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8 }}>
                    Khách hàng
                  </Typography>
                </Box>
              </Box>
            </Stack>
          </Box>

          {/* Right Side - Login Form */}
          <Box sx={{ flex: 1, maxWidth: 480 }}>
            <Card
              elevation={0}
              sx={{
                borderRadius: "24px",
                background: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(20px)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
              }}
            >
              <CardContent sx={{ p: 6 }}>
                <Stack spacing={4}>
                  {/* Header */}
                  <Box sx={{ textAlign: "center" }}>
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 80,
                        height: 80,
                        borderRadius: "20px",
                        background: "linear-gradient(45deg, #667eea, #764ba2)",
                        mb: 3,
                      }}
                    >
                      <LoginIcon sx={{ fontSize: 40, color: "white" }} />
                    </Box>
                    <Typography variant="h4" fontWeight="bold" gutterBottom>
                      Đăng nhập
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                      Nhập thông tin đăng nhập để tiếp tục
                    </Typography>
                  </Box>

                  {/* Error Alert */}
                  {error && (
                    <Alert
                      severity="error"
                      sx={{
                        borderRadius: "12px",
                        "& .MuiAlert-icon": {
                          fontSize: "1.5rem",
                        },
                      }}
                    >
                      {error}
                    </Alert>
                  )}

                  {/* Form */}
                  <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={3}>
                      <TextField
                        fullWidth
                        label="Tên đăng nhập"
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        required
                        autoFocus
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "12px",
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonIcon color="action" />
                            </InputAdornment>
                          ),
                        }}
                      />

                      <TextField
                        fullWidth
                        label="Mật khẩu"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        required
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "12px",
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <LockIcon color="action" />
                            </InputAdornment>
                          ),
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                onClick={togglePasswordVisibility}
                                edge="end"
                              >
                                {showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />

                      <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        size="large"
                        disabled={loading}
                        sx={{
                          background:
                            "linear-gradient(45deg, #667eea, #764ba2)",
                          borderRadius: "12px",
                          py: 1.5,
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: "1.1rem",
                          "&:hover": {
                            transform: "translateY(-2px)",
                            boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                          },
                          "&:disabled": {
                            background: "linear-gradient(45deg, #ccc, #999)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                      </Button>
                    </Stack>
                  </Box>

                  <Divider>
                    <Chip
                      label="hoặc"
                      size="small"
                      sx={{ backgroundColor: "transparent" }}
                    />
                  </Divider>

                  {/* Demo Account */}
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      borderRadius: "12px",
                      background:
                        "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                      border: "1px solid rgba(0, 0, 0, 0.05)",
                    }}
                  >
                    <Stack spacing={2} alignItems="center">
                      <SecurityIcon color="primary" />
                      <Typography
                        variant="subtitle2"
                        fontWeight="bold"
                        align="center"
                      >
                        Tài khoản demo
                      </Typography>
                      <Stack spacing={1} sx={{ width: "100%" }}>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Tên đăng nhập:
                          </Typography>
                          <Chip label="admin" size="small" variant="outlined" />
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <Typography variant="body2" color="text.secondary">
                            Mật khẩu:
                          </Typography>
                          <Chip label="admin" size="small" variant="outlined" />
                        </Box>
                      </Stack>
                    </Stack>
                  </Paper>

                  {/* Back to Home */}
                  <Box sx={{ textAlign: "center" }}>
                    <Button
                      component={Link}
                      to="/"
                      variant="text"
                      sx={{
                        textTransform: "none",
                        color: "text.secondary",
                        "&:hover": {
                          color: "primary.main",
                        },
                      }}
                    >
                      ← Quay lại trang chủ
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default LoginPage;
