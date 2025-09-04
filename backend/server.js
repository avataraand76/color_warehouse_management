// backend/server.js

const express = require("express");
// const router = express.Router();
// const sql = require("mssql");
const mysql = require("mysql2/promise");
const cors = require("cors");
// const multer = require("multer");
// const { google } = require("googleapis");
// const { Readable } = require("stream");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
// const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  const startTime = new Date();
  // console.log(`[${startTime.toISOString()}] ${req.method} ${req.url}`);

  res.on("finish", () => {
    const endTime = new Date();
    const duration = endTime - startTime;
    // console.log(
    //   `[${endTime.toISOString()}] ${req.method} ${req.url} - ${
    //     res.statusCode
    //   } (${duration}ms)`
    // );
  });

  next();
});

// MySQL Configuration for main database
const sigpWarehouseConnection = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.SIGP_WAREHOUSE_DATABASE,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  connectTimeout: 60000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  idleTimeout: 60000,
  multipleStatements: true,
});

// MySQL Configuration for Data Hi Timesheet database
const dataHiTimesheetConnection = mysql.createPool({
  host: process.env.MYSQL_HOST,
  user: process.env.MYSQL_USER,
  password: process.env.MYSQL_PASSWORD,
  database: process.env.DATA_HITIMESHEET_DATABASE,
  connectionLimit: 10,
  waitForConnections: true,
  queueLimit: 0,
  connectTimeout: 60000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
  idleTimeout: 60000,
  multipleStatements: true,
});

// Test database connections
async function testConnections() {
  try {
    const sigpTest = await sigpWarehouseConnection.getConnection();
    console.log("Successfully connected to SIGP Warehouse MySQL database");
    sigpTest.release();
  } catch (err) {
    console.error("Error connecting to SIGP Warehouse MySQL database:", err);
  }

  try {
    const hiTimeSheetTest = await dataHiTimesheetConnection.getConnection();
    console.log("Successfully connected to Data Hi Timesheet MySQL database");
    hiTimeSheetTest.release();
  } catch (err) {
    console.error("Error connecting to Data Hi Timesheet MySQL database:", err);
  }
}

testConnections();

// ================== MARK: DEPARTMENT ROUTES ==================

