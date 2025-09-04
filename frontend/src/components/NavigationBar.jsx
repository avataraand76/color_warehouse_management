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
  Avatar,
  Divider,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  RequestPage as RequestIcon,
  Login as LoginIcon,
  Logout as LogoutIcon,
  Home as HomeIcon,
  Palette as PaletteIcon,
  Warehouse as WarehouseIcon,
  AccountCircle as AccountCircleIcon,
} from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "react-router-dom";

const NavigationBar = ({ isAuthenticated, setIsAuthenticated }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [anchorEl, setAnchorEl] = useState(null);
  const [userMenuAnchorEl, setUserMenuAnchorEl] = useState(null);

  // Get user info from localStorage if available
  const userInfo = isAuthenticated
    ? JSON.parse(localStorage.getItem("user") || "{}")
    : {};

  const getNavigationItems = () => {
    const baseItems = [
      { name: "Trang chủ", icon: <HomeIcon />, path: "/" },
      { name: "AdminDashboard", icon: <DashboardIcon />, path: "/dashboard" },
      { name: "Kho chính", icon: <WarehouseIcon />, path: "/warehouse" },
      { name: "Phòng màu", icon: <PaletteIcon />, path: "/color" },
      { name: "Yêu cầu", icon: <RequestIcon />, path: "/request" },
    ];

    if (!isAuthenticated) {
      return [
        ...baseItems,
        { name: "Đăng nhập", icon: <LoginIcon />, path: "/login" },
      ];
    }

    return baseItems;
  };

  const navigationItems = getNavigationItems();

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleUserMenuOpen = (event) => {
    setUserMenuAnchorEl(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchorEl(null);
  };

  const handleLogout = () => {
    // Clear auth data
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setIsAuthenticated(false);

    // Close menu
    handleUserMenuClose();

    // Navigate to login page
    navigate("/login");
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
                  textTransform: "uppercase",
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
                sigp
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
                Quản lý phẩm màu hóa chất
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

            {/* User menu (only shows when authenticated) */}
            {isAuthenticated && (
              <Box>
                <IconButton
                  onClick={handleUserMenuOpen}
                  sx={{
                    ml: 2,
                    background: "rgba(255, 255, 255, 0.15)",
                    "&:hover": {
                      background: "rgba(255, 255, 255, 0.25)",
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "primary.dark",
                      width: 36,
                      height: 36,
                      border: "2px solid white",
                    }}
                  >
                    <AccountCircleIcon />
                  </Avatar>
                </IconButton>
                <Menu
                  anchorEl={userMenuAnchorEl}
                  open={Boolean(userMenuAnchorEl)}
                  onClose={handleUserMenuClose}
                  sx={{
                    mt: 1.5,
                    "& .MuiPaper-root": {
                      borderRadius: "12px",
                      minWidth: 180,
                      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)",
                      border: "1px solid rgba(255, 255, 255, 0.1)",
                    },
                  }}
                  transformOrigin={{ horizontal: "right", vertical: "top" }}
                  anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                >
                  <Box sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="subtitle1" fontWeight={600}>
                      Mã NV: {userInfo.employee_id || "-"}
                    </Typography>
                  </Box>
                  <Divider />
                  <MenuItem
                    onClick={handleLogout}
                    sx={{
                      py: 1.5,
                      m: 1,
                      borderRadius: "8px",
                      "&:hover": { bgcolor: "error.lighter" },
                    }}
                  >
                    <LogoutIcon
                      fontSize="small"
                      sx={{ mr: 2, color: "error.main" }}
                    />
                    <Typography
                      variant="body2"
                      color="error.main"
                      fontWeight={600}
                    >
                      Đăng xuất
                    </Typography>
                  </MenuItem>
                </Menu>
              </Box>
            )}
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

              {/* Mobile Logout Button (only when authenticated) */}
              {isAuthenticated && (
                <Box>
                  <Divider
                    sx={{ my: 1, borderColor: "rgba(255, 255, 255, 0.1)" }}
                  />
                  <MenuItem
                    onClick={handleLogout}
                    sx={{
                      margin: "4px 8px",
                      borderRadius: "12px",
                      color: "#ff5252",
                      "&:hover": {
                        background: "rgba(255, 99, 99, 0.15)",
                      },
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <LogoutIcon />
                      Đăng xuất
                    </Box>
                  </MenuItem>
                </Box>
              )}
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default NavigationBar;
