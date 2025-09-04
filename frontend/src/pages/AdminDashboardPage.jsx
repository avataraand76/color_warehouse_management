// frontend/src/pages/AdminDashboardPage.jsx

import React, { useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Avatar,
  Card,
  CardContent,
  Grid,
  Chip,
  TextField,
  Button,
  Stack,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CardHeader,
  Paper,
  Container,
  Autocomplete,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Business as BusinessIcon,
  Warehouse as WarehouseIcon,
  LocationOn as LocationIcon,
  Inventory as InventoryIcon,
  Science as ScienceIcon,
  Dashboard as DashboardIcon,
  ChevronLeft as ChevronLeftIcon,
  Person as PersonIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  CalendarMonth as CalendarIcon,
  AccessTime as TimeIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Assessment as AssessmentIcon,
  ImportExport as ImportExportIcon,
} from "@mui/icons-material";
import { api } from "../api/api";

const DRAWER_WIDTH = 210;

// Helper functions for date formatting
const formatDateForDisplay = (dateValue) => {
  if (!dateValue) return "";
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  } catch {
    return "";
  }
};

const formatDateForInput = (dateValue) => {
  if (!dateValue) return "";
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch {
    return "";
  }
};

// Helper function to generate random barcode
const generateRandomBarcode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 16 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
};

// Helper function to check if field needs multiline
const isMultilineField = (field) => {
  const multilineFields = [
    "address",
    "warning",
    "caution",
    "properties",
    "composition",
    "requirements",
    "first_aid",
    "preserve",
  ];
  return multilineFields.some((keyword) => field.includes(keyword));
};

// Helper function to check if field is a foreign key
const isForeignKeyField = (field) => {
  const foreignKeyFields = [
    "uuid_department",
    "uuid_warehouse",
    "uuid_chemical",
    "uuid_location",
    "from_warehouse_uuid",
    "to_warehouse_uuid",
    "uuid_exim_ticket",
    "uuid_exim_details",
  ];
  return foreignKeyFields.includes(field);
};

// Helper function to check if field is a barcode field
const isBarcodeField = (field) => {
  return field === "barcode_location" || field === "barcode_chemical";
};

