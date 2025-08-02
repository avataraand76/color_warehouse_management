// frontend/src/pages/AdminDashboardPage.jsx

import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  CircularProgress,
  Alert,
  useTheme,
  useMediaQuery,
  AppBar,
  Toolbar,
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
} from "@mui/material";
import {
  Menu as MenuIcon,
  Business as BusinessIcon,
  Warehouse as WarehouseIcon,
  LocationOn as LocationIcon,
  Inventory as InventoryIcon,
  Science as ScienceIcon,
  Info as InfoIcon,
  MoveToInbox as MoveIcon,
  RequestPage as RequestIcon,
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
} from "@mui/icons-material";
import { api } from "../api/api";

const DRAWER_WIDTH = 210;

// Helper functions for date formatting
const formatDateForDisplay = (dateValue) => {
  if (!dateValue) return "";
  try {
    const date = new Date(dateValue);
    if (isNaN(date.getTime())) return "";

    // Get local date components to avoid timezone issues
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

    // Get local date components to avoid timezone issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`; // Returns YYYY-MM-DD format in local time
  } catch {
    return "";
  }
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
    if (onEdit) {
      await onEdit(editValues);
    }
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
    // Initialize add values with empty strings for editable fields
    const initialValues = {};
    columns
      .filter((col) => col.editable)
      .forEach((col) => {
        initialValues[col.field] = "";
      });
    setAddValues(initialValues);
  };

  const handleAddSave = async () => {
    if (onAdd) {
      await onAdd(addValues);
    }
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

    switch (field) {
      case "id_department":
        return (allData.departments || []).map((dept) => ({
          value: dept.id_department,
          label: dept.name_department,
          id: dept.id_department,
        }));
      case "id_warehouse":
        return (allData.warehouses || []).map((wh) => ({
          value: wh.id_warehouse,
          label: wh.name_warehouse,
          id: wh.id_warehouse,
        }));
      case "id_chemical":
        return (allData.chemicals || []).map((chem) => ({
          value: chem.id_chemical,
          label: chem.name_chemical,
          id: chem.id_chemical,
        }));
      case "id_lot":
        return (allData.lots || []).map((lot) => ({
          value: lot.id_lot,
          label: lot.name_lot,
          id: lot.id_lot,
        }));
      case "id_location":
        return (allData.locations || []).map((loc) => ({
          value: loc.id_location,
          label: `${loc.shelf} - ${loc.divider} - ${loc.tier}`,
          id: loc.id_location,
        }));
      case "from_warehouse_id":
      case "to_warehouse_id":
        return (allData.warehouses || []).map((wh) => ({
          value: wh.id_warehouse,
          label: wh.name_warehouse,
          id: wh.id_warehouse,
        }));
      case "id_movement_ticket":
        return (allData.movementTickets || []).map((ticket) => ({
          value: ticket.id_movement_ticket,
          label: `${ticket.uuid_movement_ticket} - ${ticket.type}`,
          id: ticket.id_movement_ticket,
        }));
      case "id_chemical_lot_location":
        return (allData.chemicalLotLocations || []).map((cll) => ({
          value: cll.id_chemical_lot_location,
          label: `${cll.name_chemical} - ${cll.name_lot}`,
          id: cll.id_chemical_lot_location,
        }));
      case "id_request_ticket":
        return (allData.requestTickets || []).map((ticket) => ({
          value: ticket.id_request_ticket,
          label: `${ticket.uuid_request_ticket} - ${ticket.request_type}`,
          id: ticket.id_request_ticket,
        }));
      case "id_leftover_ticket":
        return (allData.leftoverTickets || []).map((ticket) => ({
          value: ticket.id_leftover_ticket,
          label: `${ticket.uuid_leftover_ticket} - ${ticket.status}`,
          id: ticket.id_leftover_ticket,
        }));
      case "id_details_information":
        return (allData.detailsInformation || []).map((info) => ({
          value: info.id_details_information,
          label: `${info.manufacturer_name || "N/A"} - ${
            info.made_in || "N/A"
          }`,
          id: info.id_details_information,
        }));
      default:
        return [];
    }
  };

  // Helper function to check if field is a foreign key
  const isForeignKeyField = (field) => {
    return [
      "id_department",
      "id_warehouse",
      "id_chemical",
      "id_lot",
      "id_location",
      "from_warehouse_id",
      "to_warehouse_id",
      "id_movement_ticket",
      "id_chemical_lot_location",
      "id_request_ticket",
      "id_leftover_ticket",
      "id_details_information",
      "id_chemical_lot",
    ].includes(field);
  };

  const handleDelete = (row) => {
    setDeletingRow(row);
  };

  const handleDeleteConfirm = async () => {
    if (onDelete && deletingRow) {
      await onDelete(deletingRow);
    }
    setDeletingRow(null);
  };

  const handleDeleteCancel = () => {
    setDeletingRow(null);
  };

  // Utility functions
  const formatCellValue = (value, column, row) => {
    if (column.valueFormatter) {
      // Check if valueFormatter accepts row parameter
      if (column.valueFormatter.length > 1) {
        return column.valueFormatter(value, row);
      }
      return column.valueFormatter(value);
    }
    if (!value) return "";
    if (column.type === "number") return Number(value).toLocaleString();
    if (column.type === "date") {
      return formatDateForDisplay(value) || String(value);
    }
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
          {/* Add New Button at bottom */}
          {onAdd && !isAdding && (
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                mt: 3,
                pb: 2,
              }}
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

          {/* Add New Form Card - Always show when adding */}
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
                              ? column.headerName.replace("ID ", "")
                              : column.headerName}{" "}
                            *
                          </Typography>
                          {isForeignKeyField(column.field) ? (
                            <FormControl
                              size="small"
                              fullWidth
                              sx={{ mt: 0.5 }}
                            >
                              <InputLabel>
                                {column.headerName.replace("ID ", "")}
                              </InputLabel>
                              <Select
                                value={addValues[column.field] || ""}
                                label={column.headerName.replace("ID ", "")}
                                onChange={(e) =>
                                  handleAddInputChange(
                                    column.field,
                                    e.target.value
                                  )
                                }
                              >
                                {getSelectOptions(column.field).map(
                                  (option) => (
                                    <MenuItem
                                      key={option.id}
                                      value={option.value}
                                    >
                                      {option.label}
                                    </MenuItem>
                                  )
                                )}
                              </Select>
                            </FormControl>
                          ) : (
                            <TextField
                              size="small"
                              fullWidth
                              value={
                                column.type === "date"
                                  ? formatDateForInput(addValues[column.field])
                                  : addValues[column.field] || ""
                              }
                              onChange={(e) =>
                                handleAddInputChange(
                                  column.field,
                                  e.target.value
                                )
                              }
                              type={
                                column.type === "number"
                                  ? "number"
                                  : column.type === "date"
                                  ? "date"
                                  : "text"
                              }
                              variant="outlined"
                              sx={{ mt: 0.5 }}
                              placeholder={`Nhập ${column.headerName.toLowerCase()}`}
                              multiline={
                                column.field.includes("address") ||
                                column.field.includes("warning") ||
                                column.field.includes("caution") ||
                                column.field.includes("properties") ||
                                column.field.includes("composition") ||
                                column.field.includes("requirements") ||
                                column.field.includes("first_aid") ||
                                column.field.includes("preserve")
                              }
                              rows={
                                column.field.includes("address") ||
                                column.field.includes("warning") ||
                                column.field.includes("caution") ||
                                column.field.includes("properties") ||
                                column.field.includes("composition") ||
                                column.field.includes("requirements") ||
                                column.field.includes("first_aid") ||
                                column.field.includes("preserve")
                                  ? 2
                                  : 1
                              }
                              onFocus={
                                column.type === "number"
                                  ? (e) =>
                                      e.target.addEventListener(
                                        "wheel",
                                        function (e) {
                                          e.preventDefault();
                                        },
                                        { passive: false }
                                      )
                                  : undefined
                              }
                            />
                          )}
                        </Box>
                      </Grid>
                    ))}
                </Grid>
              </CardContent>
            </Card>
          )}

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
                      sx={{
                        fontSize: "1.1rem",
                      }}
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
                        sx={{
                          mt: 1,
                          fontWeight: "medium",
                          fontSize: "0.9rem",
                        }}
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
                              isForeignKeyField(column.field) ? (
                                <FormControl
                                  size="small"
                                  fullWidth
                                  sx={{ mt: 0.5 }}
                                >
                                  <InputLabel>
                                    {column.headerName.replace("ID ", "")}
                                  </InputLabel>
                                  <Select
                                    value={editValues[column.field] || ""}
                                    label={column.headerName.replace("ID ", "")}
                                    onChange={(e) =>
                                      handleInputChange(
                                        column.field,
                                        e.target.value
                                      )
                                    }
                                  >
                                    {getSelectOptions(column.field).map(
                                      (option) => (
                                        <MenuItem
                                          key={option.id}
                                          value={option.value}
                                        >
                                          {option.label}
                                        </MenuItem>
                                      )
                                    )}
                                  </Select>
                                </FormControl>
                              ) : (
                                <TextField
                                  size="small"
                                  fullWidth
                                  value={
                                    column.type === "date"
                                      ? formatDateForInput(
                                          editValues[column.field]
                                        )
                                      : editValues[column.field] || ""
                                  }
                                  onChange={(e) =>
                                    handleInputChange(
                                      column.field,
                                      e.target.value
                                    )
                                  }
                                  type={
                                    column.type === "number"
                                      ? "number"
                                      : column.type === "date"
                                      ? "date"
                                      : "text"
                                  }
                                  variant="outlined"
                                  sx={{ mt: 0.5 }}
                                  multiline={
                                    column.field.includes("address") ||
                                    column.field.includes("warning") ||
                                    column.field.includes("caution") ||
                                    column.field.includes("properties") ||
                                    column.field.includes("composition") ||
                                    column.field.includes("requirements") ||
                                    column.field.includes("first_aid") ||
                                    column.field.includes("preserve")
                                  }
                                  rows={
                                    column.field.includes("address") ||
                                    column.field.includes("warning") ||
                                    column.field.includes("caution") ||
                                    column.field.includes("properties") ||
                                    column.field.includes("composition") ||
                                    column.field.includes("requirements") ||
                                    column.field.includes("first_aid") ||
                                    column.field.includes("preserve")
                                      ? 2
                                      : 1
                                  }
                                  onFocus={
                                    column.type === "number"
                                      ? (e) =>
                                          e.target.addEventListener(
                                            "wheel",
                                            function (e) {
                                              e.preventDefault();
                                            },
                                            { passive: false }
                                          )
                                      : undefined
                                  }
                                />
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

          {/* No Data Message - Show only when not adding and no data */}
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
  const [lots, setLots] = useState([]);
  const [chemicals, setChemicals] = useState([]);
  const [detailsInformation, setDetailsInformation] = useState([]);
  const [chemicalLotLocations, setChemicalLotLocations] = useState([]);
  const [movementTickets, setMovementTickets] = useState([]);
  const [requestTickets, setRequestTickets] = useState([]);
  const [movementDetails, setMovementDetails] = useState([]);
  const [requestDetails, setRequestDetails] = useState([]);
  const [leftoverTickets, setLeftoverTickets] = useState([]);
  const [leftoverDetails, setLeftoverDetails] = useState([]);
  const [chemicalDetailsInformation, setChemicalDetailsInformation] = useState(
    []
  );

  const navigationItems = [
    { label: "Tổng Quan", icon: <DashboardIcon />, key: "dashboard" },
    { label: "Phòng Ban", icon: <BusinessIcon />, key: "departments" },
    { label: "Kho Hàng", icon: <WarehouseIcon />, key: "warehouses" },
    { label: "Vị Trí", icon: <LocationIcon />, key: "locations" },
    { label: "Lô Hàng", icon: <InventoryIcon />, key: "lots" },
    { label: "Hóa Chất", icon: <ScienceIcon />, key: "chemicals" },
    { label: "Chi Tiết", icon: <InfoIcon />, key: "details" },
    {
      label: "Thông Tin Chi Tiết Hóa Chất",
      icon: <InfoIcon />,
      key: "chemical-details-info",
    },
    {
      label: "Vị Trí Hóa Chất",
      icon: <LocationIcon />,
      key: "chemical-locations",
    },
    { label: "Phiếu Vận Chuyển", icon: <MoveIcon />, key: "movements" },
    {
      label: "Chi Tiết Vận Chuyển",
      icon: <MoveIcon />,
      key: "movement-details",
    },
    { label: "Phiếu Đề Xuất", icon: <RequestIcon />, key: "requests" },
    {
      label: "Chi Tiết Đề Xuất",
      icon: <RequestIcon />,
      key: "request-details",
    },
    {
      label: "Phiếu Dư Thừa",
      icon: <InventoryIcon />,
      key: "leftover-tickets",
    },
    {
      label: "Chi Tiết Dư Thừa",
      icon: <InventoryIcon />,
      key: "leftover-details",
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
      field: "id_department",
      headerName: "Phòng Ban",
      width: 150,
      editable: true,
      type: "number",
      hidden: true, // Ẩn cột ID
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
      field: "id_warehouse",
      headerName: "Kho",
      width: 80,
      editable: true,
      type: "number",
      hidden: true, // Ẩn cột ID
    },
    { field: "name_warehouse", headerName: "Kho Trực Thuộc", width: 150 },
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

  const lotColumns = [
    { field: "name_lot", headerName: "Tên Lô", width: 200, editable: true },
    { field: "barcode_lot", headerName: "Mã Vạch", width: 150, editable: true },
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

  const detailsColumns = [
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
      headerName: "Nhà Cung Cấp",
      width: 150,
      editable: true,
    },
    {
      field: "manufacturer_address",
      headerName: "Địa Chỉ NCC",
      width: 150,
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

  const chemicalLocationColumns = [
    {
      field: "id_chemical",
      headerName: "Hóa Chất",
      width: 100,
      editable: true,
      type: "number",
      hidden: true, // Ẩn cột ID
    },
    { field: "name_chemical", headerName: "Hóa Chất", width: 150 },
    {
      field: "id_lot",
      headerName: "Lô",
      width: 80,
      editable: true,
      type: "number",
      hidden: true, // Ẩn cột ID
    },
    { field: "name_lot", headerName: "Lô", width: 120 },
    {
      field: "id_location",
      headerName: "Vị Trí",
      width: 90,
      editable: true,
      type: "number",
      hidden: true, // Ẩn cột ID
    },
    { field: "name_warehouse", headerName: "Kho", width: 120 },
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

  const movementColumns = [
    { field: "type", headerName: "Loại", width: 100, editable: true },
    { field: "status", headerName: "Trạng Thái", width: 120, editable: true },
    {
      field: "from_warehouse_id",
      headerName: "Từ Kho",
      width: 120,
      editable: true,
      type: "number",
      hidden: true,
    },
    { field: "from_warehouse_name", headerName: "Từ Kho", width: 120 },
    {
      field: "to_warehouse_id",
      headerName: "Đến Kho",
      width: 120,
      editable: true,
      type: "number",
      hidden: true,
    },
    { field: "to_warehouse_name", headerName: "Đến Kho", width: 120 },
    {
      field: "barcode_movement",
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

  const requestColumns = [
    {
      field: "id_fastwork",
      headerName: "ID Fastwork",
      width: 120,
      editable: true,
      type: "number",
    },
    {
      field: "request_date",
      headerName: "Ngày Đề Xuất",
      width: 120,
      editable: true,
      type: "date",
    },
    {
      field: "request_status",
      headerName: "Trạng Thái",
      width: 120,
      editable: true,
    },
    {
      field: "request_type",
      headerName: "Loại Đề Xuất",
      width: 120,
      editable: true,
    },
    {
      field: "request_notes",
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

  const movementDetailsColumns = [
    {
      field: "uuid_movement_ticket",
      headerName: "Phiếu Vận Chuyển",
      width: 200,
      editable: true,
      type: "select",
      options: "id_movement_ticket",
    },
    {
      field: "uuid_chemical_lot_location",
      headerName: "Vị Trí Hóa Chất",
      width: 200,
      editable: true,
      type: "select",
      options: "id_chemical_lot_location",
    },
    {
      field: "requested_quantity",
      headerName: "Số Lượng Yêu Cầu",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "actually_quantity",
      headerName: "Số Lượng Thực Tế",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "left_quantity",
      headerName: "Số Lượng Còn Lại",
      width: 150,
      type: "number",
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

  const requestDetailsColumns = [
    {
      field: "uuid_request_ticket",
      headerName: "Phiếu Đề Xuất",
      width: 200,
      editable: true,
      type: "select",
      options: "id_request_ticket",
    },
    {
      field: "uuid_chemical",
      headerName: "Hóa Chất",
      width: 200,
      editable: true,
      type: "select",
      options: "id_chemical",
    },
    {
      field: "requested_quantity",
      headerName: "Số Lượng Yêu Cầu",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "requested_weight",
      headerName: "Khối Lượng Yêu Cầu",
      width: 150,
      type: "number",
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

  const leftoverTicketColumns = [
    {
      field: "uuid_movement_ticket",
      headerName: "Phiếu Vận Chuyển",
      width: 200,
      editable: true,
      type: "select",
      options: "id_movement_ticket",
    },
    {
      field: "barcode_leftover",
      headerName: "Mã Vạch Dư Thừa",
      width: 150,
      editable: true,
    },
    {
      field: "status",
      headerName: "Trạng Thái",
      width: 150,
      editable: true,
      type: "select",
      options: ["pending", "in_progress", "completed", "cancelled"],
    },
    {
      field: "unprocessed_quantity",
      headerName: "Số Lượng Chưa Xử Lý",
      width: 180,
      type: "number",
      editable: true,
    },
    {
      field: "unprocessed_weight",
      headerName: "Khối Lượng Chưa Xử Lý",
      width: 180,
      type: "number",
      editable: true,
    },
    {
      field: "created_date",
      headerName: "Ngày Tạo Phiếu",
      width: 150,
      type: "date",
      editable: true,
      valueFormatter: (value) => formatDateForDisplay(value),
    },
    {
      field: "completed_date",
      headerName: "Ngày Hoàn Thành",
      width: 150,
      type: "date",
      editable: true,
      valueFormatter: (value) => formatDateForDisplay(value),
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

  const leftoverDetailsColumns = [
    {
      field: "uuid_leftover_ticket",
      headerName: "Phiếu Dư Thừa",
      width: 200,
      editable: true,
      type: "select",
      options: "id_leftover_ticket",
    },
    {
      field: "id_chemical_lot",
      headerName: "Lô Hóa Chất",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "leftover_quantity",
      headerName: "Số Lượng Dư Thừa",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "leftover_weight",
      headerName: "Khối Lượng Dư Thừa",
      width: 150,
      type: "number",
      editable: true,
    },
    {
      field: "reason_leftover",
      headerName: "Lý Do Dư Thừa",
      width: 200,
      editable: true,
    },
    {
      field: "actual_processed_quantity",
      headerName: "Số Lượng Đã Xử Lý",
      width: 180,
      type: "number",
      editable: true,
    },
    {
      field: "actual_processed_weight",
      headerName: "Khối Lượng Đã Xử Lý",
      width: 180,
      type: "number",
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

  const chemicalDetailsInformationColumns = [
    {
      field: "uuid_chemical",
      headerName: "Hóa Chất",
      width: 200,
      editable: true,
      type: "select",
      options: "id_chemical",
    },
    {
      field: "uuid_details_information",
      headerName: "Thông Tin Chi Tiết",
      width: 200,
      editable: true,
      type: "select",
      options: "id_details_information",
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
      setter(response.data);
    } catch (err) {
      console.error(`Error loading data:`, err);
      setError(errorMessage);
    }
  };

  // Load data functions
  const loadDepartments = () =>
    loadData(
      api.getDepartments,
      setDepartments,
      "Không thể tải dữ liệu phòng ban"
    );
  const loadWarehouses = () =>
    loadData(api.getWarehouses, setWarehouses, "Không thể tải dữ liệu kho");
  const loadLocations = () =>
    loadData(api.getLocations, setLocations, "Không thể tải dữ liệu vị trí");
  const loadLots = () =>
    loadData(api.getLots, setLots, "Không thể tải dữ liệu lô hàng");
  const loadChemicals = () =>
    loadData(api.getChemicals, setChemicals, "Không thể tải dữ liệu hóa chất");
  const loadDetailsInformation = () =>
    loadData(
      api.getDetailsInformation,
      setDetailsInformation,
      "Không thể tải thông tin chi tiết"
    );
  const loadChemicalLotLocations = () =>
    loadData(
      api.getChemicalLotLocations,
      setChemicalLotLocations,
      "Không thể tải dữ liệu vị trí hóa chất"
    );
  const loadMovementTickets = () =>
    loadData(
      api.getMovementTickets,
      setMovementTickets,
      "Không thể tải phiếu vận chuyển"
    );
  const loadRequestTickets = () =>
    loadData(
      api.getRequestTickets,
      setRequestTickets,
      "Không thể tải phiếu đề xuất"
    );
  const loadMovementDetails = () =>
    loadData(
      api.getMovementDetails,
      setMovementDetails,
      "Không thể tải dữ liệu chi tiết vận chuyển"
    );
  const loadRequestDetails = () =>
    loadData(
      api.getRequestDetails,
      setRequestDetails,
      "Không thể tải dữ liệu chi tiết đề xuất"
    );
  const loadLeftoverTickets = () =>
    loadData(
      api.getLeftoverTickets,
      setLeftoverTickets,
      "Không thể tải dữ liệu phiếu dư thừa"
    );
  const loadLeftoverDetails = () =>
    loadData(
      api.getLeftoverDetails,
      setLeftoverDetails,
      "Không thể tải dữ liệu chi tiết dư thừa"
    );
  const loadChemicalDetailsInformation = () =>
    loadData(
      api.getChemicalDetailsInformation,
      setChemicalDetailsInformation,
      "Không thể tải dữ liệu thông tin chi tiết hóa chất"
    );

  // Load data on component mount and tab change
  useEffect(() => {
    const loadTabData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Always load departments, warehouses, locations, lots, chemicals for dropdowns
        await Promise.all([
          loadDepartments(),
          loadWarehouses(),
          loadLocations(),
          loadLots(),
          loadChemicals(),
        ]);

        // Load specific tab data
        const dataLoaders = {
          6: loadDetailsInformation,
          7: loadChemicalLotLocations,
          8: loadMovementTickets,
          9: loadRequestTickets,
          10: loadMovementDetails,
          11: loadRequestDetails,
          12: loadLeftoverTickets,
          13: loadLeftoverDetails,
          14: loadChemicalDetailsInformation,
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
  }, [currentTab]);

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
      },
      {
        title: "Kho Hàng",
        value: warehouses.length,
        color: "#f093fb",
        icon: <WarehouseIcon />,
      },
      {
        title: "Hóa Chất",
        value: chemicals.length,
        color: "#4facfe",
        icon: <ScienceIcon />,
      },
      {
        title: "Vị Trí",
        value: chemicalLotLocations.length,
        color: "#fa709a",
        icon: <LocationIcon />,
      },
    ];

    return (
      <Box sx={{ height: "100%", overflow: "auto", p: 2 }}>
        <Typography
          variant="h4"
          gutterBottom
          fontWeight="bold"
          color="primary.main"
        >
          🏭 Hệ Thống Quản Lý Kho Hóa Chất
        </Typography>

        <Grid container spacing={3} sx={{ mb: 4 }}>
          {statsData.map((item, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <Card
                sx={{
                  background: `linear-gradient(135deg, ${item.color} 0%, ${item.color}aa 100%)`,
                  color: "white",
                  height: 120,
                }}
              >
                <CardContent>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    {item.icon}
                    <Typography variant="h6" fontWeight="bold" sx={{ ml: 1 }}>
                      {item.title}
                    </Typography>
                  </Box>
                  <Typography variant="h3" fontWeight="bold">
                    {item.value}
                  </Typography>
                  <Chip
                    label="Hoạt động"
                    size="small"
                    sx={{
                      backgroundColor: "rgba(255,255,255,0.2)",
                      color: "white",
                      mt: 1,
                    }}
                  />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper
          sx={{
            p: 3,
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
          }}
        >
          <Typography variant="h5" gutterBottom fontWeight="bold">
            📊 Thống Kê Nhanh
          </Typography>
          <Typography variant="body1">
            Hệ thống đang quản lý{" "}
            <strong>{departments.length} phòng ban</strong>,{" "}
            <strong>{warehouses.length} kho hàng</strong>, và{" "}
            <strong>{chemicals.length} loại hóa chất</strong> khác nhau. Tổng
            cộng có{" "}
            <strong>{chemicalLotLocations.length} vị trí lưu trữ</strong> đang
            được sử dụng.
          </Typography>
        </Paper>
      </Box>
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
        data: lots,
        columns: lotColumns,
        idField: "uuid_lot",
        updateApi: api.updateLot,
        createApi: api.createLot,
        deleteApi: api.deleteLot,
        reloadFn: loadLots,
        title: "Danh sách lô hàng",
      },
      5: {
        data: chemicals,
        columns: chemicalColumns,
        idField: "uuid_chemical",
        updateApi: api.updateChemical,
        createApi: api.createChemical,
        deleteApi: api.deleteChemical,
        reloadFn: loadChemicals,
        title: "Danh sách hóa chất",
      },
      6: {
        data: detailsInformation,
        columns: detailsColumns,
        idField: "uuid_details_information",
        updateApi: api.updateDetailsInformation,
        createApi: api.createDetailsInformation,
        deleteApi: api.deleteDetailsInformation,
        reloadFn: loadDetailsInformation,
        title: "Thông tin chi tiết hóa chất",
      },
      7: {
        data: chemicalLotLocations,
        columns: chemicalLocationColumns,
        idField: "uuid_chemical_lot_location",
        updateApi: api.updateChemicalLotLocation,
        createApi: api.createChemicalLotLocation,
        deleteApi: api.deleteChemicalLotLocation,
        reloadFn: loadChemicalLotLocations,
        title: "Vị trí hóa chất trong kho",
      },
      8: {
        data: movementTickets,
        columns: movementColumns,
        idField: "uuid_movement_ticket",
        updateApi: api.updateMovementTicket,
        createApi: api.createMovementTicket,
        deleteApi: api.deleteMovementTicket,
        reloadFn: loadMovementTickets,
        title: "Phiếu vận chuyển",
      },
      9: {
        data: requestTickets,
        columns: requestColumns,
        idField: "uuid_request_ticket",
        updateApi: api.updateRequestTicket,
        createApi: api.createRequestTicket,
        deleteApi: api.deleteRequestTicket,
        reloadFn: loadRequestTickets,
        title: "Phiếu đề xuất mua hàng",
      },
      10: {
        data: movementDetails,
        columns: movementDetailsColumns,
        idField: "uuid_movement_details",
        updateApi: api.updateMovementDetail,
        createApi: api.createMovementDetail,
        deleteApi: api.deleteMovementDetail,
        reloadFn: loadMovementDetails,
        title: "Chi tiết phiếu vận chuyển",
      },
      11: {
        data: requestDetails,
        columns: requestDetailsColumns,
        idField: "uuid_request_details",
        updateApi: api.updateRequestDetail,
        createApi: api.createRequestDetail,
        deleteApi: api.deleteRequestDetail,
        reloadFn: loadRequestDetails,
        title: "Chi tiết phiếu đề xuất",
      },
      12: {
        data: leftoverTickets,
        columns: leftoverTicketColumns,
        idField: "uuid_leftover_ticket",
        updateApi: api.updateLeftoverTicket,
        createApi: api.createLeftoverTicket,
        deleteApi: api.deleteLeftoverTicket,
        reloadFn: loadLeftoverTickets,
        title: "Phiếu xử lý dư thừa",
      },
      13: {
        data: leftoverDetails,
        columns: leftoverDetailsColumns,
        idField: "uuid_leftover_details",
        updateApi: api.updateLeftoverDetail,
        createApi: api.createLeftoverDetail,
        deleteApi: api.deleteLeftoverDetail,
        reloadFn: loadLeftoverDetails,
        title: "Chi tiết xử lý dư thừa",
      },
      14: {
        data: chemicalDetailsInformation,
        columns: chemicalDetailsInformationColumns,
        idField: "id_chemical", // Special case: composite key
        updateApi: null, // No update for many-to-many relationship
        createApi: api.createChemicalDetailsInformation,
        deleteApi: (data) =>
          api.deleteChemicalDetailsInformation(
            data.id_chemical,
            data.id_details_information
          ),
        reloadFn: loadChemicalDetailsInformation,
        title: "Liên kết thông tin chi tiết hóa chất",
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
        minHeight: "calc(100vh - 80px)", // Trừ đi chiều cao của NavigationBar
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
          zIndex: 1200, // Thấp hơn NavigationBar (1300)
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            background: "linear-gradient(180deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            borderRight: "none",
            marginTop: isMobile ? 0 : "80px", // Để chỗ cho NavigationBar trên desktop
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
        {/* Mobile Header - Chỉ hiển thị button để mở drawer */}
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
                        lots,
                        chemicals,
                        detailsInformation,
                        chemicalLotLocations,
                        movementTickets,
                        requestTickets,
                        movementDetails,
                        requestDetails,
                        leftoverTickets,
                        leftoverDetails,
                        chemicalDetailsInformation,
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
