import React from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  Stack,
  Avatar,
  Chip,
  IconButton,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  RequestPage as RequestIcon,
  TrendingUp as TrendingUpIcon,
  Security as SecurityIcon,
  Speed as SpeedIcon,
  Palette as PaletteIcon,
  Science as ScienceIcon,
  Inventory as InventoryIcon,
  ArrowForward as ArrowForwardIcon,
  Star as StarIcon,
  Warehouse as WarehouseIcon,
} from "@mui/icons-material";
import { Link } from "react-router-dom";

const HomePage = () => {
  const features = [
    {
      title: "Dashboard Admin",
      description:
        "Giao diện quản lý trực quan với biểu đồ và thống kê real-time",
      icon: <DashboardIcon />,
      path: "/dashboard",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      stats: "15+ modules",
    },
    {
      title: "Phòng màu",
      description: "Quản lý và theo dõi tồn kho màu sắc với giao diện hiện đại",
      icon: <PaletteIcon />,
      path: "/color",
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      stats: "2.5K+ colors",
    },
    {
      title: "Kho chính",
      description: "Giám sát và quản lý hệ thống kho bãi một cách hiệu quả",
      icon: <WarehouseIcon />,
      path: "/warehouse",
      gradient: "linear-gradient(135deg, #3B82F6 0%, #1E40AF 100%)",
      stats: "Smart monitoring",
    },
    {
      title: "Yêu cầu màu sắc",
      description: "Tạo và theo dõi yêu cầu với workflow tự động hóa",
      icon: <RequestIcon />,
      path: "/request",
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      stats: "Fast processing",
    },
  ];

  const stats = [
    {
      label: "Màu sắc được quản lý",
      value: "2,547",
      icon: <PaletteIcon />,
      color: "#FF6B6B",
      trend: "+12%",
    },
    {
      label: "Yêu cầu hoàn thành",
      value: "1,249",
      icon: <TrendingUpIcon />,
      color: "#4ECDC4",
      trend: "+8%",
    },
    {
      label: "Tồn kho hiện tại",
      value: "98.5%",
      icon: <InventoryIcon />,
      color: "#45B7D1",
      trend: "+2%",
    },
    {
      label: "Hiệu suất hệ thống",
      value: "99.9%",
      icon: <SpeedIcon />,
      color: "#96CEB4",
      trend: "Stable",
    },
  ];

  const highlights = [
    "Quản lý màu sắc chuyên nghiệp",
    "Workflow tự động hóa",
    "Báo cáo thống kê chi tiết",
    "Bảo mật cao cấp",
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          py: 8,
          position: "relative",
          overflow: "hidden",
          "&::before": {
            content: '""',
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          },
        }}
      >
        <Container maxWidth="lg" sx={{ position: "relative", zIndex: 1 }}>
          <Grid container spacing={6} alignItems="center">
            <Grid size={{ xs: 12, md: 7 }}>
              <Stack spacing={3}>
                <Chip
                  label="🎨 Color Management System"
                  sx={{
                    background: "rgba(255, 255, 255, 0.2)",
                    color: "white",
                    backdropFilter: "blur(10px)",
                    fontWeight: 600,
                    alignSelf: "flex-start",
                  }}
                />

                <Typography
                  variant="h2"
                  component="h1"
                  sx={{
                    fontWeight: 800,
                    fontSize: { xs: "2.5rem", md: "3.5rem" },
                    lineHeight: 1.2,
                    background: "linear-gradient(45deg, #FFE066, #FF6B6B)",
                    backgroundClip: "text",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  ColorWare
                </Typography>

                <Typography
                  variant="h5"
                  sx={{
                    fontWeight: 400,
                    opacity: 0.9,
                    lineHeight: 1.4,
                  }}
                >
                  Hệ thống quản lý kho màu thông minh với công nghệ hiện đại
                </Typography>

                <Typography
                  variant="body1"
                  sx={{
                    fontSize: "1.1rem",
                    opacity: 0.8,
                    maxWidth: 500,
                  }}
                >
                  Tối ưu hóa quy trình quản lý màu sắc với AI và automation,
                  giúp doanh nghiệp nâng cao hiệu suất và chất lượng sản phẩm.
                </Typography>

                <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    size="large"
                    component={Link}
                    to="/dashboard"
                    endIcon={<ArrowForwardIcon />}
                    sx={{
                      background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                      px: 4,
                      py: 1.5,
                      borderRadius: "25px",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "1.1rem",
                      "&:hover": {
                        transform: "translateY(-2px)",
                        boxShadow: "0 8px 25px rgba(0, 0, 0, 0.2)",
                      },
                      transition: "all 0.3s ease",
                    }}
                  >
                    Khám phá ngay
                  </Button>

                  <Button
                    variant="outlined"
                    size="large"
                    component={Link}
                    to="/request"
                    sx={{
                      borderColor: "rgba(255, 255, 255, 0.5)",
                      color: "white",
                      px: 4,
                      py: 1.5,
                      borderRadius: "25px",
                      textTransform: "none",
                      fontWeight: 600,
                      "&:hover": {
                        borderColor: "white",
                        background: "rgba(255, 255, 255, 0.1)",
                        transform: "translateY(-2px)",
                      },
                      transition: "all 0.3s ease",
                    }}
                  >
                    Tạo yêu cầu
                  </Button>
                </Stack>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, md: 5 }}>
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 2,
                  justifyContent: "center",
                }}
              >
                {highlights.map((highlight, index) => (
                  <Chip
                    key={index}
                    label={highlight}
                    icon={<StarIcon />}
                    sx={{
                      background: "rgba(255, 255, 255, 0.15)",
                      color: "white",
                      backdropFilter: "blur(10px)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      fontWeight: 500,
                      "&:hover": {
                        background: "rgba(255, 255, 255, 0.25)",
                      },
                    }}
                  />
                ))}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 8 }}>
        {/* Stats Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            align="center"
            sx={{
              fontWeight: 700,
              mb: 2,
              background: "linear-gradient(45deg, #667eea, #764ba2)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Thống kê hệ thống
          </Typography>

          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Hiệu suất và số liệu hoạt động real-time
          </Typography>

          <Grid container spacing={4}>
            {stats.map((stat, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Card
                  elevation={0}
                  sx={{
                    p: 3,
                    height: "100%",
                    background:
                      "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                    border: "1px solid rgba(0, 0, 0, 0.05)",
                    borderRadius: "20px",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
                    },
                  }}
                >
                  <Stack spacing={2} alignItems="center" textAlign="center">
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        background: `linear-gradient(45deg, ${stat.color}, ${stat.color}aa)`,
                      }}
                    >
                      {stat.icon}
                    </Avatar>

                    <Typography variant="h3" fontWeight="bold">
                      {stat.value}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {stat.label}
                    </Typography>

                    <Chip
                      label={stat.trend}
                      size="small"
                      sx={{
                        background: `linear-gradient(45deg, ${stat.color}22, ${stat.color}44)`,
                        color: stat.color,
                        fontWeight: 600,
                      }}
                    />
                  </Stack>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography
            variant="h3"
            component="h2"
            align="center"
            sx={{
              fontWeight: 700,
              mb: 2,
              background: "linear-gradient(45deg, #667eea, #764ba2)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Tính năng nổi bật
          </Typography>

          <Typography
            variant="h6"
            align="center"
            color="text.secondary"
            sx={{ mb: 6 }}
          >
            Công cụ mạnh mẽ cho quản lý màu sắc chuyên nghiệp
          </Typography>

          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid size={{ xs: 12, md: 6 }} key={index}>
                <Card
                  elevation={0}
                  sx={{
                    height: "100%",
                    background: feature.gradient,
                    color: "white",
                    borderRadius: "24px",
                    overflow: "hidden",
                    position: "relative",
                    transition: "all 0.3s ease",
                    "&:hover": {
                      transform: "translateY(-8px)",
                      boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
                    },
                    "&::before": {
                      content: '""',
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M20 20c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10zm10 0c0-5.5-4.5-10-10-10s-10 4.5-10 10 4.5 10 10 10 10-4.5 10-10z'/%3E%3C/g%3E%3C/svg%3E")`,
                    },
                  }}
                >
                  <CardContent sx={{ p: 4, position: "relative", zIndex: 1 }}>
                    <Stack spacing={3}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Avatar
                          sx={{
                            width: 60,
                            height: 60,
                            background: "rgba(255, 255, 255, 0.2)",
                            backdropFilter: "blur(10px)",
                          }}
                        >
                          {feature.icon}
                        </Avatar>

                        <Chip
                          label={feature.stats}
                          size="small"
                          sx={{
                            background: "rgba(255, 255, 255, 0.2)",
                            color: "white",
                            backdropFilter: "blur(10px)",
                            fontWeight: 600,
                          }}
                        />
                      </Box>

                      <Typography variant="h4" fontWeight="bold">
                        {feature.title}
                      </Typography>

                      <Typography
                        variant="body1"
                        sx={{ opacity: 0.9, lineHeight: 1.6 }}
                      >
                        {feature.description}
                      </Typography>

                      <Button
                        component={Link}
                        to={feature.path}
                        variant="contained"
                        endIcon={<ArrowForwardIcon />}
                        sx={{
                          background: "rgba(255, 255, 255, 0.2)",
                          backdropFilter: "blur(10px)",
                          color: "white",
                          border: "1px solid rgba(255, 255, 255, 0.3)",
                          borderRadius: "20px",
                          textTransform: "none",
                          fontWeight: 600,
                          alignSelf: "flex-start",
                          "&:hover": {
                            background: "rgba(255, 255, 255, 0.3)",
                            transform: "translateX(4px)",
                          },
                          transition: "all 0.3s ease",
                        }}
                      >
                        Truy cập ngay
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Paper
          elevation={0}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            p: 6,
            borderRadius: "24px",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Stack spacing={3} alignItems="center">
            <SecurityIcon sx={{ fontSize: 60, opacity: 0.8 }} />

            <Typography variant="h4" fontWeight="bold">
              Sẵn sàng bắt đầu?
            </Typography>

            <Typography variant="h6" sx={{ opacity: 0.9, maxWidth: 600 }}>
              Tham gia cùng hàng nghìn doanh nghiệp đã tin tưởng ColorWare để
              quản lý màu sắc một cách chuyên nghiệp.
            </Typography>

            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/dashboard"
              sx={{
                background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                px: 6,
                py: 2,
                borderRadius: "25px",
                textTransform: "none",
                fontWeight: 600,
                fontSize: "1.1rem",
                "&:hover": {
                  transform: "translateY(-2px)",
                  boxShadow: "0 8px 25px rgba(0, 0, 0, 0.3)",
                },
                transition: "all 0.3s ease",
              }}
            >
              Bắt đầu ngay hôm nay
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
};

export default HomePage;
