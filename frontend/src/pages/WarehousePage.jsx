// frontend/src/pages/WarehousePage.jsx

import React, { useState, useEffect, useCallback } from "react";
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Chip,
  Stack,
  Avatar,
  IconButton,
  Divider,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  Tooltip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Autocomplete,
  Snackbar,
} from "@mui/material";
import {
  Warehouse as WarehouseIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocationOn as LocationIcon,
  Inventory as InventoryIcon,
  CheckCircle as CheckCircleIcon,
  Science as ScienceIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Close as CloseIcon,
  ImportExport as ImportExportIcon,
  QrCode as QrCodeIcon,
} from "@mui/icons-material";
import { api } from "../api/api";
import QRCode from "qrcode";

const generateRandomBarcode = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length: 16 }, () =>
    chars.charAt(Math.floor(Math.random() * chars.length))
  ).join("");
};

const generateQRCode = async (text) => {
  try {
    const qrDataURL = await QRCode.toDataURL(text);
    return qrDataURL;
  } catch (error) {
    console.error("Error generating QR code:", error);
    return null;
  }
};

const WarehousePage = () => {
  // MARK: State Management
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("all");
  const [warehouses, setWarehouses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [chemicals, setChemicals] = useState([]);
  const [chemicalLocations, setChemicalLocations] = useState([]);
  const [eximTickets, setEximTickets] = useState([]);
  const [eximDetails, setEximDetails] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState("");
  const [formData, setFormData] = useState({});
  const [chemicalItems, setChemicalItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [qrCodeData, setQrCodeData] = useState(null);

  // MARK: Data Loading Functions
  const loadData = useCallback(async (apiMethod, setter, errorMessage) => {
    try {
      const response = await apiMethod();
      setter(response.data || []);
    } catch (err) {
      console.error(`Error loading data:`, err);
      setSnackbar({ open: true, message: errorMessage, severity: "error" });
    }
  }, []);

  // MARK: Individual Data Loading Functions
  const loadWarehouses = useCallback(
    () =>
      loadData(api.getWarehouses, setWarehouses, "Không thể tải dữ liệu kho"),
    [loadData]
  );
  const loadDepartments = useCallback(
    () =>
      loadData(
        api.getDepartments,
        setDepartments,
        "Không thể tải dữ liệu phòng ban"
      ),
    [loadData]
  );
  const loadLocations = useCallback(
    () =>
      loadData(api.getLocations, setLocations, "Không thể tải dữ liệu vị trí"),
    [loadData]
  );
  const loadChemicals = useCallback(
    () =>
      loadData(
        api.getChemicals,
        setChemicals,
        "Không thể tải dữ liệu hóa chất"
      ),
    [loadData]
  );
  const loadChemicalLocations = useCallback(
    () =>
      loadData(
        api.getChemicalLocations,
        setChemicalLocations,
        "Không thể tải dữ liệu vị trí hóa chất"
      ),
    [loadData]
  );
  const loadEximTickets = useCallback(
    () =>
      loadData(
        api.getEximTickets,
        setEximTickets,
        "Không thể tải phiếu xuất nhập"
      ),
    [loadData]
  );
  const loadEximDetails = useCallback(
    () =>
      loadData(
        api.getEximDetails,
        setEximDetails,
        "Không thể tải chi tiết phiếu xuất nhập"
      ),
    [loadData]
  );

  // MARK: Initial Data Loading Effect
  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          loadWarehouses(),
          loadDepartments(),
          loadLocations(),
          loadChemicals(),
          loadChemicalLocations(),
          loadEximTickets(),
          loadEximDetails(),
        ]);
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadAllData();
  }, [
    loadWarehouses,
    loadDepartments,
    loadLocations,
    loadChemicals,
    loadChemicalLocations,
    loadEximTickets,
    loadEximDetails,
  ]);

  // MARK: QR Code Generation Effect
  useEffect(() => {
    if (
      formData.barcode_exim &&
      (dialogType === "import_ticket" || dialogType === "export_ticket")
    ) {
      generateQRCode(formData.barcode_exim).then((qrData) => {
        setQrCodeData(qrData);
      });
    } else if (formData.barcode_chemical && dialogType === "chemical") {
      generateQRCode(formData.barcode_chemical).then((qrData) => {
        setQrCodeData(qrData);
      });
    }
  }, [formData.barcode_exim, formData.barcode_chemical, dialogType]);

  // MARK: Dialog Management Functions
  const handleOpenDialog = (type) => {
    setDialogType(type);
    if (type === "import_ticket") {
      setFormData({
        type: "import",
        status: "pending",
        barcode_exim: generateRandomBarcode(),
      });
      setChemicalItems([]);
    } else if (type === "export_ticket") {
      setFormData({
        type: "export",
        status: "pending",
        barcode_exim: generateRandomBarcode(),
      });
      setChemicalItems([]);
    } else if (type === "chemical") {
      setFormData({
        barcode_chemical: generateRandomBarcode(),
      });
      setChemicalItems([]);
    } else {
      setFormData({});
      setChemicalItems([]);
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setDialogType("");
    setFormData({});
    setChemicalItems([]);
    setQrCodeData(null);
  };

  // MARK: Form Handling Functions
  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Generate QR code when barcode changes
    if (field === "barcode_exim" && value) {
      generateQRCode(value).then((qrData) => {
        setQrCodeData(qrData);
      });
    } else if (field === "barcode_chemical" && value) {
      generateQRCode(value).then((qrData) => {
        setQrCodeData(qrData);
      });
    }
  };

  // MARK: Chemical Items Management Functions
  const addChemicalItem = () => {
    setChemicalItems((prev) => [
      ...prev,
      {
        uuid_chemical: "",
        requested_quantity: "",
        actually_quantity: "",
        left_quantity: "",
      },
    ]);
  };

  const removeChemicalItem = (index) => {
    setChemicalItems((prev) => prev.filter((_, i) => i !== index));
  };

  const updateChemicalItem = (index, field, value) => {
    setChemicalItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  // MARK: Form Submission Handler
  const handleSubmit = async () => {
    try {
      setLoading(true);

      switch (dialogType) {
        case "warehouse":
          await api.createWarehouse({
            uuid_department: formData.uuid_department,
            name_warehouse: formData.name_warehouse,
          });
          await loadWarehouses();
          break;

        case "location":
          await api.createLocation({
            uuid_warehouse: formData.uuid_warehouse,
            barcode_location:
              formData.barcode_location || generateRandomBarcode(),
            shelf: formData.shelf,
            tier: formData.tier,
            divider: formData.divider,
          });
          await loadLocations();
          break;

        case "chemical":
          await api.createChemical({
            name_chemical: formData.name_chemical,
            barcode_chemical:
              formData.barcode_chemical || generateRandomBarcode(),
            hazard_warning: formData.hazard_warning,
            caution: formData.caution,
            properties: formData.properties,
            composition: formData.composition,
            protective_requirements: formData.protective_requirements,
            precaution_first_aid: formData.precaution_first_aid,
            preserve: formData.preserve,
            manufacturer_name: formData.manufacturer_name,
            manufacturer_address: formData.manufacturer_address,
            manufacturer_phone: formData.manufacturer_phone,
            made_in: formData.made_in,
          });
          await loadChemicals();
          break;

        case "chemical_location":
          await api.createChemicalLocation({
            uuid_location: formData.uuid_location,
            uuid_exim_details: formData.uuid_exim_details,
            quantity_chemical: formData.quantity_chemical,
            weight_chemical: formData.weight_chemical,
            unit: formData.unit || "kg",
            production_date: formData.production_date,
            expiration_date: formData.expiration_date,
          });
          await loadChemicalLocations();
          break;

        case "import_ticket": {
          const importTicketResponse = await api.createEximTicket({
            from_warehouse_uuid: "",
            to_warehouse_uuid: formData.to_warehouse_uuid,
            type: "import",
            status: formData.status || "pending",
            barcode_exim: formData.barcode_exim || generateRandomBarcode(),
            exported_by: "",
            imported_by: formData.imported_by,
            export_date: "",
            import_date: formData.import_date,
            note: formData.note || "",
          });

          // Tạo chi tiết phiếu cho từng hóa chất
          for (const item of chemicalItems) {
            if (item.uuid_chemical && item.requested_quantity) {
              await api.createEximDetail({
                uuid_exim_ticket: importTicketResponse.data.uuid_exim_ticket,
                uuid_chemical: item.uuid_chemical,
                requested_quantity: item.requested_quantity,
                actually_quantity:
                  item.actually_quantity || item.requested_quantity,
                left_quantity: item.left_quantity || item.requested_quantity,
              });
            }
          }
          await loadEximTickets();
          await loadEximDetails();
          break;
        }

        case "export_ticket": {
          const exportTicketResponse = await api.createEximTicket({
            from_warehouse_uuid: formData.from_warehouse_uuid,
            to_warehouse_uuid: "",
            type: "export",
            status: formData.status || "pending",
            barcode_exim: formData.barcode_exim || generateRandomBarcode(),
            exported_by: formData.exported_by,
            imported_by: "",
            export_date: formData.export_date,
            import_date: "",
            note: formData.note || "",
          });

          // Tạo chi tiết phiếu cho từng hóa chất
          for (const item of chemicalItems) {
            if (item.uuid_chemical && item.requested_quantity) {
              await api.createEximDetail({
                uuid_exim_ticket: exportTicketResponse.data.uuid_exim_ticket,
                uuid_chemical: item.uuid_chemical,
                requested_quantity: item.requested_quantity,
                actually_quantity:
                  item.actually_quantity || item.requested_quantity,
                left_quantity: item.left_quantity || item.requested_quantity,
              });
            }
          }
          await loadEximTickets();
          await loadEximDetails();
          break;
        }
      }

      setSnackbar({
        open: true,
        message: "Thêm dữ liệu thành công!",
        severity: "success",
      });
      handleCloseDialog();
    } catch (error) {
      console.error("Error creating data:", error);
      setSnackbar({
        open: true,
        message: "Có lỗi xảy ra khi thêm dữ liệu!",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  // MARK: Data Processing Functions
  const filteredWarehouses = warehouses.filter((warehouse) => {
    const matchesSearch =
      warehouse.name_warehouse
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      warehouse.name_department
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesDepartment =
      filterDepartment === "all" ||
      warehouse.uuid_department === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  // MARK: Statistics Data
  const stats = [
    {
      label: "Tổng kho",
      value: warehouses.length,
      icon: <WarehouseIcon />,
      color: "#667eea",
    },
    {
      label: "Tổng vị trí",
      value: locations.length,
      icon: <LocationIcon />,
      color: "#10B981",
    },
    {
      label: "Tổng hóa chất",
      value: chemicals.length,
      icon: <ScienceIcon />,
      color: "#3B82F6",
    },
    {
      label: "Phiếu xuất nhập",
      value: eximTickets.length,
      icon: <ImportExportIcon />,
      color: "#8B5CF6",
    },
  ];

  // MARK: Dialog Content Renderer
  const renderDialogContent = () => {
    switch (dialogType) {
      case "warehouse":
        return (
          <Stack spacing={3}>
            <Autocomplete
              fullWidth
              options={departments}
              getOptionLabel={(option) => option.name_department}
              value={
                departments.find(
                  (d) => d.uuid_department === formData.uuid_department
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange(
                  "uuid_department",
                  newValue?.uuid_department || ""
                )
              }
              renderInput={(params) => (
                <TextField {...params} label="Phòng ban" required />
              )}
            />
            <TextField
              label="Tên kho"
              value={formData.name_warehouse || ""}
              onChange={(e) =>
                handleFormChange("name_warehouse", e.target.value)
              }
              required
              fullWidth
            />
          </Stack>
        );

      // MARK: Location Form
      case "location":
        return (
          <Stack spacing={3}>
            <Autocomplete
              fullWidth
              options={warehouses}
              getOptionLabel={(option) => option.name_warehouse}
              value={
                warehouses.find(
                  (w) => w.uuid_warehouse === formData.uuid_warehouse
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange(
                  "uuid_warehouse",
                  newValue?.uuid_warehouse || ""
                )
              }
              renderInput={(params) => (
                <TextField {...params} label="Kho" required />
              )}
            />
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label="Mã vạch"
                value={formData.barcode_location || ""}
                onChange={(e) =>
                  handleFormChange("barcode_location", e.target.value)
                }
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={() =>
                  handleFormChange("barcode_location", generateRandomBarcode())
                }
                sx={{ minWidth: "auto", px: 2 }}
              >
                🔃
              </Button>
            </Box>
            <TextField
              label="Kệ"
              value={formData.shelf || ""}
              onChange={(e) => handleFormChange("shelf", e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Tầng"
              value={formData.tier || ""}
              onChange={(e) => handleFormChange("tier", e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Ngăn"
              value={formData.divider || ""}
              onChange={(e) => handleFormChange("divider", e.target.value)}
              required
              fullWidth
            />
          </Stack>
        );

      // MARK: Chemical Form
      case "chemical":
        return (
          <Stack spacing={3}>
            <TextField
              label="Tên hóa chất"
              value={formData.name_chemical || ""}
              onChange={(e) =>
                handleFormChange("name_chemical", e.target.value)
              }
              required
              fullWidth
            />
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label="Mã vạch hóa chất"
                value={formData.barcode_chemical || ""}
                onChange={(e) =>
                  handleFormChange("barcode_chemical", e.target.value)
                }
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={() =>
                  handleFormChange("barcode_chemical", generateRandomBarcode())
                }
                sx={{ minWidth: "auto", px: 2 }}
              >
                🔃
              </Button>
            </Box>

            {/* QR Code Display for Chemical */}
            {qrCodeData && dialogType === "chemical" && (
              <Box
                sx={{
                  textAlign: "center",
                  p: 2,
                  border: "1px solid #ddd",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Mã QR cho hóa chất
                </Typography>
                <img
                  src={qrCodeData}
                  alt="QR Code"
                  style={{ maxWidth: "200px", height: "auto" }}
                />
              </Box>
            )}
            <TextField
              label="Cảnh báo nguy hại"
              value={formData.hazard_warning || ""}
              onChange={(e) =>
                handleFormChange("hazard_warning", e.target.value)
              }
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Chú ý / Mối nguy"
              value={formData.caution || ""}
              onChange={(e) => handleFormChange("caution", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Tính chất"
              value={formData.properties || ""}
              onChange={(e) => handleFormChange("properties", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Thành phần"
              value={formData.composition || ""}
              onChange={(e) => handleFormChange("composition", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Yêu cầu bảo hộ"
              value={formData.protective_requirements || ""}
              onChange={(e) =>
                handleFormChange("protective_requirements", e.target.value)
              }
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Phòng ngừa và sơ cấp cứu"
              value={formData.precaution_first_aid || ""}
              onChange={(e) =>
                handleFormChange("precaution_first_aid", e.target.value)
              }
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Bảo quản"
              value={formData.preserve || ""}
              onChange={(e) => handleFormChange("preserve", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />
            <TextField
              label="Tên nhà cung cấp"
              value={formData.manufacturer_name || ""}
              onChange={(e) =>
                handleFormChange("manufacturer_name", e.target.value)
              }
              fullWidth
            />
            <TextField
              label="Địa chỉ nhà cung cấp"
              value={formData.manufacturer_address || ""}
              onChange={(e) =>
                handleFormChange("manufacturer_address", e.target.value)
              }
              fullWidth
            />
            <TextField
              label="Số điện thoại nhà cung cấp"
              value={formData.manufacturer_phone || ""}
              onChange={(e) =>
                handleFormChange("manufacturer_phone", e.target.value)
              }
              fullWidth
            />
            <TextField
              label="Sản xuất tại"
              value={formData.made_in || ""}
              onChange={(e) => handleFormChange("made_in", e.target.value)}
              fullWidth
            />
          </Stack>
        );

      // MARK: Chemical Location Form
      case "chemical_location":
        return (
          <Stack spacing={3}>
            <Autocomplete
              fullWidth
              options={locations}
              getOptionLabel={(option) =>
                `${option.name_warehouse} - Kệ ${option.shelf} - Tầng ${option.tier} - Ngăn ${option.divider}`
              }
              value={
                locations.find(
                  (l) => l.uuid_location === formData.uuid_location
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange("uuid_location", newValue?.uuid_location || "")
              }
              renderInput={(params) => (
                <TextField {...params} label="Vị trí" required />
              )}
            />
            <Autocomplete
              fullWidth
              options={eximDetails}
              getOptionLabel={(option) =>
                `${option.name_chemical} - ${option.barcode_exim}`
              }
              value={
                eximDetails.find(
                  (ed) => ed.uuid_exim_details === formData.uuid_exim_details
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange(
                  "uuid_exim_details",
                  newValue?.uuid_exim_details || ""
                )
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Chi tiết phiếu xuất nhập"
                  required
                />
              )}
            />
            <TextField
              label="Số lượng"
              value={formData.quantity_chemical || ""}
              onChange={(e) =>
                handleFormChange("quantity_chemical", e.target.value)
              }
              type="number"
              fullWidth
            />
            <TextField
              label="Khối lượng"
              value={formData.weight_chemical || ""}
              onChange={(e) =>
                handleFormChange("weight_chemical", e.target.value)
              }
              type="number"
              fullWidth
            />
            <TextField
              label="Đơn vị"
              value={formData.unit || "kg"}
              onChange={(e) => handleFormChange("unit", e.target.value)}
              fullWidth
            />
            <TextField
              label="Ngày sản xuất"
              value={formData.production_date || ""}
              onChange={(e) =>
                handleFormChange("production_date", e.target.value)
              }
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Ngày hết hạn"
              value={formData.expiration_date || ""}
              onChange={(e) =>
                handleFormChange("expiration_date", e.target.value)
              }
              type="date"
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        );

      // MARK: Import Ticket Form
      case "import_ticket":
        return (
          <Stack spacing={3}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label="Mã vạch phiếu"
                value={formData.barcode_exim || ""}
                onChange={(e) =>
                  handleFormChange("barcode_exim", e.target.value)
                }
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={() =>
                  handleFormChange("barcode_exim", generateRandomBarcode())
                }
                sx={{ minWidth: "auto", px: 2 }}
              >
                🔃
              </Button>
            </Box>

            {/* QR Code Display */}
            {qrCodeData && (
              <Box
                sx={{
                  textAlign: "center",
                  p: 2,
                  border: "1px solid #ddd",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Mã QR cho phiếu nhập
                </Typography>
                <img
                  src={qrCodeData}
                  alt="QR Code"
                  style={{ maxWidth: "200px", height: "auto" }}
                />
                {/* <Button
                  variant="outlined"
                  startIcon={<QrCodeIcon />}
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = qrCodeData;
                    link.download = `qr_import_${
                      formData.barcode_exim || "ticket"
                    }.png`;
                    link.click();
                  }}
                  sx={{ mt: 1 }}
                >
                  Tải xuống QR
                </Button> */}
              </Box>
            )}

            <Autocomplete
              fullWidth
              options={warehouses}
              getOptionLabel={(option) => option.name_warehouse}
              value={
                warehouses.find(
                  (w) => w.uuid_warehouse === formData.to_warehouse_uuid
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange(
                  "to_warehouse_uuid",
                  newValue?.uuid_warehouse || ""
                )
              }
              renderInput={(params) => (
                <TextField {...params} label="Kho nhập" required />
              )}
            />

            <FormControl fullWidth>
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={formData.status || "pending"}
                onChange={(e) => handleFormChange("status", e.target.value)}
                label="Trạng thái"
              >
                <MenuItem value="pending">Chờ xử lý</MenuItem>
                <MenuItem value="in_transit">Đang vận chuyển</MenuItem>
                <MenuItem value="completed">Hoàn thành</MenuItem>
                <MenuItem value="cancelled">Đã hủy</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Người nhập"
              value={formData.imported_by || ""}
              onChange={(e) => handleFormChange("imported_by", e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Ngày nhập"
              type="date"
              value={formData.import_date || ""}
              onChange={(e) => handleFormChange("import_date", e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />

            <TextField
              label="Ghi chú"
              value={formData.note || ""}
              onChange={(e) => handleFormChange("note", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />

            {/* Chemical Items Section */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                Danh sách hóa chất
              </Typography>

              {chemicalItems.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    border: "1px solid #ddd",
                    borderRadius: 2,
                    mb: 2,
                    background: "#f9f9f9",
                  }}
                >
                  <Stack spacing={2}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight="bold">
                        Hóa chất #{index + 1}
                      </Typography>
                      <IconButton
                        onClick={() => removeChemicalItem(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>

                    <Autocomplete
                      fullWidth
                      options={chemicals}
                      getOptionLabel={(option) =>
                        `${option.name_chemical} (${option.barcode_chemical})`
                      }
                      value={
                        chemicals.find(
                          (c) => c.uuid_chemical === item.uuid_chemical
                        ) || null
                      }
                      onChange={(event, newValue) =>
                        updateChemicalItem(
                          index,
                          "uuid_chemical",
                          newValue?.uuid_chemical || ""
                        )
                      }
                      renderInput={(params) => (
                        <TextField {...params} label="Chọn hóa chất" required />
                      )}
                    />

                    <Grid container spacing={2}>
                      <Grid size={6}>
                        <TextField
                          label="Số lượng yêu cầu"
                          value={item.requested_quantity || ""}
                          onChange={(e) =>
                            updateChemicalItem(
                              index,
                              "requested_quantity",
                              e.target.value
                            )
                          }
                          type="number"
                          fullWidth
                          required
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          label="Số lượng thực tế"
                          value={item.actually_quantity || ""}
                          onChange={(e) =>
                            updateChemicalItem(
                              index,
                              "actually_quantity",
                              e.target.value
                            )
                          }
                          type="number"
                          fullWidth
                        />
                      </Grid>
                    </Grid>

                    <TextField
                      label="Số lượng còn lại"
                      value={item.left_quantity || ""}
                      onChange={(e) =>
                        updateChemicalItem(
                          index,
                          "left_quantity",
                          e.target.value
                        )
                      }
                      type="number"
                      fullWidth
                    />
                  </Stack>
                </Box>
              ))}

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addChemicalItem}
                fullWidth
                sx={{ mt: 2 }}
              >
                Thêm hóa chất
              </Button>
            </Box>
          </Stack>
        );

      // MARK: Export Ticket Form
      case "export_ticket":
        return (
          <Stack spacing={3}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <TextField
                label="Mã vạch phiếu"
                value={formData.barcode_exim || ""}
                onChange={(e) =>
                  handleFormChange("barcode_exim", e.target.value)
                }
                fullWidth
              />
              <Button
                variant="outlined"
                onClick={() =>
                  handleFormChange("barcode_exim", generateRandomBarcode())
                }
                sx={{ minWidth: "auto", px: 2 }}
              >
                🔃
              </Button>
            </Box>

            {/* QR Code Display */}
            {qrCodeData && (
              <Box
                sx={{
                  textAlign: "center",
                  p: 2,
                  border: "1px solid #ddd",
                  borderRadius: 2,
                }}
              >
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Mã QR cho phiếu xuất
                </Typography>
                <img
                  src={qrCodeData}
                  alt="QR Code"
                  style={{ maxWidth: "200px", height: "auto" }}
                />
                {/* <Button
                  variant="outlined"
                  startIcon={<QrCodeIcon />}
                  onClick={() => {
                    const link = document.createElement("a");
                    link.href = qrCodeData;
                    link.download = `qr_export_${
                      formData.barcode_exim || "ticket"
                    }.png`;
                    link.click();
                  }}
                  sx={{ mt: 1 }}
                >
                  Tải xuống QR
                </Button> */}
              </Box>
            )}

            <Autocomplete
              fullWidth
              options={warehouses}
              getOptionLabel={(option) => option.name_warehouse}
              value={
                warehouses.find(
                  (w) => w.uuid_warehouse === formData.from_warehouse_uuid
                ) || null
              }
              onChange={(event, newValue) =>
                handleFormChange(
                  "from_warehouse_uuid",
                  newValue?.uuid_warehouse || ""
                )
              }
              renderInput={(params) => (
                <TextField {...params} label="Kho xuất" required />
              )}
            />

            <FormControl fullWidth>
              <InputLabel>Trạng thái</InputLabel>
              <Select
                value={formData.status || "pending"}
                onChange={(e) => handleFormChange("status", e.target.value)}
                label="Trạng thái"
              >
                <MenuItem value="pending">Chờ xử lý</MenuItem>
                <MenuItem value="in_transit">Đang vận chuyển</MenuItem>
                <MenuItem value="completed">Hoàn thành</MenuItem>
                <MenuItem value="cancelled">Đã hủy</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Người xuất"
              value={formData.exported_by || ""}
              onChange={(e) => handleFormChange("exported_by", e.target.value)}
              fullWidth
              required
            />

            <TextField
              label="Ngày xuất"
              type="date"
              value={formData.export_date || ""}
              onChange={(e) => handleFormChange("export_date", e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
              required
            />

            <TextField
              label="Ghi chú"
              value={formData.note || ""}
              onChange={(e) => handleFormChange("note", e.target.value)}
              fullWidth
              multiline
              rows={2}
            />

            {/* Chemical Items Section */}
            <Box sx={{ mt: 3 }}>
              <Typography variant="h6" gutterBottom>
                Danh sách hóa chất
              </Typography>

              {chemicalItems.map((item, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 2,
                    border: "1px solid #ddd",
                    borderRadius: 2,
                    mb: 2,
                    background: "#f9f9f9",
                  }}
                >
                  <Stack spacing={2}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="subtitle1" fontWeight="bold">
                        Hóa chất #{index + 1}
                      </Typography>
                      <IconButton
                        onClick={() => removeChemicalItem(index)}
                        color="error"
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>

                    <Autocomplete
                      fullWidth
                      options={chemicals}
                      getOptionLabel={(option) =>
                        `${option.name_chemical} (${option.barcode_chemical})`
                      }
                      value={
                        chemicals.find(
                          (c) => c.uuid_chemical === item.uuid_chemical
                        ) || null
                      }
                      onChange={(event, newValue) =>
                        updateChemicalItem(
                          index,
                          "uuid_chemical",
                          newValue?.uuid_chemical || ""
                        )
                      }
                      renderInput={(params) => (
                        <TextField {...params} label="Chọn hóa chất" required />
                      )}
                    />

                    <Grid container spacing={2}>
                      <Grid size={6}>
                        <TextField
                          label="Số lượng yêu cầu"
                          value={item.requested_quantity || ""}
                          onChange={(e) =>
                            updateChemicalItem(
                              index,
                              "requested_quantity",
                              e.target.value
                            )
                          }
                          type="number"
                          fullWidth
                          required
                        />
                      </Grid>
                      <Grid size={6}>
                        <TextField
                          label="Số lượng thực tế"
                          value={item.actually_quantity || ""}
                          onChange={(e) =>
                            updateChemicalItem(
                              index,
                              "actually_quantity",
                              e.target.value
                            )
                          }
                          type="number"
                          fullWidth
                        />
                      </Grid>
                    </Grid>

                    <TextField
                      label="Số lượng còn lại"
                      value={item.left_quantity || ""}
                      onChange={(e) =>
                        updateChemicalItem(
                          index,
                          "left_quantity",
                          e.target.value
                        )
                      }
                      type="number"
                      fullWidth
                    />
                  </Stack>
                </Box>
              ))}

              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={addChemicalItem}
                fullWidth
                sx={{ mt: 2 }}
              >
                Thêm hóa chất
              </Button>
            </Box>
          </Stack>
        );

      default:
        return null;
    }
  };

  // MARK: Dialog Title Helper
  const getDialogTitle = () => {
    switch (dialogType) {
      case "warehouse":
        return "Thêm kho mới";
      case "location":
        return "Tạo vị trí mới";
      case "chemical":
        return "Thêm hóa chất mới";
      case "chemical_location":
        return "Sắp xếp hóa chất vào kho";
      case "import_ticket":
        return "Tạo phiếu nhập kho";
      case "export_ticket":
        return "Tạo phiếu xuất kho";
      default:
        return "Thêm mới";
    }
  };

  // MARK: Component Render
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* MARK: Header Section */}
      <Box sx={{ mb: 6 }}>
        <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              background: "linear-gradient(45deg, #3B82F6, #1E40AF)",
            }}
          >
            <WarehouseIcon sx={{ fontSize: 30 }} />
          </Avatar>
          <Box>
            <Typography
              variant="h3"
              component="h1"
              sx={{
                fontWeight: 700,
                background: "linear-gradient(45deg, #3B82F6, #1E40AF)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              🏭 Quản Lý Kho
            </Typography>
            <Typography variant="h6" color="text.secondary">
              Quản lý kho hàng, vị trí và hóa chất
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* MARK: Management Functions Section */}
      <Card
        elevation={0}
        sx={{
          mb: 4,
          borderRadius: "20px",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          border: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            🔧 Chức Năng Quản Lý
          </Typography>
          <Grid container spacing={2} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<ImportExportIcon />}
                onClick={() => handleOpenDialog("import_ticket")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #10B981, #047857)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Phiếu nhập kho
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<ImportExportIcon />}
                onClick={() => handleOpenDialog("export_ticket")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #EF4444, #DC2626)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Phiếu xuất kho
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<InventoryIcon />}
                onClick={() => handleOpenDialog("chemical_location")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #06B6D4, #0891B2)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Sắp xếp hóa chất
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<ScienceIcon />}
                onClick={() => handleOpenDialog("chemical")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #8B5CF6, #7C3AED)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Thêm hóa chất
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<LocationIcon />}
                onClick={() => handleOpenDialog("location")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #F59E0B, #D97706)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Tạo vị trí mới
              </Button>
            </Grid>
            {/* <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<WarehouseIcon />}
                onClick={() => handleOpenDialog("warehouse")}
                sx={{
                  py: 2,
                  borderRadius: "12px",
                  background: "linear-gradient(45deg, #3B82F6, #1E40AF)",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                Thêm kho mới
              </Button>
            </Grid> */}
          </Grid>
        </Box>
      </Card>

      {/* MARK: Statistics Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                height: "100%",
                background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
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
                  {stat.label}
                </Typography>
              </Stack>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* MARK: Search and Filters Section */}
      <Card
        elevation={0}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: "20px",
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          border: "1px solid rgba(0, 0, 0, 0.05)",
        }}
      >
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={2}
          alignItems="center"
        >
          <TextField
            placeholder="Tìm kiếm theo tên kho hoặc phòng ban..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={{
              flex: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: "12px",
                background: "white",
              },
            }}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
          />
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Phòng ban</InputLabel>
            <Select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              label="Phòng ban"
              sx={{ borderRadius: "12px", background: "white" }}
            >
              <MenuItem value="all">Tất cả phòng ban</MenuItem>
              {departments.map((dept) => (
                <MenuItem
                  key={dept.uuid_department}
                  value={dept.uuid_department}
                >
                  {dept.name_department}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Stack>
      </Card>

      {/* MARK: Warehouse Grid Section */}
      <Grid container spacing={3}>
        {filteredWarehouses.map((warehouse) => {
          const warehouseLocations = locations.filter(
            (loc) => loc.uuid_warehouse === warehouse.uuid_warehouse
          );
          const warehouseChemicalLocations = chemicalLocations.filter(
            (cl) => cl.uuid_warehouse === warehouse.uuid_warehouse
          );

          return (
            <Grid
              size={{ xs: 12, md: 6, lg: 4 }}
              key={warehouse.uuid_warehouse}
            >
              <Card
                elevation={0}
                sx={{
                  borderRadius: "20px",
                  border: "1px solid rgba(0, 0, 0, 0.05)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Stack spacing={3}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={2}>
                        <Avatar
                          sx={{
                            width: 50,
                            height: 50,
                            background:
                              "linear-gradient(45deg, #3B82F6, #1E40AF)",
                          }}
                        >
                          <WarehouseIcon />
                        </Avatar>
                        <Box>
                          <Typography
                            variant="h6"
                            component="p"
                            fontWeight="bold"
                          >
                            {warehouse.name_warehouse}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {warehouse.name_department}
                          </Typography>
                        </Box>
                      </Stack>
                      <Chip
                        label="Hoạt động"
                        color="success"
                        icon={<CheckCircleIcon />}
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>
                    <Divider />
                    <Grid container spacing={2}>
                      <Grid size={6}>
                        <Stack spacing={1}>
                          <Typography
                            variant="caption"
                            fontWeight="bold"
                            color="text.secondary"
                          >
                            VỊ TRÍ
                          </Typography>
                          <Typography variant="h6" fontWeight="600">
                            {warehouseLocations.length}
                          </Typography>
                        </Stack>
                      </Grid>
                      <Grid size={6}>
                        <Stack spacing={1}>
                          <Typography
                            variant="caption"
                            fontWeight="bold"
                            color="text.secondary"
                          >
                            HÓA CHẤT
                          </Typography>
                          <Typography variant="h6" fontWeight="600">
                            {warehouseChemicalLocations.length}
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                    <Box>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography variant="body2" fontWeight="bold">
                          Tỷ lệ sử dụng
                        </Typography>
                        <Typography
                          variant="body2"
                          color="primary.main"
                          fontWeight="bold"
                        >
                          {warehouseLocations.length > 0
                            ? Math.round(
                                (warehouseChemicalLocations.length /
                                  warehouseLocations.length) *
                                  100
                              )
                            : 0}
                          %
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={
                          warehouseLocations.length > 0
                            ? (warehouseChemicalLocations.length /
                                warehouseLocations.length) *
                              100
                            : 0
                        }
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: "rgba(0, 0, 0, 0.1)",
                          "& .MuiLinearProgress-bar": {
                            borderRadius: 4,
                            background:
                              "linear-gradient(45deg, #10B981, #059669)",
                          },
                        }}
                      />
                    </Box>
                    <Stack
                      direction="row"
                      spacing={1}
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="caption" color="text.secondary">
                        Tạo:{" "}
                        {new Date(warehouse.created_at).toLocaleDateString(
                          "vi-VN"
                        )}
                      </Typography>
                      {/* <Stack direction="row" spacing={1}>
                        <Tooltip title="Xem chi tiết">
                          <IconButton size="small">
                            <VisibilityIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Chỉnh sửa">
                          <IconButton size="small">
                            <EditIcon />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Xóa">
                          <IconButton size="small" color="error">
                            <DeleteIcon />
                          </IconButton>
                        </Tooltip>
                      </Stack> */}
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      {/* MARK: Exim Tickets Section */}
      <Box sx={{ mt: 6 }}>
        <Typography variant="h5" fontWeight="bold" sx={{ mb: 2 }}>
          Phiếu xuất nhập
        </Typography>
        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "20px",
                border: "1px solid rgba(0,0,0,0.05)",
              }}
            >
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                Phiếu nhập kho
              </Typography>
              <Stack spacing={2}>
                {eximTickets
                  .filter((t) => t.type === "import")
                  .map((ticket) => (
                    <Paper
                      key={ticket.uuid_exim_ticket}
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2 }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Box>
                          <Typography fontWeight={600}>
                            {ticket.barcode_exim}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Kho nhập: {ticket.to_warehouse_name || "-"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Ngày nhập:{" "}
                            {ticket.import_date
                              ? new Date(ticket.import_date).toLocaleDateString(
                                  "vi-VN"
                                )
                              : "-"}
                          </Typography>
                        </Box>
                        <Chip size="small" label={ticket.status} />
                      </Stack>
                      <Divider sx={{ my: 1.5 }} />
                      {eximDetails.filter(
                        (d) => d.uuid_exim_ticket === ticket.uuid_exim_ticket
                      ).length > 0 ? (
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1, display: "block" }}
                          >
                            Hóa chất trong phiếu
                          </Typography>
                          <Stack spacing={1}>
                            {eximDetails
                              .filter(
                                (d) =>
                                  d.uuid_exim_ticket === ticket.uuid_exim_ticket
                              )
                              .map((detail) => (
                                <Stack
                                  key={detail.uuid_exim_details}
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Typography variant="body2">
                                    {detail.name_chemical} (
                                    {detail.barcode_chemical})
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Yêu cầu: {detail.requested_quantity} | Thực
                                    tế: {detail.actually_quantity} | Còn lại:{" "}
                                    {detail.left_quantity}
                                  </Typography>
                                </Stack>
                              ))}
                          </Stack>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          Không có hóa chất
                        </Typography>
                      )}
                    </Paper>
                  ))}
                {eximTickets.filter((t) => t.type === "import").length ===
                  0 && (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có phiếu nhập
                  </Typography>
                )}
              </Stack>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Card
              elevation={0}
              sx={{
                p: 3,
                borderRadius: "20px",
                border: "1px solid rgba(0,0,0,0.05)",
              }}
            >
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
                Phiếu xuất kho
              </Typography>
              <Stack spacing={2}>
                {eximTickets
                  .filter((t) => t.type === "export")
                  .map((ticket) => (
                    <Paper
                      key={ticket.uuid_exim_ticket}
                      variant="outlined"
                      sx={{ p: 2, borderRadius: 2 }}
                    >
                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        spacing={2}
                      >
                        <Box>
                          <Typography fontWeight={600}>
                            {ticket.barcode_exim}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Kho xuất: {ticket.from_warehouse_name || "-"}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Ngày xuất:{" "}
                            {ticket.export_date
                              ? new Date(ticket.export_date).toLocaleDateString(
                                  "vi-VN"
                                )
                              : "-"}
                          </Typography>
                        </Box>
                        <Chip size="small" label={ticket.status} />
                      </Stack>
                      <Divider sx={{ my: 1.5 }} />
                      {eximDetails.filter(
                        (d) => d.uuid_exim_ticket === ticket.uuid_exim_ticket
                      ).length > 0 ? (
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mb: 1, display: "block" }}
                          >
                            Hóa chất trong phiếu
                          </Typography>
                          <Stack spacing={1}>
                            {eximDetails
                              .filter(
                                (d) =>
                                  d.uuid_exim_ticket === ticket.uuid_exim_ticket
                              )
                              .map((detail) => (
                                <Stack
                                  key={detail.uuid_exim_details}
                                  direction="row"
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Typography variant="body2">
                                    {detail.name_chemical} (
                                    {detail.barcode_chemical})
                                  </Typography>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Yêu cầu: {detail.requested_quantity} | Thực
                                    tế: {detail.actually_quantity} | Còn lại:{" "}
                                    {detail.left_quantity}
                                  </Typography>
                                </Stack>
                              ))}
                          </Stack>
                        </Box>
                      ) : (
                        <Typography variant="caption" color="text.secondary">
                          Không có hóa chất
                        </Typography>
                      )}
                    </Paper>
                  ))}
                {eximTickets.filter((t) => t.type === "export").length ===
                  0 && (
                  <Typography variant="body2" color="text.secondary">
                    Chưa có phiếu xuất
                  </Typography>
                )}
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* MARK: Empty State Section */}
      {filteredWarehouses.length === 0 && !loading && (
        <Paper
          elevation={0}
          sx={{
            p: 8,
            textAlign: "center",
            borderRadius: "20px",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
            mt: 4,
          }}
        >
          <WarehouseIcon
            sx={{ fontSize: 80, color: "text.secondary", mb: 2 }}
          />
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Không tìm thấy kho
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog("warehouse")}
            sx={{
              background: "linear-gradient(45deg, #3B82F6, #1E40AF)",
              borderRadius: "12px",
            }}
          >
            Thêm kho mới
          </Button>
        </Paper>
      )}

      {/* MARK: Dialog for Forms */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          },
        }}
      >
        <DialogTitle
          sx={{
            background: "linear-gradient(45deg, #3B82F6, #1E40AF)",
            color: "white",
            borderRadius: "20px 20px 0 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="h6" component="span" fontWeight="bold">
            {getDialogTitle()}
          </Typography>
          <IconButton
            onClick={handleCloseDialog}
            sx={{ color: "white" }}
            size="small"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 4, mt: 2 }}>
          {renderDialogContent()}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 2 }}>
          <Button
            onClick={handleCloseDialog}
            variant="outlined"
            startIcon={<CancelIcon />}
            sx={{ borderRadius: "12px" }}
          >
            Hủy
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            startIcon={
              loading ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <SaveIcon />
              )
            }
            disabled={loading}
            sx={{
              borderRadius: "12px",
              background: "linear-gradient(45deg, #10B981, #059669)",
              "&:hover": {
                background: "linear-gradient(45deg, #059669, #047857)",
              },
            }}
          >
            {loading ? "Đang lưu..." : "Lưu"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* MARK: Snackbar for Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* MARK: Loading Overlay */}
      {loading && (
        <Box
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(255, 255, 255, 0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <CircularProgress size={60} />
        </Box>
      )}
    </Container>
  );
};

export default WarehousePage;
