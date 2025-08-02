import React, { useState } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Box,
  Container,
  Chip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  RequestPage as RequestIcon,
  Login as LoginIcon,
  Home as HomeIcon,
  Palette as PaletteIcon,
} from "@mui/icons-material";
import { Link, useLocation } from "react-router-dom";

const NavigationBar = () => {
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);

  const navigationItems = [
    { name: "Trang chủ", icon: <HomeIcon />, path: "/" },
    { name: "Dashboard", icon: <DashboardIcon />, path: "/dashboard" },
    { name: "Yêu cầu", icon: <RequestIcon />, path: "/request" },
    { name: "Đăng nhập", icon: <LoginIcon />, path: "/login" },
  ];

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  // Ẩn navigation khi ở trang login
  if (location.pathname === "/login") {
    return null;
  }

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
        zIndex: 1300,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar sx={{ px: 0 }}>
          {/* Logo và Brand */}
          <Box sx={{ display: "flex", alignItems: "center", mr: 4 }}>
            <Box
              sx={{
                background: "linear-gradient(45deg, #FF6B6B, #4ECDC4)",
                borderRadius: "12px",
                p: 1,
                mr: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PaletteIcon sx={{ color: "white", fontSize: 28 }} />
            </Box>
            <Box>
              <Typography
                variant="h6"
                component={Link}
                to="/"
                sx={{
                  textDecoration: "none",
                  color: "white",
                  fontWeight: 700,
                  fontSize: "1.3rem",
                  background: "linear-gradient(45deg, #FFE066, #FF6B6B)",
                  backgroundClip: "text",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  "&:hover": {
                    transform: "scale(1.02)",
                    transition: "transform 0.2s ease",
                  },
                }}
              >
                ColorWare
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "rgba(255, 255, 255, 0.8)",
                  fontSize: "0.75rem",
                  display: "block",
                  lineHeight: 1,
                }}
              >
                Quản lý kho màu
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop Navigation */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              gap: 1,
              alignItems: "center",
            }}
          >
            {navigationItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Button
                  key={item.path}
                  color="inherit"
                  component={Link}
                  to={item.path}
                  startIcon={item.icon}
                  sx={{
                    borderRadius: "25px",
                    px: 3,
                    py: 1,
                    textTransform: "none",
                    fontWeight: isActive ? 600 : 400,
                    fontSize: "0.95rem",
                    background: isActive
                      ? "rgba(255, 255, 255, 0.2)"
                      : "transparent",
                    backdropFilter: isActive ? "blur(10px)" : "none",
                    border: isActive
                      ? "1px solid rgba(255, 255, 255, 0.3)"
                      : "1px solid transparent",
                    "&:hover": {
                      background: "rgba(255, 255, 255, 0.15)",
                      backdropFilter: "blur(10px)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 4px 20px rgba(0, 0, 0, 0.1)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  {item.name}
                </Button>
              );
            })}

            {/* Status Chip */}
            <Chip
              label="Online"
              size="small"
              sx={{
                ml: 2,
                background: "linear-gradient(45deg, #4CAF50, #45a049)",
                color: "white",
                fontWeight: 600,
                "&::before": {
                  content: '""',
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#4CAF50",
                  marginRight: 1,
                  animation: "pulse 2s infinite",
                },
              }}
            />
          </Box>

          {/* Mobile Navigation */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              edge="end"
              color="inherit"
              aria-label="menu"
              onClick={handleMenu}
              sx={{
                borderRadius: "12px",
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(10px)",
                "&:hover": {
                  background: "rgba(255, 255, 255, 0.2)",
                },
              }}
            >
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleClose}
              sx={{
                zIndex: 1400,
                "& .MuiPaper-root": {
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  backdropFilter: "blur(20px)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  borderRadius: "16px",
                  mt: 1,
                  minWidth: 200,
                },
              }}
            >
              {navigationItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <MenuItem
                    key={item.path}
                    component={Link}
                    to={item.path}
                    onClick={handleClose}
                    sx={{
                      color: "white",
                      fontWeight: isActive ? 600 : 400,
                      background: isActive
                        ? "rgba(255, 255, 255, 0.1)"
                        : "transparent",
                      margin: "4px 8px",
                      borderRadius: "12px",
                      "&:hover": {
                        background: "rgba(255, 255, 255, 0.15)",
                      },
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      {item.icon}
                      {item.name}
                    </Box>
                  </MenuItem>
                );
              })}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default NavigationBar;