// GET /departments - Lấy tất cả phòng ban
app.get("/departments", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT uuid_department, name_department, created_at, updated_at 
      FROM tb_department 
      ORDER BY created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /departments/:uuid - Lấy 1 phòng ban theo uuid
app.get("/departments/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_department, name_department, created_at, updated_at 
      FROM tb_department 
      WHERE uuid_department = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching department:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /departments - Thêm phòng ban
app.post("/departments", async (req, res) => {
  try {
    const { name_department } = req.body;

    if (!name_department) {
      return res.status(400).json({
        success: false,
        message: "name_department is required",
      });
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_department (name_department, created_by) 
      VALUES (?, ?)
    `,
      [name_department, 0]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_department, name_department, created_at 
      FROM tb_department 
      WHERE id_department = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Department created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating department:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /departments/:uuid - Cập nhật phòng ban
app.put("/departments/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name_department } = req.body;

    if (!name_department) {
      return res.status(400).json({
        success: false,
        message: "name_department is required",
      });
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_department 
      SET name_department = ?, updated_by = ? 
      WHERE uuid_department = ?
    `,
      [name_department, 0, uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_department, name_department, created_at, updated_at 
      FROM tb_department 
      WHERE uuid_department = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Department updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /departments/:uuid - Xóa phòng ban
app.delete("/departments/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_department WHERE uuid_department = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    res.json({
      success: true,
      message: "Department deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting department:", error);

    // Check for foreign key constraint
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete department. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: WAREHOUSE ROUTES ==================

// GET /warehouses - Lấy tất cả kho
app.get("/warehouses", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT w.uuid_warehouse, w.uuid_department, w.name_warehouse, 
             d.name_department, w.created_at, w.updated_at
      FROM tb_warehouse w
      JOIN tb_department d ON w.id_department = d.id_department
      ORDER BY w.created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching warehouses:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /warehouses/:uuid - Lấy 1 kho theo uuid
app.get("/warehouses/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT w.uuid_warehouse, w.uuid_department, w.name_warehouse, 
             d.name_department, w.created_at, w.updated_at
      FROM tb_warehouse w
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE w.uuid_warehouse = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching warehouse:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /warehouses - Thêm kho
app.post("/warehouses", async (req, res) => {
  try {
    const { uuid_department, name_warehouse } = req.body;

    if (!uuid_department || !name_warehouse) {
      return res.status(400).json({
        success: false,
        message: "uuid_department and name_warehouse are required",
      });
    }

    // Lấy id_department từ uuid_department
    const [deptRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_department FROM tb_department WHERE uuid_department = ?
    `,
      [uuid_department]
    );

    if (deptRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const id_department = deptRows[0].id_department;

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_warehouse (id_department, uuid_department, name_warehouse, created_by) 
      VALUES (?, ?, ?, ?)
    `,
      [id_department, uuid_department, name_warehouse, 0]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT w.uuid_warehouse, w.uuid_department, w.name_warehouse, 
             d.name_department, w.created_at
      FROM tb_warehouse w
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE w.id_warehouse = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Warehouse created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating warehouse:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /warehouses/:uuid - Cập nhật kho
app.put("/warehouses/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { uuid_department, name_warehouse } = req.body;

    if (!uuid_department || !name_warehouse) {
      return res.status(400).json({
        success: false,
        message: "uuid_department and name_warehouse are required",
      });
    }

    // Lấy id_department từ uuid_department
    const [deptRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_department FROM tb_department WHERE uuid_department = ?
    `,
      [uuid_department]
    );

    if (deptRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Department not found",
      });
    }

    const id_department = deptRows[0].id_department;

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_warehouse 
      SET id_department = ?, uuid_department = ?, name_warehouse = ?, updated_by = ?
      WHERE uuid_warehouse = ?
    `,
      [id_department, uuid_department, name_warehouse, 0, uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT w.uuid_warehouse, w.uuid_department, w.name_warehouse, 
             d.name_department, w.created_at, w.updated_at
      FROM tb_warehouse w
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE w.uuid_warehouse = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Warehouse updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating warehouse:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /warehouses/:uuid - Xóa kho
app.delete("/warehouses/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_warehouse WHERE uuid_warehouse = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    res.json({
      success: true,
      message: "Warehouse deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting warehouse:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete warehouse. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: LOCATION ROUTES ==================

// GET /locations - Lấy tất cả vị trí
app.get("/locations", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT l.uuid_location, l.uuid_warehouse, l.barcode_location, 
             l.shelf, l.tier, l.divider, w.name_warehouse, d.name_department,
             l.created_at, l.updated_at
      FROM tb_location l
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      ORDER BY l.created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching locations:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /locations/:uuid - Lấy 1 vị trí theo uuid
app.get("/locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT l.uuid_location, l.uuid_warehouse, l.barcode_location, 
             l.shelf, l.tier, l.divider, w.name_warehouse, d.name_department,
             l.created_at, l.updated_at
      FROM tb_location l
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE l.uuid_location = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching location:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /locations - Thêm vị trí
app.post("/locations", async (req, res) => {
  try {
    const { uuid_warehouse, barcode_location, shelf, tier, divider } = req.body;

    if (!uuid_warehouse || !shelf || !tier || !divider) {
      return res.status(400).json({
        success: false,
        message: "uuid_warehouse, shelf, tier, and divider are required",
      });
    }

    // Lấy id_warehouse từ uuid_warehouse
    const [warehouseRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
    `,
      [uuid_warehouse]
    );

    if (warehouseRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    const id_warehouse = warehouseRows[0].id_warehouse;

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_location (id_warehouse, uuid_warehouse, barcode_location, shelf, tier, divider, created_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
      [id_warehouse, uuid_warehouse, barcode_location, shelf, tier, divider, 0]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT l.uuid_location, l.uuid_warehouse, l.barcode_location, 
             l.shelf, l.tier, l.divider, w.name_warehouse, d.name_department,
             l.created_at
      FROM tb_location l
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE l.id_location = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Location created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating location:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message:
          "Location with same shelf, tier, divider already exists in this warehouse",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /locations/:uuid - Cập nhật vị trí
app.put("/locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { uuid_warehouse, barcode_location, shelf, tier, divider } = req.body;

    if (!uuid_warehouse || !shelf || !tier || !divider) {
      return res.status(400).json({
        success: false,
        message: "uuid_warehouse, shelf, tier, and divider are required",
      });
    }

    // Lấy id_warehouse từ uuid_warehouse
    const [warehouseRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
    `,
      [uuid_warehouse]
    );

    if (warehouseRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Warehouse not found",
      });
    }

    const id_warehouse = warehouseRows[0].id_warehouse;

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_location 
      SET id_warehouse = ?, uuid_warehouse = ?, barcode_location = ?, 
          shelf = ?, tier = ?, divider = ?, updated_by = ?
      WHERE uuid_location = ?
    `,
      [
        id_warehouse,
        uuid_warehouse,
        barcode_location,
        shelf,
        tier,
        divider,
        0,
        uuid,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT l.uuid_location, l.uuid_warehouse, l.barcode_location, 
             l.shelf, l.tier, l.divider, w.name_warehouse, d.name_department,
             l.created_at, l.updated_at
      FROM tb_location l
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      WHERE l.uuid_location = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Location updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating location:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message:
          "Location with same shelf, tier, divider already exists in this warehouse",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /locations/:uuid - Xóa vị trí
app.delete("/locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_location WHERE uuid_location = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    res.json({
      success: true,
      message: "Location deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting location:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete location. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: CHEMICAL ROUTES ==================

// GET /chemicals - Lấy tất cả hóa chất
app.get("/chemicals", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT uuid_chemical, name_chemical, barcode_chemical, hazard_warning, 
             caution, properties, composition, protective_requirements, 
             precaution_first_aid, preserve, manufacturer_name, 
             manufacturer_address, manufacturer_phone, made_in, 
             created_at, updated_at 
      FROM tb_chemical 
      ORDER BY created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching chemicals:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /chemicals/:uuid - Lấy 1 hóa chất theo uuid
app.get("/chemicals/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_chemical, name_chemical, barcode_chemical, hazard_warning, 
             caution, properties, composition, protective_requirements, 
             precaution_first_aid, preserve, manufacturer_name, 
             manufacturer_address, manufacturer_phone, made_in, 
             created_at, updated_at 
      FROM tb_chemical 
      WHERE uuid_chemical = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching chemical:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /chemicals - Thêm hóa chất
app.post("/chemicals", async (req, res) => {
  try {
    const {
      name_chemical,
      barcode_chemical,
      hazard_warning,
      caution,
      properties,
      composition,
      protective_requirements,
      precaution_first_aid,
      preserve,
      manufacturer_name,
      manufacturer_address,
      manufacturer_phone,
      made_in,
    } = req.body;

    if (!name_chemical) {
      return res.status(400).json({
        success: false,
        message: "name_chemical is required",
      });
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_chemical (
        name_chemical, barcode_chemical, hazard_warning, caution, 
        properties, composition, protective_requirements, precaution_first_aid, 
        preserve, manufacturer_name, manufacturer_address, manufacturer_phone, 
        made_in, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        name_chemical,
        barcode_chemical,
        hazard_warning,
        caution,
        properties,
        composition,
        protective_requirements,
        precaution_first_aid,
        preserve,
        manufacturer_name,
        manufacturer_address,
        manufacturer_phone,
        made_in,
        0,
      ]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_chemical, name_chemical, barcode_chemical, hazard_warning, 
             caution, properties, composition, protective_requirements, 
             precaution_first_aid, preserve, manufacturer_name, 
             manufacturer_address, manufacturer_phone, made_in, created_at
      FROM tb_chemical 
      WHERE id_chemical = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Chemical created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating chemical:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /chemicals/:uuid - Cập nhật hóa chất
app.put("/chemicals/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      name_chemical,
      barcode_chemical,
      hazard_warning,
      caution,
      properties,
      composition,
      protective_requirements,
      precaution_first_aid,
      preserve,
      manufacturer_name,
      manufacturer_address,
      manufacturer_phone,
      made_in,
    } = req.body;

    if (!name_chemical) {
      return res.status(400).json({
        success: false,
        message: "name_chemical is required",
      });
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_chemical 
      SET name_chemical = ?, barcode_chemical = ?, hazard_warning = ?, 
          caution = ?, properties = ?, composition = ?, 
          protective_requirements = ?, precaution_first_aid = ?, 
          preserve = ?, manufacturer_name = ?, manufacturer_address = ?, 
          manufacturer_phone = ?, made_in = ?, updated_by = ?
      WHERE uuid_chemical = ?
    `,
      [
        name_chemical,
        barcode_chemical,
        hazard_warning,
        caution,
        properties,
        composition,
        protective_requirements,
        precaution_first_aid,
        preserve,
        manufacturer_name,
        manufacturer_address,
        manufacturer_phone,
        made_in,
        0,
        uuid,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT uuid_chemical, name_chemical, barcode_chemical, hazard_warning, 
             caution, properties, composition, protective_requirements, 
             precaution_first_aid, preserve, manufacturer_name, 
             manufacturer_address, manufacturer_phone, made_in, 
             created_at, updated_at 
      FROM tb_chemical 
      WHERE uuid_chemical = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Chemical updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating chemical:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /chemicals/:uuid - Xóa hóa chất
app.delete("/chemicals/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_chemical WHERE uuid_chemical = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical not found",
      });
    }

    res.json({
      success: true,
      message: "Chemical deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting chemical:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete chemical. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: EXIM TICKET ROUTES ==================

// GET /exim-tickets - Lấy tất cả phiếu xuất nhập
app.get("/exim-tickets", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT et.uuid_exim_ticket, et.from_warehouse_uuid, et.to_warehouse_uuid, 
             et.type, et.status, et.barcode_exim, et.exported_by, et.imported_by,
             et.export_date, et.import_date, et.note,
             wf.name_warehouse as from_warehouse_name, 
             wt.name_warehouse as to_warehouse_name,
             et.created_at, et.updated_at
      FROM tb_exim_ticket et
      LEFT JOIN tb_warehouse wf ON et.from_warehouse_id = wf.id_warehouse
      LEFT JOIN tb_warehouse wt ON et.to_warehouse_id = wt.id_warehouse
      ORDER BY et.created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching exim tickets:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /exim-tickets/:uuid - Lấy 1 phiếu xuất nhập theo uuid
app.get("/exim-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT et.uuid_exim_ticket, et.from_warehouse_uuid, et.to_warehouse_uuid, 
             et.type, et.status, et.barcode_exim, et.exported_by, et.imported_by,
             et.export_date, et.import_date, et.note,
             wf.name_warehouse as from_warehouse_name, 
             wt.name_warehouse as to_warehouse_name,
             et.created_at, et.updated_at
      FROM tb_exim_ticket et
      LEFT JOIN tb_warehouse wf ON et.from_warehouse_id = wf.id_warehouse
      LEFT JOIN tb_warehouse wt ON et.to_warehouse_id = wt.id_warehouse
      WHERE et.uuid_exim_ticket = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim ticket not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching exim ticket:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /exim-tickets - Thêm phiếu xuất nhập
app.post("/exim-tickets", async (req, res) => {
  try {
    const {
      from_warehouse_uuid,
      to_warehouse_uuid,
      type,
      status,
      barcode_exim,
      exported_by,
      imported_by,
      export_date,
      import_date,
      note,
    } = req.body;

    if (!type || !["import", "export"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'type is required and must be either "import" or "export"',
      });
    }

    // Validation logic based on ticket type
    if (type === "import") {
      if (!to_warehouse_uuid || to_warehouse_uuid.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "to_warehouse_uuid is required for import tickets",
        });
      }
    } else if (type === "export") {
      if (!from_warehouse_uuid || from_warehouse_uuid.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "from_warehouse_uuid is required for export tickets",
        });
      }
    }

    // Lấy warehouse IDs
    let from_warehouse_id = null,
      to_warehouse_id = null;

    if (from_warehouse_uuid) {
      const [fromRows] = await sigpWarehouseConnection.execute(
        `
        SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
      `,
        [from_warehouse_uuid]
      );

      if (fromRows.length > 0) {
        from_warehouse_id = fromRows[0].id_warehouse;
      }
    }

    if (to_warehouse_uuid) {
      const [toRows] = await sigpWarehouseConnection.execute(
        `
        SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
      `,
        [to_warehouse_uuid]
      );

      if (toRows.length > 0) {
        to_warehouse_id = toRows[0].id_warehouse;
      }
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_exim_ticket (
        from_warehouse_id, from_warehouse_uuid, to_warehouse_id, to_warehouse_uuid,
        type, status, barcode_exim, exported_by, imported_by, 
        export_date, import_date, note, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        from_warehouse_id || null,
        from_warehouse_uuid || null,
        to_warehouse_id || null,
        to_warehouse_uuid || null,
        type,
        status || "pending",
        barcode_exim,
        exported_by || null,
        imported_by || null,
        export_date || null,
        import_date || null,
        note || null,
        0,
      ]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT et.uuid_exim_ticket, et.from_warehouse_uuid, et.to_warehouse_uuid, 
             et.type, et.status, et.barcode_exim, et.exported_by, et.imported_by,
             et.export_date, et.import_date, et.note,
             wf.name_warehouse as from_warehouse_name, 
             wt.name_warehouse as to_warehouse_name, et.created_at
      FROM tb_exim_ticket et
      LEFT JOIN tb_warehouse wf ON et.from_warehouse_id = wf.id_warehouse
      LEFT JOIN tb_warehouse wt ON et.to_warehouse_id = wt.id_warehouse
      WHERE et.id_exim_ticket = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Exim ticket created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating exim ticket:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /exim-tickets/:uuid - Cập nhật phiếu xuất nhập
app.put("/exim-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      from_warehouse_uuid,
      to_warehouse_uuid,
      type,
      status,
      barcode_exim,
      exported_by,
      imported_by,
      export_date,
      import_date,
      note,
    } = req.body;

    if (type && !["import", "export"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'type must be either "import" or "export"',
      });
    }

    if (
      status &&
      !["pending", "in_transit", "completed", "cancelled"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "status must be one of: pending, in_transit, completed, cancelled",
      });
    }

    // Lấy warehouse IDs nếu có
    let from_warehouse_id = null,
      to_warehouse_id = null;

    if (from_warehouse_uuid) {
      const [fromRows] = await sigpWarehouseConnection.execute(
        `
        SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
      `,
        [from_warehouse_uuid]
      );

      if (fromRows.length > 0) {
        from_warehouse_id = fromRows[0].id_warehouse;
      }
    }

    if (to_warehouse_uuid) {
      const [toRows] = await sigpWarehouseConnection.execute(
        `
        SELECT id_warehouse FROM tb_warehouse WHERE uuid_warehouse = ?
      `,
        [to_warehouse_uuid]
      );

      if (toRows.length > 0) {
        to_warehouse_id = toRows[0].id_warehouse;
      }
    }

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_exim_ticket 
      SET from_warehouse_id = ?, from_warehouse_uuid = ?, to_warehouse_id = ?, 
          to_warehouse_uuid = ?, type = ?, status = ?, barcode_exim = ?, 
          exported_by = ?, imported_by = ?, export_date = ?, import_date = ?, 
          note = ?, updated_by = ?
      WHERE uuid_exim_ticket = ?
    `,
      [
        from_warehouse_id,
        from_warehouse_uuid,
        to_warehouse_id,
        to_warehouse_uuid,
        type,
        status,
        barcode_exim,
        exported_by,
        imported_by,
        export_date,
        import_date,
        note,
        0,
        uuid,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim ticket not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT et.uuid_exim_ticket, et.from_warehouse_uuid, et.to_warehouse_uuid, 
             et.type, et.status, et.barcode_exim, et.exported_by, et.imported_by,
             et.export_date, et.import_date, et.note,
             wf.name_warehouse as from_warehouse_name, 
             wt.name_warehouse as to_warehouse_name,
             et.created_at, et.updated_at
      FROM tb_exim_ticket et
      LEFT JOIN tb_warehouse wf ON et.from_warehouse_id = wf.id_warehouse
      LEFT JOIN tb_warehouse wt ON et.to_warehouse_id = wt.id_warehouse
      WHERE et.uuid_exim_ticket = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Exim ticket updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating exim ticket:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /exim-tickets/:uuid - Xóa phiếu xuất nhập
app.delete("/exim-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_exim_ticket WHERE uuid_exim_ticket = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim ticket not found",
      });
    }

    res.json({
      success: true,
      message: "Exim ticket deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting exim ticket:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete exim ticket. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: EXIM DETAILS ROUTES ==================

// GET /exim-details - Lấy tất cả chi tiết phiếu xuất nhập
app.get("/exim-details", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT ed.uuid_exim_details, ed.uuid_exim_ticket, ed.uuid_chemical,
             ed.requested_quantity, ed.actually_quantity, ed.left_quantity,
             et.barcode_exim, et.type as ticket_type, et.status as ticket_status,
             c.name_chemical, c.barcode_chemical,
             ed.created_at, ed.updated_at
      FROM tb_exim_details ed
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      ORDER BY ed.created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching exim details:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /exim-details/:uuid - Lấy 1 chi tiết phiếu xuất nhập theo uuid
app.get("/exim-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT ed.uuid_exim_details, ed.uuid_exim_ticket, ed.uuid_chemical,
             ed.requested_quantity, ed.actually_quantity, ed.left_quantity,
             et.barcode_exim, et.type as ticket_type, et.status as ticket_status,
             c.name_chemical, c.barcode_chemical,
             ed.created_at, ed.updated_at
      FROM tb_exim_details ed
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      WHERE ed.uuid_exim_details = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim details not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching exim details:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /exim-details - Thêm chi tiết phiếu xuất nhập
app.post("/exim-details", async (req, res) => {
  try {
    const {
      uuid_exim_ticket,
      uuid_chemical,
      requested_quantity,
      actually_quantity,
      left_quantity,
    } = req.body;

    if (!uuid_exim_ticket || !uuid_chemical) {
      return res.status(400).json({
        success: false,
        message: "uuid_exim_ticket and uuid_chemical are required",
      });
    }

    // Lấy exim ticket ID
    const [ticketRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_exim_ticket FROM tb_exim_ticket WHERE uuid_exim_ticket = ?
    `,
      [uuid_exim_ticket]
    );

    if (ticketRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim ticket not found",
      });
    }

    // Lấy chemical ID
    const [chemicalRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_chemical FROM tb_chemical WHERE uuid_chemical = ?
    `,
      [uuid_chemical]
    );

    if (chemicalRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical not found",
      });
    }

    const id_exim_ticket = ticketRows[0].id_exim_ticket;
    const id_chemical = chemicalRows[0].id_chemical;

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_exim_details (
        id_exim_ticket, uuid_exim_ticket, id_chemical, uuid_chemical,
        requested_quantity, actually_quantity, left_quantity, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        id_exim_ticket,
        uuid_exim_ticket,
        id_chemical,
        uuid_chemical,
        requested_quantity,
        actually_quantity,
        left_quantity,
        0,
      ]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT ed.uuid_exim_details, ed.uuid_exim_ticket, ed.uuid_chemical,
             ed.requested_quantity, ed.actually_quantity, ed.left_quantity,
             et.barcode_exim, et.type as ticket_type, et.status as ticket_status,
             c.name_chemical, c.barcode_chemical, ed.created_at
      FROM tb_exim_details ed
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      WHERE ed.id_exim_details = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Exim details created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating exim details:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message: "Exim details for this ticket and chemical already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /exim-details/:uuid - Cập nhật chi tiết phiếu xuất nhập
app.put("/exim-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      uuid_exim_ticket,
      uuid_chemical,
      requested_quantity,
      actually_quantity,
      left_quantity,
    } = req.body;

    if (!uuid_exim_ticket || !uuid_chemical) {
      return res.status(400).json({
        success: false,
        message: "uuid_exim_ticket and uuid_chemical are required",
      });
    }

    // Lấy exim ticket ID
    const [ticketRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_exim_ticket FROM tb_exim_ticket WHERE uuid_exim_ticket = ?
    `,
      [uuid_exim_ticket]
    );

    if (ticketRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim ticket not found",
      });
    }

    // Lấy chemical ID
    const [chemicalRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_chemical FROM tb_chemical WHERE uuid_chemical = ?
    `,
      [uuid_chemical]
    );

    if (chemicalRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical not found",
      });
    }

    const id_exim_ticket = ticketRows[0].id_exim_ticket;
    const id_chemical = chemicalRows[0].id_chemical;

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_exim_details 
      SET id_exim_ticket = ?, uuid_exim_ticket = ?, id_chemical = ?, 
          uuid_chemical = ?, requested_quantity = ?, actually_quantity = ?, 
          left_quantity = ?, updated_by = ?
      WHERE uuid_exim_details = ?
    `,
      [
        id_exim_ticket,
        uuid_exim_ticket,
        id_chemical,
        uuid_chemical,
        requested_quantity,
        actually_quantity,
        left_quantity,
        0,
        uuid,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim details not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT ed.uuid_exim_details, ed.uuid_exim_ticket, ed.uuid_chemical,
             ed.requested_quantity, ed.actually_quantity, ed.left_quantity,
             et.barcode_exim, et.type as ticket_type, et.status as ticket_status,
             c.name_chemical, c.barcode_chemical,
             ed.created_at, ed.updated_at
      FROM tb_exim_details ed
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      WHERE ed.uuid_exim_details = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Exim details updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating exim details:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message: "Exim details for this ticket and chemical already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /exim-details/:uuid - Xóa chi tiết phiếu xuất nhập
app.delete("/exim-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_exim_details WHERE uuid_exim_details = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim details not found",
      });
    }

    res.json({
      success: true,
      message: "Exim details deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting exim details:", error);

    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({
        success: false,
        message:
          "Cannot delete exim details. It is referenced by other records.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: CHEMICAL LOCATION ROUTES ==================

// GET /chemical-locations - Lấy tất cả lô hóa chất
app.get("/chemical-locations", async (req, res) => {
  try {
    const [rows] = await sigpWarehouseConnection.execute(`
      SELECT cl.uuid_chemical_location, cl.uuid_location, cl.uuid_exim_details,
             cl.quantity_chemical, cl.weight_chemical, cl.unit,
             cl.production_date, cl.expiration_date,
             l.shelf, l.tier, l.divider, l.barcode_location,
             w.name_warehouse, d.name_department,
             c.name_chemical, c.barcode_chemical,
             et.barcode_exim, et.type as ticket_type,
             cl.created_at, cl.updated_at
      FROM tb_chemical_location cl
      JOIN tb_location l ON cl.id_location = l.id_location
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      JOIN tb_exim_details ed ON cl.id_exim_details = ed.id_exim_details
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      ORDER BY cl.created_at DESC
    `);
    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error fetching chemical locations:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// GET /chemical-locations/:uuid - Lấy 1 lô hóa chất theo uuid
app.get("/chemical-locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT cl.uuid_chemical_location, cl.uuid_location, cl.uuid_exim_details,
             cl.quantity_chemical, cl.weight_chemical, cl.unit,
             cl.production_date, cl.expiration_date,
             l.shelf, l.tier, l.divider, l.barcode_location,
             w.name_warehouse, d.name_department,
             c.name_chemical, c.barcode_chemical,
             et.barcode_exim, et.type as ticket_type,
             cl.created_at, cl.updated_at
      FROM tb_chemical_location cl
      JOIN tb_location l ON cl.id_location = l.id_location
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      JOIN tb_exim_details ed ON cl.id_exim_details = ed.id_exim_details
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      WHERE cl.uuid_chemical_location = ?
    `,
      [uuid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical location not found",
      });
    }

    res.json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    console.error("Error fetching chemical location:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// POST /chemical-locations - Thêm lô hóa chất
app.post("/chemical-locations", async (req, res) => {
  try {
    const {
      uuid_location,
      uuid_exim_details,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
    } = req.body;

    if (!uuid_location || !uuid_exim_details) {
      return res.status(400).json({
        success: false,
        message: "uuid_location and uuid_exim_details are required",
      });
    }

    // Lấy location ID
    const [locationRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_location FROM tb_location WHERE uuid_location = ?
    `,
      [uuid_location]
    );

    if (locationRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    // Lấy exim details ID
    const [eximDetailsRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_exim_details FROM tb_exim_details WHERE uuid_exim_details = ?
    `,
      [uuid_exim_details]
    );

    if (eximDetailsRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim details not found",
      });
    }

    const id_location = locationRows[0].id_location;
    const id_exim_details = eximDetailsRows[0].id_exim_details;

    const [result] = await sigpWarehouseConnection.execute(
      `
      INSERT INTO tb_chemical_location (
        id_location, uuid_location, id_exim_details, uuid_exim_details,
        quantity_chemical, weight_chemical, unit, production_date, 
        expiration_date, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        id_location,
        uuid_location,
        id_exim_details,
        uuid_exim_details,
        quantity_chemical,
        weight_chemical,
        unit || "kg",
        production_date,
        expiration_date,
        0,
      ]
    );

    // Lấy record vừa tạo
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT cl.uuid_chemical_location, cl.uuid_location, cl.uuid_exim_details,
             cl.quantity_chemical, cl.weight_chemical, cl.unit,
             cl.production_date, cl.expiration_date,
             l.shelf, l.tier, l.divider, l.barcode_location,
             w.name_warehouse, d.name_department,
             c.name_chemical, c.barcode_chemical,
             et.barcode_exim, et.type as ticket_type, cl.created_at
      FROM tb_chemical_location cl
      JOIN tb_location l ON cl.id_location = l.id_location
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      JOIN tb_exim_details ed ON cl.id_exim_details = ed.id_exim_details
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      WHERE cl.id_chemical_location = ?
    `,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Chemical location created successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error creating chemical location:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message:
          "Chemical location for this location and exim details already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// PUT /chemical-locations/:uuid - Cập nhật lô hóa chất
app.put("/chemical-locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      uuid_location,
      uuid_exim_details,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
    } = req.body;

    if (!uuid_location || !uuid_exim_details) {
      return res.status(400).json({
        success: false,
        message: "uuid_location and uuid_exim_details are required",
      });
    }

    // Lấy location ID
    const [locationRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_location FROM tb_location WHERE uuid_location = ?
    `,
      [uuid_location]
    );

    if (locationRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    // Lấy exim details ID
    const [eximDetailsRows] = await sigpWarehouseConnection.execute(
      `
      SELECT id_exim_details FROM tb_exim_details WHERE uuid_exim_details = ?
    `,
      [uuid_exim_details]
    );

    if (eximDetailsRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Exim details not found",
      });
    }

    const id_location = locationRows[0].id_location;
    const id_exim_details = eximDetailsRows[0].id_exim_details;

    const [result] = await sigpWarehouseConnection.execute(
      `
      UPDATE tb_chemical_location 
      SET id_location = ?, uuid_location = ?, id_exim_details = ?, 
          uuid_exim_details = ?, quantity_chemical = ?, weight_chemical = ?, 
          unit = ?, production_date = ?, expiration_date = ?, updated_by = ?
      WHERE uuid_chemical_location = ?
    `,
      [
        id_location,
        uuid_location,
        id_exim_details,
        uuid_exim_details,
        quantity_chemical,
        weight_chemical,
        unit || "kg",
        production_date,
        expiration_date,
        0,
        uuid,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical location not found",
      });
    }

    // Lấy record sau khi update
    const [rows] = await sigpWarehouseConnection.execute(
      `
      SELECT cl.uuid_chemical_location, cl.uuid_location, cl.uuid_exim_details,
             cl.quantity_chemical, cl.weight_chemical, cl.unit,
             cl.production_date, cl.expiration_date,
             l.shelf, l.tier, l.divider, l.barcode_location,
             w.name_warehouse, d.name_department,
             c.name_chemical, c.barcode_chemical,
             et.barcode_exim, et.type as ticket_type,
             cl.created_at, cl.updated_at
      FROM tb_chemical_location cl
      JOIN tb_location l ON cl.id_location = l.id_location
      JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse
      JOIN tb_department d ON w.id_department = d.id_department
      JOIN tb_exim_details ed ON cl.id_exim_details = ed.id_exim_details
      JOIN tb_chemical c ON ed.id_chemical = c.id_chemical
      JOIN tb_exim_ticket et ON ed.id_exim_ticket = et.id_exim_ticket
      WHERE cl.uuid_chemical_location = ?
    `,
      [uuid]
    );

    res.json({
      success: true,
      message: "Chemical location updated successfully",
      data: rows[0],
    });
  } catch (error) {
    console.error("Error updating chemical location:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message:
          "Chemical location for this location and exim details already exists",
      });
    }

    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// DELETE /chemical-locations/:uuid - Xóa lô hóa chất
app.delete("/chemical-locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;

    const [result] = await sigpWarehouseConnection.execute(
      `
      DELETE FROM tb_chemical_location WHERE uuid_chemical_location = ?
    `,
      [uuid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Chemical location not found",
      });
    }

    res.json({
      success: true,
      message: "Chemical location deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting chemical location:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: AUTHENTICATION ROUTES ==================

// POST /auth/login - Login with employee ID and password
app.post("/auth/login", async (req, res) => {
  try {
    const { employee_id, password } = req.body;

    if (!employee_id || !password) {
      return res.status(400).json({
        success: false,
        message: "Employee ID and password are required",
      });
    }

    // Query user from sync_nhan_vien table
    const [users] = await dataHiTimesheetConnection.execute(
      `
      SELECT id, ma_nv, mat_khau
      FROM sync_nhan_vien
      WHERE ma_nv = ?
    `,
      [employee_id]
    );

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    const user = users[0];

    // Compare password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.mat_khau);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        employee_id: user.ma_nv,
      },
      process.env.JWT_SECRET || "your-default-secret-key",
      { expiresIn: "8h" }
    );

    res.json({
      success: true,
      message: "Login successful",
      data: {
        token,
        user: {
          id: user.id,
          employee_id: user.ma_nv,
        },
      },
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized - No token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-default-secret-key"
    );
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized - Invalid token",
    });
  }
};

// GET /auth/profile - Get current user profile
app.get("/auth/profile", verifyToken, async (req, res) => {
  try {
    const [users] = await dataHiTimesheetConnection.execute(
      `
      SELECT id, ma_nv
      FROM sync_nhan_vien
      WHERE id = ?
    `,
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = users[0];

    res.json({
      success: true,
      data: {
        id: user.id,
        employee_id: user.ma_nv,
      },
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
});

// ================== MARK: SERVER START ==================

app.listen(process.env.PORT || 8081, () => {
  console.log(`Server is running on port ${process.env.PORT || 8081}`);
});