// Custom Card Component for better responsive design
function ResponsiveCards({
  data,
  columns,
  onEdit,
  onAdd,
  onDelete,
  loading,
  title,
  allData,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingRow, setEditingRow] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");
  const [isAdding, setIsAdding] = useState(false);
  const [addValues, setAddValues] = useState({});
  const [deletingRow, setDeletingRow] = useState(null);

  // Filter and sort data
  const filteredData = data.filter((row) =>
    Object.values(row).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortBy] || "";
    const bValue = b[sortBy] || "";
    return sortOrder === "asc"
      ? aValue.toString().localeCompare(bValue.toString())
      : bValue.toString().localeCompare(aValue.toString());
  });

  // Event handlers
  const handleEdit = (row) => {
    const rowId = row.id || Object.values(row)[0];
    setEditingRow(rowId);
    setEditValues(row);
  };

  const handleSave = async () => {
    if (onEdit) await onEdit(editValues);
    setEditingRow(null);
    setEditValues({});
  };

  const handleCancel = () => {
    setEditingRow(null);
    setEditValues({});
  };

  const handleInputChange = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddNew = () => {
    setIsAdding(true);
    const initialValues = {};
    columns
      .filter((col) => col.editable)
      .forEach((col) => {
        initialValues[col.field] = "";
      });
    setAddValues(initialValues);
  };

  const handleAddSave = async () => {
    if (onAdd) await onAdd(addValues);
    setIsAdding(false);
    setAddValues({});
  };

  const handleAddCancel = () => {
    setIsAdding(false);
    setAddValues({});
  };

  const handleAddInputChange = (field, value) => {
    setAddValues((prev) => ({ ...prev, [field]: value }));
  };

  // Helper function to get options for foreign key fields
  const getSelectOptions = (field) => {
    if (!allData) return [];

    const optionMappers = {
      uuid_department: () =>
        (allData.departments || []).map((dept) => ({
          value: dept.uuid_department,
          label: dept.name_department,
          description: `UUID: ${dept.uuid_department}`,
          id: dept.uuid_department,
        })),
      uuid_warehouse: () =>
        (allData.warehouses || []).map((wh) => ({
          value: wh.uuid_warehouse,
          label: wh.name_warehouse,
          description: `Phòng ban: ${wh.name_department || "N/A"}`,
          id: wh.uuid_warehouse,
        })),
      uuid_chemical: () =>
        (allData.chemicals || []).map((chem) => ({
          value: chem.uuid_chemical,
          label: chem.name_chemical,
          description: `Mã vạch: ${chem.barcode_chemical || "Không có"}`,
          id: chem.uuid_chemical,
        })),
      uuid_location: () =>
        (allData.locations || []).map((loc) => ({
          value: loc.uuid_location,
          label: `${loc.shelf} - ${loc.divider} - ${loc.tier}`,
          description: `Kho: ${loc.name_warehouse || "N/A"}`,
          id: loc.uuid_location,
        })),
      from_warehouse_uuid: () =>
        (allData.warehouses || []).map((wh) => ({
          value: wh.uuid_warehouse,
          label: wh.name_warehouse,
          description: `Phòng ban: ${wh.name_department || "N/A"}`,
          id: wh.uuid_warehouse,
        })),
      to_warehouse_uuid: () =>
        (allData.warehouses || []).map((wh) => ({
          value: wh.uuid_warehouse,
          label: wh.name_warehouse,
          description: `Phòng ban: ${wh.name_department || "N/A"}`,
          id: wh.uuid_warehouse,
        })),
      uuid_exim_ticket: () =>
        (allData.eximTickets || []).map((ticket) => ({
          value: ticket.uuid_exim_ticket,
          label: `${ticket.barcode_exim || ticket.uuid_exim_ticket}`,
          description: `Loại: ${ticket.type} - Trạng thái: ${ticket.status}`,
          id: ticket.uuid_exim_ticket,
        })),
      uuid_exim_details: () =>
        (allData.eximDetails || []).map((detail) => ({
          value: detail.uuid_exim_details,
          label: `${detail.name_chemical} - ${detail.barcode_exim}`,
          description: `SL yêu cầu: ${detail.requested_quantity} - SL thực tế: ${detail.actually_quantity}`,
          id: detail.uuid_exim_details,
        })),
    };

    return optionMappers[field] ? optionMappers[field]() : [];
  };

  const handleDelete = (row) => {
    setDeletingRow(row);
  };

  const handleDeleteConfirm = async () => {
    if (onDelete && deletingRow) await onDelete(deletingRow);
    setDeletingRow(null);
  };

  const handleDeleteCancel = () => {
    setDeletingRow(null);
  };

  // Utility functions
  const formatCellValue = (value, column, row) => {
    if (column.valueFormatter) {
      return column.valueFormatter.length > 1
        ? column.valueFormatter(value, row)
        : column.valueFormatter(value);
    }
    if (!value) return "";
    if (column.type === "number") return Number(value).toLocaleString();
    if (column.type === "date")
      return formatDateForDisplay(value) || String(value);
    return String(value);
  };

  const isEditing = (rowId) => editingRow === rowId;
  const isDeleting = (rowId) =>
    deletingRow && (deletingRow.id || Object.values(deletingRow)[0]) === rowId;

  const getSortableColumns = () => {
    return columns.filter(
      (col) =>
        col.field === "created_at" ||
        col.field === "updated_at" ||
        col.field.includes("name")
    );
  };

  const getPrimaryField = (row) => {
    const primaryField = columns.find(
      (col) => col.field.includes("name") || col.field === columns[0].field
    );
    return primaryField
      ? formatCellValue(row[primaryField.field], primaryField, row)
      : "N/A";
  };

  const getSecondaryInfo = (row) => {
    const info = [];
    if (row.created_at) {
      info.push({
        icon: <CalendarIcon sx={{ fontSize: 14 }} />,
        text: new Date(row.created_at).toLocaleDateString("vi-VN"),
      });
    }
    if (row.updated_at && row.updated_at !== row.created_at) {
      info.push({
        icon: <TimeIcon sx={{ fontSize: 14 }} />,
        text: new Date(row.updated_at).toLocaleDateString("vi-VN"),
      });
    }
    return info;
  };

  // Render form field based on type
  const renderFormField = (column, values, onChange) => {
    const value = values[column.field] || "";

    if (isForeignKeyField(column.field)) {
      return (
        <Autocomplete
          size="small"
          fullWidth
          sx={{ mt: 0.5 }}
          options={getSelectOptions(column.field)}
          getOptionLabel={(option) => option?.label || ""}
          value={
            getSelectOptions(column.field).find((opt) => opt.value === value) ||
            null
          }
          onChange={(event, newValue) =>
            onChange(column.field, newValue?.value || "")
          }
          renderInput={(params) => (
            <TextField
              {...params}
              label={column.headerName.replace("UUID ", "")}
              placeholder={`Tìm kiếm ${column.headerName
                .replace("UUID ", "")
                .toLowerCase()}...`}
            />
          )}
          renderOption={(props, option) => (
            <Box component="li" {...props}>
              <Stack>
                <Typography variant="body2" fontWeight="500">
                  {option.label}
                </Typography>
                {option.description && (
                  <Typography variant="caption" color="text.secondary">
                    {option.description}
                  </Typography>
                )}
              </Stack>
            </Box>
          )}
          filterOptions={(options, { inputValue }) =>
            options.filter(
              (option) =>
                option.label.toLowerCase().includes(inputValue.toLowerCase()) ||
                (option.description &&
                  option.description
                    .toLowerCase()
                    .includes(inputValue.toLowerCase()))
            )
          }
          noOptionsText="Không tìm thấy kết quả"
          loadingText="Đang tải..."
        />
      );
    }

    if (isBarcodeField(column.field)) {
      return (
        <Box sx={{ display: "flex", gap: 1, mt: 0.5 }}>
          <TextField
            size="small"
            fullWidth
            value={value}
            onChange={(e) => onChange(column.field, e.target.value)}
            placeholder={`Nhập ${column.headerName.toLowerCase()}`}
            variant="outlined"
          />
          <Button
            size="small"
            variant="outlined"
            onClick={() => onChange(column.field, generateRandomBarcode())}
            sx={{ minWidth: "auto", px: 2 }}
            title="Tạo mã vạch ngẫu nhiên"
          >
            🔃
          </Button>
        </Box>
      );
    }

    const isMultiline = isMultilineField(column.field);
    const inputType =
      column.type === "number"
        ? "number"
        : column.type === "date"
        ? "date"
        : "text";
    const displayValue =
      column.type === "date" ? formatDateForInput(value) : value;

    return (
      <TextField
        size="small"
        fullWidth
        value={displayValue}
        onChange={(e) => onChange(column.field, e.target.value)}
        type={inputType}
        variant="outlined"
        sx={{ mt: 0.5 }}
        placeholder={`Nhập ${column.headerName.toLowerCase()}`}
        multiline={isMultiline}
        rows={isMultiline ? 2 : 1}
      />
    );
  };

  // Loading state
  if (loading) {
    return (
      <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
        <CardHeader
          title={title}
          titleTypographyProps={{
            variant: "h6",
            fontWeight: "bold",
            color: "primary",
          }}
        />
        <Box
          sx={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            py: 8,
          }}
        >
          <CircularProgress size={40} />
        </Box>
      </Card>
    );
  }

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header Controls */}
      <Box
        sx={{
          p: 2,
          borderBottom: 1,
          borderColor: "divider",
          backgroundColor: "background.paper",
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", sm: "center" }}
            justifyContent="space-between"
          >
            <Typography variant="h6" fontWeight="bold" color="primary">
              {title} ({sortedData.length} mục)
            </Typography>
          </Stack>

          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", sm: "center" }}
          >
            <TextField
              size="small"
              placeholder="Tìm kiếm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon sx={{ color: "text.secondary", mr: 1 }} />
                ),
              }}
              sx={{ flex: 1, minWidth: 200 }}
            />

            <FormControl size="small" sx={{ minWidth: 150 }}>
              <InputLabel>Sắp xếp theo</InputLabel>
              <Select
                value={sortBy}
                label="Sắp xếp theo"
                onChange={(e) => setSortBy(e.target.value)}
              >
                {getSortableColumns().map((column) => (
                  <MenuItem key={column.field} value={column.field}>
                    {column.headerName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 100 }}>
              <InputLabel>Thứ tự</InputLabel>
              <Select
                value={sortOrder}
                label="Thứ tự"
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <MenuItem value="desc">Giảm dần</MenuItem>
                <MenuItem value="asc">Tăng dần</MenuItem>
              </Select>
            </FormControl>
          </Stack>
        </Stack>
      </Box>

      {/* Cards Container */}
      <Box sx={{ flex: 1, overflow: "auto", p: 2, backgroundColor: "grey.50" }}>
        <Stack spacing={2}>
          {/* Add New Button */}
          {onAdd && !isAdding && (
            <Box
              sx={{ display: "flex", justifyContent: "center", mt: 3, pb: 2 }}
            >
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleAddNew}
                sx={{ minWidth: 140 }}
                size="large"
              >
                Thêm mới
              </Button>
            </Box>
          )}

          {/* Add New Form Card */}
          {isAdding && (
            <Card
              sx={{
                width: "100%",
                border: 2,
                borderColor: "success.main",
                backgroundColor: "success.50",
                borderStyle: "dashed",
              }}
            >
              <CardHeader
                title={
                  <Typography
                    variant="h6"
                    fontWeight="bold"
                    color="success.main"
                    sx={{ fontSize: "1.1rem" }}
                  >
                    ➕ Thêm mới {title.toLowerCase()}
                  </Typography>
                }
                action={
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      variant="contained"
                      color="success"
                      startIcon={<SaveIcon />}
                      onClick={handleAddSave}
                    >
                      Tạo mới
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<CancelIcon />}
                      onClick={handleAddCancel}
                    >
                      Hủy
                    </Button>
                  </Stack>
                }
                sx={{ pb: 1 }}
              />
              <CardContent sx={{ pt: 0 }}>
                <Grid container spacing={3}>
                  {columns
                    .filter((col) => col.editable)
                    .map((column) => (
                      <Grid
                        size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                        key={column.field}
                      >
                        <Box>
                          <Typography
                            variant="caption"
                            fontWeight="bold"
                            color="success.main"
                            sx={{
                              textTransform: "uppercase",
                              letterSpacing: 0.5,
                              fontSize: "0.7rem",
                            }}
                          >
                            {isForeignKeyField(column.field)
                              ? column.headerName.replace("UUID ", "")
                              : column.headerName}{" "}
                            *
                          </Typography>
                          {renderFormField(
                            column,
                            addValues,
                            handleAddInputChange
                          )}
                        </Box>
                      </Grid>
                    ))}
                </Grid>
              </CardContent>
            </Card>
          )}

          {/* Data Cards */}
          {sortedData.map((row) => {
            const rowId = row.id || Object.values(row)[0];
            const editing = isEditing(rowId);
            const deleting = isDeleting(rowId);
            const primaryValue = getPrimaryField(row);
            const secondaryInfo = getSecondaryInfo(row);

            return (
              <Card
                key={rowId}
                sx={{
                  width: "100%",
                  border: editing ? 2 : deleting ? 2 : 1,
                  borderColor: editing
                    ? "primary.main"
                    : deleting
                    ? "error.main"
                    : "divider",
                  backgroundColor: editing
                    ? "primary.50"
                    : deleting
                    ? "error.100"
                    : "background.paper",
                  transition: "all 0.2s ease-in-out",
                  opacity: 1,
                  boxShadow: deleting ? 3 : editing ? 2 : 1,
                  "&:hover": {
                    boxShadow: deleting ? 4 : 4,
                    transform: deleting ? "none" : "translateY(-2px)",
                  },
                }}
              >
                {/* Card Header */}
                <CardHeader
                  title={
                    <Typography
                      variant="h6"
                      fontWeight="bold"
                      color={
                        editing
                          ? "primary.main"
                          : deleting
                          ? "error.main"
                          : "text.primary"
                      }
                      sx={{ fontSize: "1.1rem" }}
                    >
                      {deleting
                        ? `⚠️ Xác nhận xóa: ${primaryValue}`
                        : primaryValue}
                    </Typography>
                  }
                  subheader={
                    deleting ? (
                      <Typography
                        variant="body2"
                        color="error.dark"
                        sx={{ mt: 1, fontWeight: "medium", fontSize: "0.9rem" }}
                      >
                        Bạn có chắc chắn muốn xóa mục này không? Hành động này
                        không thể hoàn tác.
                      </Typography>
                    ) : (
                      <Stack direction="row" spacing={2} sx={{ mt: 1 }}>
                        {secondaryInfo.map((info, idx) => (
                          <Stack
                            key={idx}
                            direction="row"
                            spacing={0.5}
                            alignItems="center"
                          >
                            {info.icon}
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {info.text}
                            </Typography>
                          </Stack>
                        ))}
                      </Stack>
                    )
                  }
                  action={
                    editing ? (
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="contained"
                          color="primary"
                          startIcon={<SaveIcon />}
                          onClick={handleSave}
                        >
                          Lưu
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<CancelIcon />}
                          onClick={handleCancel}
                        >
                          Hủy
                        </Button>
                      </Stack>
                    ) : deleting ? (
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="contained"
                          color="error"
                          startIcon={<DeleteIcon />}
                          onClick={handleDeleteConfirm}
                        >
                          Xóa
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          startIcon={<CancelIcon />}
                          onClick={handleDeleteCancel}
                        >
                          Hủy
                        </Button>
                      </Stack>
                    ) : (
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          color="primary"
                          startIcon={<EditIcon />}
                          onClick={() => handleEdit(row)}
                        >
                          Chỉnh sửa
                        </Button>
                        {onDelete && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            startIcon={<DeleteIcon />}
                            onClick={() => handleDelete(row)}
                          >
                            Xóa
                          </Button>
                        )}
                      </Stack>
                    )
                  }
                  sx={{ pb: 1 }}
                />

                {/* Card Content */}
                <CardContent sx={{ pt: 0 }}>
                  <Grid container spacing={3}>
                    {columns
                      .filter(
                        (col) =>
                          !col.field.includes("created_at") &&
                          !col.field.includes("updated_at") &&
                          !col.field.includes("uuid") &&
                          !col.hidden
                      )
                      .map((column) => (
                        <Grid
                          size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                          key={column.field}
                        >
                          <Box>
                            <Typography
                              variant="caption"
                              fontWeight="bold"
                              color={
                                editing
                                  ? "primary.main"
                                  : deleting
                                  ? "error.dark"
                                  : "primary.main"
                              }
                              sx={{
                                textTransform: "uppercase",
                                letterSpacing: 0.5,
                                fontSize: "0.7rem",
                              }}
                            >
                              {column.headerName}
                            </Typography>

                            {editing && column.editable ? (
                              renderFormField(
                                column,
                                editValues,
                                handleInputChange,
                                true
                              )
                            ) : (
                              <Typography
                                variant="body2"
                                sx={{
                                  mt: 0.5,
                                  wordBreak: "break-word",
                                  color: deleting
                                    ? "error.dark"
                                    : "text.secondary",
                                  minHeight: "1.5rem",
                                  fontWeight: deleting ? "bold" : "normal",
                                  fontSize: deleting ? "0.9rem" : "0.875rem",
                                }}
                              >
                                {formatCellValue(
                                  row[column.field],
                                  column,
                                  row
                                ) || "—"}
                              </Typography>
                            )}
                          </Box>
                        </Grid>
                      ))}
                  </Grid>
                </CardContent>
              </Card>
            );
          })}

          {/* No Data Message */}
          {!isAdding && sortedData.length === 0 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                height: "200px",
                textAlign: "center",
              }}
            >
              <Box>
                <Typography color="text.secondary" variant="h6">
                  Không có dữ liệu
                </Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{ mt: 1 }}
                >
                  {onAdd
                    ? "Nhấn 'Thêm mới' để tạo mục đầu tiên"
                    : "Thử thay đổi từ khóa tìm kiếm"}
                </Typography>
              </Box>
            </Box>
          )}
        </Stack>
      </Box>
    </Box>
  );
}

const AdminDashboardPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [drawerOpen, setDrawerOpen] = useState(!isMobile);
  const [currentTab, setCurrentTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Data states for each table
  const [departments, setDepartments] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [locations, setLocations] = useState([]);
  const [chemicals, setChemicals] = useState([]);
  const [chemicalLocations, setChemicalLocations] = useState([]);
  const [eximTickets, setEximTickets] = useState([]);
  const [eximDetails, setEximDetails] = useState([]);

  const navigationItems = [
    { label: "Tổng Quan", icon: <DashboardIcon />, key: "dashboard" },
    { label: "Phòng Ban", icon: <BusinessIcon />, key: "departments" },
    { label: "Kho Hàng", icon: <WarehouseIcon />, key: "warehouses" },
    { label: "Vị Trí", icon: <LocationIcon />, key: "locations" },
    { label: "Hóa Chất", icon: <ScienceIcon />, key: "chemicals" },
    {
      label: "Phiếu Xuất Nhập",
      icon: <ImportExportIcon />,
      key: "exim-tickets",
    },
    {
      label: "Sắp Xếp Hóa Chất",
      icon: <InventoryIcon />,
      key: "chemical-locations",
    },
  ];

  // Column definitions
  const departmentColumns = [
    {
      field: "name_department",
      headerName: "Tên Phòng Ban",
      width: 200,
      editable: true,
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  const warehouseColumns = [
    {
      field: "name_warehouse",
      headerName: "Tên Kho",
      width: 200,
      editable: true,
    },
    {
      field: "uuid_department",
      headerName: "Phòng Ban",
      width: 150,
      editable: true,
      hidden: true,
    },
    {
      field: "name_department",
      headerName: "Phòng Ban Trực Thuộc",
      width: 150,
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  const locationColumns = [
    {
      field: "location_name",
      headerName: "Tên Vị Trí",
      width: 200,
      valueFormatter: (value, row) => {
        if (row && row.shelf && row.divider && row.tier) {
          return `Kệ ${row.shelf} - Ngăn ${row.divider} - Tầng ${row.tier}`;
        }
        return value || "N/A";
      },
      hidden: true,
    },
    {
      field: "uuid_warehouse",
      headerName: "Kho",
      width: 80,
      editable: true,
      hidden: true,
    },
    { field: "name_warehouse", headerName: "Kho Trực Thuộc", width: 150 },
    {
      field: "barcode_location",
      headerName: "Mã Vạch",
      width: 150,
      editable: true,
    },
    {
      field: "shelf",
      headerName: "Kệ",
      width: 100,
      editable: true,
    },
    {
      field: "tier",
      headerName: "Tầng",
      width: 100,
      editable: true,
    },
    {
      field: "divider",
      headerName: "Ngăn",
      width: 100,
      editable: true,
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  const chemicalColumns = [
    {
      field: "name_chemical",
      headerName: "Tên Hóa Chất",
      width: 200,
      editable: true,
    },
    {
      field: "barcode_chemical",
      headerName: "Mã Vạch",
      width: 150,
      editable: true,
    },
    {
      field: "hazard_warning",
      headerName: "Cảnh Báo Nguy Hại",
      width: 150,
      editable: true,
    },
    {
      field: "caution",
      headerName: "Chú Ý/Mối Nguy",
      width: 150,
      editable: true,
    },
    {
      field: "properties",
      headerName: "Tính Chất",
      width: 120,
      editable: true,
    },
    {
      field: "composition",
      headerName: "Thành Phần",
      width: 120,
      editable: true,
    },
    {
      field: "protective_requirements",
      headerName: "Yêu Cầu Bảo Hộ",
      width: 150,
      editable: true,
    },
    {
      field: "precaution_first_aid",
      headerName: "Phòng Ngừa & Sơ Cấp Cứu",
      width: 180,
      editable: true,
    },
    {
      field: "preserve",
      headerName: "Bảo Quản",
      width: 120,
      editable: true,
    },
    {
      field: "manufacturer_name",
      headerName: "Tên Nhà Cung Cấp",
      width: 150,
      editable: true,
    },
    {
      field: "manufacturer_address",
      headerName: "Địa Chỉ NCC",
      width: 200,
      editable: true,
    },
    {
      field: "manufacturer_phone",
      headerName: "SĐT NCC",
      width: 120,
      editable: true,
    },
    {
      field: "made_in",
      headerName: "Sản Xuất Tại",
      width: 120,
      editable: true,
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  const eximTicketColumns = [
    { field: "type", headerName: "Loại", width: 100, editable: true },
    { field: "status", headerName: "Trạng Thái", width: 120, editable: true },
    {
      field: "from_warehouse_uuid",
      headerName: "Từ Kho",
      width: 120,
      editable: true,
      hidden: true,
    },
    { field: "from_warehouse_name", headerName: "Từ Kho", width: 120 },
    {
      field: "to_warehouse_uuid",
      headerName: "Đến Kho",
      width: 120,
      editable: true,
      hidden: true,
    },
    { field: "to_warehouse_name", headerName: "Đến Kho", width: 120 },
    {
      field: "barcode_exim",
      headerName: "Mã Vạch",
      width: 150,
      editable: true,
    },
    {
      field: "exported_by",
      headerName: "Người Xuất",
      width: 120,
      editable: true,
      type: "number",
    },
    {
      field: "imported_by",
      headerName: "Người Nhập",
      width: 120,
      editable: true,
      type: "number",
    },
    {
      field: "export_date",
      headerName: "Ngày Xuất",
      width: 120,
      editable: true,
      type: "date",
    },
    {
      field: "import_date",
      headerName: "Ngày Nhập",
      width: 120,
      editable: true,
      type: "date",
    },
    {
      field: "note",
      headerName: "Ghi Chú",
      width: 200,
      editable: true,
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  const chemicalLocationColumns = [
    {
      field: "uuid_location",
      headerName: "Vị Trí",
      width: 100,
      editable: true,
      hidden: true,
    },
    {
      field: "location_info",
      headerName: "Vị Trí",
      width: 150,
      valueFormatter: (value, row) => {
        if (row && row.shelf && row.divider && row.tier) {
          return `Kệ ${row.shelf} - Ngăn ${row.divider} - Tầng ${row.tier}`;
        }
        return "N/A";
      },
    },
    {
      field: "uuid_exim_details",
      headerName: "Chi Tiết Xuất Nhập",
      width: 200,
      editable: true,
      hidden: true,
    },
    { field: "name_chemical", headerName: "Hóa Chất", width: 150 },
    { field: "barcode_exim", headerName: "Mã Vạch Phiếu", width: 150 },
    {
      field: "quantity_chemical",
      headerName: "Số Lượng",
      width: 100,
      editable: true,
      type: "number",
    },
    {
      field: "weight_chemical",
      headerName: "Khối Lượng",
      width: 100,
      editable: true,
      type: "number",
    },
    { field: "unit", headerName: "Đơn Vị", width: 80, editable: true },
    {
      field: "production_date",
      headerName: "Ngày Sản Xuất",
      width: 120,
      editable: true,
      type: "date",
    },
    {
      field: "expiration_date",
      headerName: "Ngày Hết Hạn",
      width: 120,
      editable: true,
      type: "date",
    },
    {
      field: "created_at",
      headerName: "Ngày Tạo",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "updated_at",
      headerName: "Ngày Cập Nhật",
      width: 150,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
  ];

  // Generic data loader function
  const loadData = async (apiMethod, setter, errorMessage) => {
    try {
      const response = await apiMethod();
      setter(response.data || []);
    } catch (err) {
      console.error(`Error loading data:`, err);
      setError(errorMessage);
    }
  };

  // Load data functions
  const loadDepartments = useCallback(
    () =>
      loadData(
        api.getDepartments,
        setDepartments,
        "Không thể tải dữ liệu phòng ban"
      ),
    []
  );
  const loadWarehouses = useCallback(
    () =>
      loadData(api.getWarehouses, setWarehouses, "Không thể tải dữ liệu kho"),
    []
  );
  const loadLocations = useCallback(
    () =>
      loadData(api.getLocations, setLocations, "Không thể tải dữ liệu vị trí"),
    []
  );
  const loadChemicals = useCallback(
    () =>
      loadData(
        api.getChemicals,
        setChemicals,
        "Không thể tải dữ liệu hóa chất"
      ),
    []
  );
  const loadChemicalLocations = useCallback(
    () =>
      loadData(
        api.getChemicalLocations,
        setChemicalLocations,
        "Không thể tải dữ liệu vị trí hóa chất"
      ),
    []
  );
  const loadEximTickets = useCallback(
    () =>
      loadData(
        api.getEximTickets,
        setEximTickets,
        "Không thể tải phiếu xuất nhập"
      ),
    []
  );
  const loadEximDetails = useCallback(
    () =>
      loadData(
        api.getEximDetails,
        setEximDetails,
        "Không thể tải chi tiết phiếu xuất nhập"
      ),
    []
  );

  // Load data on component mount and tab change
  useEffect(() => {
    const loadTabData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Always load departments, warehouses, locations, chemicals for dropdowns
        await Promise.all([
          loadDepartments(),
          loadWarehouses(),
          loadLocations(),
          loadChemicals(),
          loadEximDetails(),
        ]);

        // Load specific tab data
        const dataLoaders = {
          5: loadEximTickets,
          6: loadChemicalLocations,
        };

        const loader = dataLoaders[currentTab];
        if (loader) {
          await loader();
        }
      } catch (err) {
        console.error("Error loading data:", err);
        setError("Có lỗi xảy ra khi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    loadTabData();
  }, [
    currentTab,
    loadDepartments,
    loadWarehouses,
    loadLocations,
    loadChemicals,
    loadEximTickets,
    loadEximDetails,
    loadChemicalLocations,
  ]);

  const handleNavigation = (index) => {
    setCurrentTab(index);
    if (isMobile) {
      setDrawerOpen(false);
    }
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  // Dashboard Overview Component
  const DashboardOverview = () => {
    const statsData = [
      {
        title: "Phòng Ban",
        value: departments.length,
        color: "#667eea",
        icon: <BusinessIcon />,
        trend: "Stable",
      },
      {
        title: "Kho Hàng",
        value: warehouses.length,
        color: "#3B82F6",
        icon: <WarehouseIcon />,
        trend: "+2",
      },
      {
        title: "Hóa Chất",
        value: chemicals.length,
        color: "#10B981",
        icon: <ScienceIcon />,
        trend: "+15%",
      },
      {
        title: "Vị Trí Lưu Trữ",
        value: chemicalLocations.length,
        color: "#8B5CF6",
        icon: <LocationIcon />,
        trend: "+5%",
      },
    ];

    const quickActions = [
      {
        icon: <BusinessIcon />,
        label: "Quản lý Phòng Ban",
        onClick: () => handleNavigation(1),
        gradient: "linear-gradient(45deg, #667eea, #764ba2)",
      },
      {
        icon: <WarehouseIcon />,
        label: "Quản lý Kho Hàng",
        onClick: () => handleNavigation(2),
        gradient: "linear-gradient(45deg, #3B82F6, #1E40AF)",
      },
      {
        icon: <ScienceIcon />,
        label: "Quản lý Hóa Chất",
        onClick: () => handleNavigation(4),
        gradient: "linear-gradient(45deg, #10B981, #059669)",
      },
      {
        icon: <InventoryIcon />,
        label: "Sắp Xếp Hóa Chất",
        onClick: () => handleNavigation(6),
        gradient: "linear-gradient(45deg, #8B5CF6, #7C3AED)",
      },
    ];

    return (
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 6 }}>
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
            <Avatar
              sx={{
                width: 60,
                height: 60,
                background: "linear-gradient(45deg, #667eea, #764ba2)",
              }}
            >
              <DashboardIcon sx={{ fontSize: 30 }} />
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
                🏭 Admin Dashboard
              </Typography>
              <Typography variant="h6" color="text.secondary">
                Hệ thống quản lý kho hóa chất và màu sắc
              </Typography>
            </Box>
          </Stack>
        </Box>

        {/* Statistics */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statsData.map((stat, index) => (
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
                    transform: "translateY(-4px)",
                    boxShadow: "0 12px 24px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <Stack spacing={2} alignItems="center" textAlign="center">
                  <Avatar
                    sx={{
                      width: 50,
                      height: 50,
                      background: `linear-gradient(45deg, ${stat.color}, ${stat.color}aa)`,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Typography variant="h4" fontWeight="bold">
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.title}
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

        {/* Quick Actions */}
        <Card
          elevation={0}
          sx={{
            p: 4,
            mb: 4,
            borderRadius: "20px",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
            border: "1px solid rgba(0, 0, 0, 0.05)",
          }}
        >
          <Typography
            variant="h5"
            fontWeight="bold"
            gutterBottom
            sx={{ mb: 3 }}
          >
            🚀 Truy Cập Nhanh
          </Typography>
          <Grid container spacing={3}>
            {quickActions.map((action, index) => (
              <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={action.icon}
                  onClick={action.onClick}
                  sx={{
                    py: 2,
                    borderRadius: "12px",
                    background: action.gradient,
                    "&:hover": {
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(0, 0, 0, 0.15)",
                    },
                    transition: "all 0.3s ease",
                  }}
                >
                  {action.label}
                </Button>
              </Grid>
            ))}
          </Grid>
        </Card>

        {/* Summary Information */}
        <Paper
          elevation={0}
          sx={{
            p: 4,
            borderRadius: "20px",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
          }}
        >
          <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 3 }}>
            <Avatar
              sx={{
                width: 50,
                height: 50,
                background: "rgba(255, 255, 255, 0.2)",
              }}
            >
              <AssessmentIcon sx={{ fontSize: 24 }} />
            </Avatar>
            <Typography variant="h5" fontWeight="bold">
              📊 Tổng Quan Hệ Thống
            </Typography>
          </Stack>
          <Typography variant="body1" sx={{ lineHeight: 1.8 }}>
            Hệ thống đang quản lý{" "}
            <strong>{departments.length} phòng ban</strong>,{" "}
            <strong>{warehouses.length} kho hàng</strong>, và{" "}
            <strong>{chemicals.length} loại hóa chất</strong> khác nhau. Tổng
            cộng có <strong>{chemicalLocations.length} vị trí lưu trữ</strong>{" "}
            đang được sử dụng với các phiếu xuất nhập được theo dõi một cách chi
            tiết và chính xác.
          </Typography>
        </Paper>
      </Container>
    );
  };

  // Get table data and columns based on current tab
  const getTableProps = () => {
    const tableConfigs = {
      1: {
        data: departments,
        columns: departmentColumns,
        idField: "uuid_department",
        updateApi: api.updateDepartment,
        createApi: api.createDepartment,
        deleteApi: api.deleteDepartment,
        reloadFn: loadDepartments,
        title: "Danh sách phòng ban",
      },
      2: {
        data: warehouses,
        columns: warehouseColumns,
        idField: "uuid_warehouse",
        updateApi: api.updateWarehouse,
        createApi: api.createWarehouse,
        deleteApi: api.deleteWarehouse,
        reloadFn: loadWarehouses,
        title: "Danh sách kho hàng",
      },
      3: {
        data: locations,
        columns: locationColumns,
        idField: "uuid_location",
        updateApi: api.updateLocation,
        createApi: api.createLocation,
        deleteApi: api.deleteLocation,
        reloadFn: loadLocations,
        title: "Danh sách vị trí lưu trữ",
      },
      4: {
        data: chemicals,
        columns: chemicalColumns,
        idField: "uuid_chemical",
        updateApi: api.updateChemical,
        createApi: api.createChemical,
        deleteApi: api.deleteChemical,
        reloadFn: loadChemicals,
        title: "Danh sách hóa chất",
      },
      5: {
        data: eximTickets,
        columns: eximTicketColumns,
        idField: "uuid_exim_ticket",
        updateApi: api.updateEximTicket,
        createApi: api.createEximTicket,
        deleteApi: api.deleteEximTicket,
        reloadFn: loadEximTickets,
        title: "Phiếu xuất nhập",
      },
      6: {
        data: chemicalLocations,
        columns: chemicalLocationColumns,
        idField: "uuid_chemical_location",
        updateApi: api.updateChemicalLocation,
        createApi: api.createChemicalLocation,
        deleteApi: api.deleteChemicalLocation,
        reloadFn: loadChemicalLocations,
        title: "Sắp xếp hóa chất trong kho",
      },
    };

    const config = tableConfigs[currentTab];
    if (!config) return null;

    return {
      data: config.data.map((item) => ({ ...item, id: item[config.idField] })),
      columns: config.columns,
      onEdit: async (editedRow) => {
        await config.updateApi(editedRow[config.idField], editedRow);
        await config.reloadFn();
      },
      onAdd: config.createApi
        ? async (newData) => {
            await config.createApi(newData);
            await config.reloadFn();
          }
        : null,
      onDelete: config.deleteApi
        ? async (rowToDelete) => {
            await config.deleteApi(rowToDelete[config.idField]);
            await config.reloadFn();
          }
        : null,
      title: config.title,
    };
  };

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "calc(100vh - 80px)",
        overflow: "hidden",
      }}
    >
      {/* Sidebar */}
      <Drawer
        variant={isMobile ? "temporary" : "persistent"}
        open={drawerOpen}
        onClose={toggleDrawer}
        sx={{
          width: drawerOpen ? DRAWER_WIDTH : 0,
          flexShrink: 0,
          zIndex: 1200,
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            background: "linear-gradient(180deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            borderRight: "none",
            marginTop: isMobile ? 0 : "80px",
            height: isMobile ? "100%" : "calc(100% - 80px)",
          },
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            alignItems: "center",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
            <Avatar sx={{ bgcolor: "rgba(255,255,255,0.2)", mr: 2 }}>
              <PersonIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">
                Admin
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                Quản trị viên
              </Typography>
            </Box>
          </Box>
          {isMobile && (
            <IconButton onClick={toggleDrawer} sx={{ color: "white" }}>
              <ChevronLeftIcon />
            </IconButton>
          )}
        </Box>

        {/* Navigation */}
        <List sx={{ flex: 1, px: 1 }}>
          {navigationItems.map((item, index) => (
            <ListItem key={item.key} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                selected={currentTab === index}
                onClick={() => handleNavigation(index)}
                sx={{
                  borderRadius: 2,
                  justifyContent: "flex-start",
                  px: 2,
                  minHeight: 48,
                  "&.Mui-selected": {
                    backgroundColor: "rgba(255,255,255,0.2)",
                  },
                  "&:hover": {
                    backgroundColor: "rgba(255,255,255,0.1)",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: "white",
                    minWidth: 40,
                    mr: 1,
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: "0.9rem",
                    fontWeight: currentTab === index ? "bold" : "normal",
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>

      {/* Main Content */}
      <Box
        sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}
      >
        {/* Mobile Header */}
        {isMobile && (
          <Box
            sx={{
              p: 2,
              borderBottom: 1,
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              backgroundColor: "background.paper",
            }}
          >
            <IconButton onClick={toggleDrawer} edge="start" sx={{ mr: 2 }}>
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight="bold" color="primary">
              {navigationItems[currentTab]?.label || "Admin Dashboard"}
            </Typography>
          </Box>
        )}

        {/* Content Area */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {error && (
            <Alert
              severity="error"
              sx={{ m: 2 }}
              onClose={() => setError(null)}
            >
              {error}
            </Alert>
          )}

          {currentTab === 0 ? (
            <DashboardOverview />
          ) : (
            <Box
              sx={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                height: "100%",
                overflow: "hidden",
              }}
            >
              <Box
                sx={{ px: 2, py: 1, borderBottom: 1, borderColor: "divider" }}
              >
                <Typography variant="h5" fontWeight="bold" color="primary">
                  {navigationItems[currentTab]?.label}
                </Typography>
              </Box>
              <Box sx={{ flex: 1, overflow: "hidden" }}>
                {(() => {
                  const tableProps = getTableProps();
                  return tableProps ? (
                    <ResponsiveCards
                      data={tableProps.data}
                      columns={tableProps.columns}
                      onEdit={tableProps.onEdit}
                      onAdd={tableProps.onAdd}
                      onDelete={tableProps.onDelete}
                      loading={loading}
                      title={tableProps.title}
                      allData={{
                        departments,
                        warehouses,
                        locations,
                        chemicals,
                        chemicalLocations,
                        eximTickets,
                        eximDetails,
                      }}
                    />
                  ) : null;
                })()}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default AdminDashboardPage;
