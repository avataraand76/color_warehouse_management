// backend/server.js

const express = require("express");
// const router = express.Router();
// const sql = require("mssql");
const mysql = require("mysql2");
const cors = require("cors");
// const multer = require("multer");
// const { google } = require("googleapis");
// const { Readable } = require("stream");
// const jwt = require("jsonwebtoken");
// const bcrypt = require("bcryptjs");
// const bodyParser = require("body-parser");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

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

sigpWarehouseConnection.getConnection((err, connection) => {
  if (err) {
    console.error("Error connecting to SIGP Warehouse MySQL database:", err);
  } else {
    console.log("Successfully connected to SIGP Warehouse MySQL database");
    connection.release();
  }
});

dataHiTimesheetConnection.getConnection((err, connection) => {
  if (err) {
    console.error("Error connecting to Data Hi Timesheet MySQL database:", err);
  } else {
    console.log("Successfully connected to Data Hi Timesheet MySQL database");
    connection.release();
  }
});

// Helper function to execute queries
const executeQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    sigpWarehouseConnection.execute(query, params, (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results);
      }
    });
  });
};

// =============================================================================
// MARK: DEPARTMENT ENDPOINTS
// =============================================================================

// Get all departments
app.get("/api/departments", async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT id_department, uuid_department, name_department, created_at, updated_at, created_by, updated_by 
      FROM tb_department 
      ORDER BY created_at DESC
    `);
    res.json(results);
  } catch (error) {
    console.error("Error fetching departments:", error);
    res.status(500).json({ error: "Failed to fetch departments" });
  }
});

// Create new department
app.post("/api/departments", async (req, res) => {
  try {
    const { name_department } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_department (uuid_department, name_department, created_by, updated_by) 
      VALUES (?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      name_department,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Department created successfully", uuid });
  } catch (error) {
    console.error("Error creating department:", error);
    res.status(500).json({ error: "Failed to create department" });
  }
});

// Update department
app.put("/api/departments/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name_department } = req.body;
    const query =
      "UPDATE tb_department SET name_department = ?, updated_by = ? WHERE uuid_department = ?";
    await executeQuery(query, [
      name_department,
      req.body.updated_by || 0,
      uuid,
    ]);
    res.json({ message: "Department updated successfully" });
  } catch (error) {
    console.error("Error updating department:", error);
    res.status(500).json({ error: "Failed to update department" });
  }
});

// Delete department
app.delete("/api/departments/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_department WHERE uuid_department = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Department deleted successfully" });
  } catch (error) {
    console.error("Error deleting department:", error);
    res.status(500).json({ error: "Failed to delete department" });
  }
});

// =============================================================================
// MARK:WAREHOUSE ENDPOINTS
// =============================================================================

// Get all warehouses
app.get("/api/warehouses", async (req, res) => {
  try {
    const query = `
      SELECT w.id_warehouse, w.uuid_warehouse, w.name_warehouse, w.id_department, w.created_at, w.updated_at, 
             w.created_by, w.updated_by, d.name_department, d.uuid_department
      FROM tb_warehouse w 
      LEFT JOIN tb_department d ON w.id_department = d.id_department 
      ORDER BY w.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching warehouses:", error);
    res.status(500).json({ error: "Failed to fetch warehouses" });
  }
});

// Create new warehouse
app.post("/api/warehouses", async (req, res) => {
  try {
    const { name_warehouse, id_department } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_warehouse (uuid_warehouse, name_warehouse, id_department, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      name_warehouse,
      id_department,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Warehouse created successfully", uuid });
  } catch (error) {
    console.error("Error creating warehouse:", error);
    res.status(500).json({ error: "Failed to create warehouse" });
  }
});

// Update warehouse
app.put("/api/warehouses/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name_warehouse, id_department } = req.body;
    const query =
      "UPDATE tb_warehouse SET name_warehouse = ?, id_department = ?, updated_by = ? WHERE uuid_warehouse = ?";
    await executeQuery(query, [
      name_warehouse,
      id_department,
      req.body.updated_by || 0,
      uuid,
    ]);
    res.json({ message: "Warehouse updated successfully" });
  } catch (error) {
    console.error("Error updating warehouse:", error);
    res.status(500).json({ error: "Failed to update warehouse" });
  }
});

// Delete warehouse
app.delete("/api/warehouses/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_warehouse WHERE uuid_warehouse = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Warehouse deleted successfully" });
  } catch (error) {
    console.error("Error deleting warehouse:", error);
    res.status(500).json({ error: "Failed to delete warehouse" });
  }
});

// =============================================================================
// MARK:LOCATION ENDPOINTS
// =============================================================================

// Get all locations
app.get("/api/locations", async (req, res) => {
  try {
    const query = `
      SELECT l.id_location, l.uuid_location, l.id_warehouse, l.shelf, l.tier, l.divider, l.created_at, l.updated_at,
             l.created_by, l.updated_by, w.name_warehouse, w.uuid_warehouse,
             d.name_department, d.uuid_department
      FROM tb_location l 
      LEFT JOIN tb_warehouse w ON l.id_warehouse = w.id_warehouse 
      LEFT JOIN tb_department d ON w.id_department = d.id_department
      ORDER BY l.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching locations:", error);
    res.status(500).json({ error: "Failed to fetch locations" });
  }
});

// Create new location
app.post("/api/locations", async (req, res) => {
  try {
    const { id_warehouse, shelf, tier, divider } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_location (uuid_location, id_warehouse, shelf, tier, divider, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_warehouse,
      shelf,
      tier,
      divider,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Location created successfully", uuid });
  } catch (error) {
    console.error("Error creating location:", error);
    res.status(500).json({ error: "Failed to create location" });
  }
});

// Update location
app.put("/api/locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { id_warehouse, shelf, tier, divider } = req.body;
    const query =
      "UPDATE tb_location SET id_warehouse = ?, shelf = ?, tier = ?, divider = ?, updated_by = ? WHERE uuid_location = ?";
    await executeQuery(query, [
      id_warehouse,
      shelf,
      tier,
      divider,
      req.body.updated_by || 0,
      uuid,
    ]);
    res.json({ message: "Location updated successfully" });
  } catch (error) {
    console.error("Error updating location:", error);
    res.status(500).json({ error: "Failed to update location" });
  }
});

// Delete location
app.delete("/api/locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_location WHERE uuid_location = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    console.error("Error deleting location:", error);
    res.status(500).json({ error: "Failed to delete location" });
  }
});

// =============================================================================
// MARK:LOT ENDPOINTS
// =============================================================================

// Get all lots
app.get("/api/lots", async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT id_lot, uuid_lot, name_lot, barcode_lot, created_at, updated_at, created_by, updated_by 
      FROM tb_lot 
      ORDER BY created_at DESC
    `);
    res.json(results);
  } catch (error) {
    console.error("Error fetching lots:", error);
    res.status(500).json({ error: "Failed to fetch lots" });
  }
});

// Create new lot
app.post("/api/lots", async (req, res) => {
  try {
    const { name_lot, barcode_lot } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_lot (uuid_lot, name_lot, barcode_lot, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      name_lot,
      barcode_lot,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Lot created successfully", uuid });
  } catch (error) {
    console.error("Error creating lot:", error);
    res.status(500).json({ error: "Failed to create lot" });
  }
});

// Update lot
app.put("/api/lots/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name_lot, barcode_lot } = req.body;
    const query =
      "UPDATE tb_lot SET name_lot = ?, barcode_lot = ?, updated_by = ? WHERE uuid_lot = ?";
    await executeQuery(query, [
      name_lot,
      barcode_lot,
      req.body.updated_by || 0,
      uuid,
    ]);
    res.json({ message: "Lot updated successfully" });
  } catch (error) {
    console.error("Error updating lot:", error);
    res.status(500).json({ error: "Failed to update lot" });
  }
});

// Delete lot
app.delete("/api/lots/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_lot WHERE uuid_lot = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Lot deleted successfully" });
  } catch (error) {
    console.error("Error deleting lot:", error);
    res.status(500).json({ error: "Failed to delete lot" });
  }
});

// =============================================================================
// MARK: CHEMICAL ENDPOINTS
// =============================================================================

// Get all chemicals
app.get("/api/chemicals", async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT id_chemical, uuid_chemical, name_chemical, barcode_chemical, created_at, updated_at, created_by, updated_by 
      FROM tb_chemical 
      ORDER BY created_at DESC
    `);
    res.json(results);
  } catch (error) {
    console.error("Error fetching chemicals:", error);
    res.status(500).json({ error: "Failed to fetch chemicals" });
  }
});

// Create new chemical
app.post("/api/chemicals", async (req, res) => {
  try {
    const { name_chemical, barcode_chemical } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_chemical (uuid_chemical, name_chemical, barcode_chemical, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      name_chemical,
      barcode_chemical,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Chemical created successfully", uuid });
  } catch (error) {
    console.error("Error creating chemical:", error);
    res.status(500).json({ error: "Failed to create chemical" });
  }
});

// Update chemical
app.put("/api/chemicals/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const { name_chemical, barcode_chemical } = req.body;
    const query =
      "UPDATE tb_chemical SET name_chemical = ?, barcode_chemical = ?, updated_by = ? WHERE uuid_chemical = ?";
    await executeQuery(query, [
      name_chemical,
      barcode_chemical,
      req.body.updated_by || 0,
      uuid,
    ]);
    res.json({ message: "Chemical updated successfully" });
  } catch (error) {
    console.error("Error updating chemical:", error);
    res.status(500).json({ error: "Failed to update chemical" });
  }
});

// Delete chemical
app.delete("/api/chemicals/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_chemical WHERE uuid_chemical = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Chemical deleted successfully" });
  } catch (error) {
    console.error("Error deleting chemical:", error);
    res.status(500).json({ error: "Failed to delete chemical" });
  }
});

// =============================================================================
// MARK:DETAILS INFORMATION ENDPOINTS
// =============================================================================

// Get all details information
app.get("/api/details-information", async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT id_details_information, uuid_details_information, hazard_warning, caution, properties, composition, 
             protective_requirements, precaution_first_aid, preserve, manufacturer_name, 
             manufacturer_address, manufacturer_phone, made_in, created_at, updated_at, 
             created_by, updated_by 
      FROM tb_details_information 
      ORDER BY created_at DESC
    `);
    res.json(results);
  } catch (error) {
    console.error("Error fetching details information:", error);
    res.status(500).json({ error: "Failed to fetch details information" });
  }
});

// Create new details information
app.post("/api/details-information", async (req, res) => {
  try {
    const {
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
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_details_information (uuid_details_information, hazard_warning, caution, properties, composition, 
      protective_requirements, precaution_first_aid, preserve, manufacturer_name, 
      manufacturer_address, manufacturer_phone, made_in, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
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
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Details information created successfully", uuid });
  } catch (error) {
    console.error("Error creating details information:", error);
    res.status(500).json({ error: "Failed to create details information" });
  }
});

// Update details information
app.put("/api/details-information/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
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

    const query = `
      UPDATE tb_details_information SET 
      hazard_warning = ?, caution = ?, properties = ?, composition = ?, 
      protective_requirements = ?, precaution_first_aid = ?, preserve = ?, 
      manufacturer_name = ?, manufacturer_address = ?, manufacturer_phone = ?, 
      made_in = ?, updated_by = ? 
      WHERE uuid_details_information = ?
    `;

    await executeQuery(query, [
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
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Details information updated successfully" });
  } catch (error) {
    console.error("Error updating details information:", error);
    res.status(500).json({ error: "Failed to update details information" });
  }
});

// Delete details information
app.delete("/api/details-information/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_details_information WHERE uuid_details_information = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Details information deleted successfully" });
  } catch (error) {
    console.error("Error deleting details information:", error);
    res.status(500).json({ error: "Failed to delete details information" });
  }
});

// =============================================================================
// MARK: CHEMICAL LOT LOCATION ENDPOINTS
// =============================================================================

// Get all chemical lot locations
app.get("/api/chemical-lot-locations", async (req, res) => {
  try {
    const query = `
      SELECT cll.uuid_chemical_lot_location, cll.id_chemical, cll.id_lot, cll.id_location,
             cll.quantity_chemical, cll.weight_chemical, 
             cll.unit, cll.production_date, cll.expiration_date, cll.created_at, 
             cll.updated_at, cll.created_by, cll.updated_by,
             c.name_chemical, c.uuid_chemical, c.barcode_chemical,
             l.name_lot, l.uuid_lot, l.barcode_lot,
             loc.shelf, loc.tier, loc.divider, loc.uuid_location,
             w.name_warehouse, w.uuid_warehouse,
             d.name_department, d.uuid_department
      FROM tb_chemical_lot_location cll
      LEFT JOIN tb_chemical c ON cll.id_chemical = c.id_chemical
      LEFT JOIN tb_lot l ON cll.id_lot = l.id_lot
      LEFT JOIN tb_location loc ON cll.id_location = loc.id_location
      LEFT JOIN tb_warehouse w ON loc.id_warehouse = w.id_warehouse
      LEFT JOIN tb_department d ON w.id_department = d.id_department
      ORDER BY cll.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching chemical lot locations:", error);
    res.status(500).json({ error: "Failed to fetch chemical lot locations" });
  }
});

// Create new chemical lot location
app.post("/api/chemical-lot-locations", async (req, res) => {
  try {
    const {
      id_chemical,
      id_lot,
      id_location,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_chemical_lot_location (uuid_chemical_lot_location, id_chemical, id_lot, id_location, quantity_chemical, 
      weight_chemical, unit, production_date, expiration_date, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_chemical,
      id_lot,
      id_location,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Chemical lot location created successfully", uuid });
  } catch (error) {
    console.error("Error creating chemical lot location:", error);
    res.status(500).json({ error: "Failed to create chemical lot location" });
  }
});

// Update chemical lot location
app.put("/api/chemical-lot-locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_chemical,
      id_lot,
      id_location,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
    } = req.body;

    const query = `
      UPDATE tb_chemical_lot_location SET 
      id_chemical = ?, id_lot = ?, id_location = ?, quantity_chemical = ?, 
      weight_chemical = ?, unit = ?, production_date = ?, expiration_date = ?, 
      updated_by = ? 
      WHERE uuid_chemical_lot_location = ?
    `;

    await executeQuery(query, [
      id_chemical,
      id_lot,
      id_location,
      quantity_chemical,
      weight_chemical,
      unit,
      production_date,
      expiration_date,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Chemical lot location updated successfully" });
  } catch (error) {
    console.error("Error updating chemical lot location:", error);
    res.status(500).json({ error: "Failed to update chemical lot location" });
  }
});

// Delete chemical lot location
app.delete("/api/chemical-lot-locations/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_chemical_lot_location WHERE uuid_chemical_lot_location = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Chemical lot location deleted successfully" });
  } catch (error) {
    console.error("Error deleting chemical lot location:", error);
    res.status(500).json({ error: "Failed to delete chemical lot location" });
  }
});

// =============================================================================
// MARK: MOVEMENT TICKET ENDPOINTS
// =============================================================================

// Get all movement tickets
app.get("/api/movement-tickets", async (req, res) => {
  try {
    const query = `
      SELECT mt.uuid_movement_ticket, mt.from_warehouse_id, mt.to_warehouse_id, 
             mt.type, mt.status, mt.barcode_movement, 
             mt.exported_by, mt.imported_by, mt.export_date, mt.import_date,
             mt.created_at, mt.updated_at, mt.created_by, mt.updated_by,
             fw.name_warehouse as from_warehouse_name, fw.uuid_warehouse as from_warehouse_uuid,
             tw.name_warehouse as to_warehouse_name, tw.uuid_warehouse as to_warehouse_uuid
      FROM tb_movement_ticket mt
      LEFT JOIN tb_warehouse fw ON mt.from_warehouse_id = fw.id_warehouse
      LEFT JOIN tb_warehouse tw ON mt.to_warehouse_id = tw.id_warehouse
      ORDER BY mt.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching movement tickets:", error);
    res.status(500).json({ error: "Failed to fetch movement tickets" });
  }
});

// Create new movement ticket
app.post("/api/movement-tickets", async (req, res) => {
  try {
    const {
      from_warehouse_id,
      to_warehouse_id,
      type,
      status,
      barcode_movement,
      exported_by,
      imported_by,
      export_date,
      import_date,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_movement_ticket (uuid_movement_ticket, from_warehouse_id, to_warehouse_id, type, status, barcode_movement, 
      exported_by, imported_by, export_date, import_date, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      from_warehouse_id,
      to_warehouse_id,
      type,
      status,
      barcode_movement,
      exported_by,
      imported_by,
      export_date,
      import_date,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Movement ticket created successfully", uuid });
  } catch (error) {
    console.error("Error creating movement ticket:", error);
    res.status(500).json({ error: "Failed to create movement ticket" });
  }
});

// Update movement ticket
app.put("/api/movement-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      from_warehouse_id,
      to_warehouse_id,
      type,
      status,
      barcode_movement,
      exported_by,
      imported_by,
      export_date,
      import_date,
    } = req.body;

    const query = `
      UPDATE tb_movement_ticket SET 
      from_warehouse_id = ?, to_warehouse_id = ?, type = ?, status = ?, 
      barcode_movement = ?, exported_by = ?, imported_by = ?, 
      export_date = ?, import_date = ?, updated_by = ? 
      WHERE uuid_movement_ticket = ?
    `;

    await executeQuery(query, [
      from_warehouse_id,
      to_warehouse_id,
      type,
      status,
      barcode_movement,
      exported_by,
      imported_by,
      export_date,
      import_date,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Movement ticket updated successfully" });
  } catch (error) {
    console.error("Error updating movement ticket:", error);
    res.status(500).json({ error: "Failed to update movement ticket" });
  }
});

// Delete movement ticket
app.delete("/api/movement-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_movement_ticket WHERE uuid_movement_ticket = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Movement ticket deleted successfully" });
  } catch (error) {
    console.error("Error deleting movement ticket:", error);
    res.status(500).json({ error: "Failed to delete movement ticket" });
  }
});

// =============================================================================
// MARK:REQUEST TICKET ENDPOINTS
// =============================================================================

// Get all request tickets
app.get("/api/request-tickets", async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT uuid_request_ticket, id_fastwork, request_date, request_status, 
             request_type, request_notes, created_at, updated_at, created_by, updated_by 
      FROM tb_request_ticket 
      ORDER BY created_at DESC
    `);
    res.json(results);
  } catch (error) {
    console.error("Error fetching request tickets:", error);
    res.status(500).json({ error: "Failed to fetch request tickets" });
  }
});

// Create new request ticket
app.post("/api/request-tickets", async (req, res) => {
  try {
    const {
      id_fastwork,
      request_date,
      request_status,
      request_type,
      request_notes,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_request_ticket (uuid_request_ticket, id_fastwork, request_date, request_status, 
      request_type, request_notes, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_fastwork,
      request_date,
      request_status,
      request_type,
      request_notes,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Request ticket created successfully", uuid });
  } catch (error) {
    console.error("Error creating request ticket:", error);
    res.status(500).json({ error: "Failed to create request ticket" });
  }
});

// Update request ticket
app.put("/api/request-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_fastwork,
      request_date,
      request_status,
      request_type,
      request_notes,
    } = req.body;

    const query = `
      UPDATE tb_request_ticket SET 
      id_fastwork = ?, request_date = ?, request_status = ?, 
      request_type = ?, request_notes = ?, updated_by = ? 
      WHERE uuid_request_ticket = ?
    `;

    await executeQuery(query, [
      id_fastwork,
      request_date,
      request_status,
      request_type,
      request_notes,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Request ticket updated successfully" });
  } catch (error) {
    console.error("Error updating request ticket:", error);
    res.status(500).json({ error: "Failed to update request ticket" });
  }
});

// Delete request ticket
app.delete("/api/request-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query = "DELETE FROM tb_request_ticket WHERE uuid_request_ticket = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Request ticket deleted successfully" });
  } catch (error) {
    console.error("Error deleting request ticket:", error);
    res.status(500).json({ error: "Failed to delete request ticket" });
  }
});

// =============================================================================
// MARK: MOVEMENT DETAILS ENDPOINTS
// =============================================================================

// Get all movement details
app.get("/api/movement-details", async (req, res) => {
  try {
    const query = `
      SELECT md.id_movement_details, md.uuid_movement_details, md.id_movement_ticket, md.id_chemical_lot_location,
             md.requested_quantity, md.actually_quantity, md.left_quantity, md.created_at, md.updated_at,
             md.created_by, md.updated_by,
             mt.uuid_movement_ticket, mt.type as movement_type, mt.status as movement_status,
             cll.uuid_chemical_lot_location, c.name_chemical, l.name_lot, loc.shelf, loc.tier, loc.divider,
             w.name_warehouse
      FROM tb_movement_details md
      LEFT JOIN tb_movement_ticket mt ON md.id_movement_ticket = mt.id_movement_ticket
      LEFT JOIN tb_chemical_lot_location cll ON md.id_chemical_lot_location = cll.id_chemical_lot_location
      LEFT JOIN tb_chemical c ON cll.id_chemical = c.id_chemical
      LEFT JOIN tb_lot l ON cll.id_lot = l.id_lot
      LEFT JOIN tb_location loc ON cll.id_location = loc.id_location
      LEFT JOIN tb_warehouse w ON loc.id_warehouse = w.id_warehouse
      ORDER BY md.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching movement details:", error);
    res.status(500).json({ error: "Failed to fetch movement details" });
  }
});

// Create new movement detail
app.post("/api/movement-details", async (req, res) => {
  try {
    const {
      id_movement_ticket,
      id_chemical_lot_location,
      requested_quantity,
      actually_quantity,
      left_quantity,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_movement_details (uuid_movement_details, id_movement_ticket, id_chemical_lot_location, 
      requested_quantity, actually_quantity, left_quantity, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_movement_ticket,
      id_chemical_lot_location,
      requested_quantity,
      actually_quantity,
      left_quantity,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Movement detail created successfully", uuid });
  } catch (error) {
    console.error("Error creating movement detail:", error);
    res.status(500).json({ error: "Failed to create movement detail" });
  }
});

// Update movement detail
app.put("/api/movement-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_movement_ticket,
      id_chemical_lot_location,
      requested_quantity,
      actually_quantity,
      left_quantity,
    } = req.body;

    const query = `
      UPDATE tb_movement_details SET 
      id_movement_ticket = ?, id_chemical_lot_location = ?, requested_quantity = ?, 
      actually_quantity = ?, left_quantity = ?, updated_by = ? 
      WHERE uuid_movement_details = ?
    `;

    await executeQuery(query, [
      id_movement_ticket,
      id_chemical_lot_location,
      requested_quantity,
      actually_quantity,
      left_quantity,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Movement detail updated successfully" });
  } catch (error) {
    console.error("Error updating movement detail:", error);
    res.status(500).json({ error: "Failed to update movement detail" });
  }
});

// Delete movement detail
app.delete("/api/movement-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_movement_details WHERE uuid_movement_details = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Movement detail deleted successfully" });
  } catch (error) {
    console.error("Error deleting movement detail:", error);
    res.status(500).json({ error: "Failed to delete movement detail" });
  }
});

// =============================================================================
// MARK: REQUEST DETAILS ENDPOINTS
// =============================================================================

// Get all request details
app.get("/api/request-details", async (req, res) => {
  try {
    const query = `
      SELECT rd.id_request_details, rd.uuid_request_details, rd.id_request_ticket, rd.id_chemical,
             rd.requested_quantity, rd.requested_weight, rd.created_at, rd.updated_at,
             rd.created_by, rd.updated_by,
             rt.uuid_request_ticket, rt.id_fastwork, rt.request_status, rt.request_type,
             c.uuid_chemical, c.name_chemical, c.barcode_chemical
      FROM tb_request_details rd
      LEFT JOIN tb_request_ticket rt ON rd.id_request_ticket = rt.id_request_ticket
      LEFT JOIN tb_chemical c ON rd.id_chemical = c.id_chemical
      ORDER BY rd.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching request details:", error);
    res.status(500).json({ error: "Failed to fetch request details" });
  }
});

// Create new request detail
app.post("/api/request-details", async (req, res) => {
  try {
    const {
      id_request_ticket,
      id_chemical,
      requested_quantity,
      requested_weight,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_request_details (uuid_request_details, id_request_ticket, id_chemical, 
      requested_quantity, requested_weight, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_request_ticket,
      id_chemical,
      requested_quantity,
      requested_weight,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Request detail created successfully", uuid });
  } catch (error) {
    console.error("Error creating request detail:", error);
    res.status(500).json({ error: "Failed to create request detail" });
  }
});

// Update request detail
app.put("/api/request-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_request_ticket,
      id_chemical,
      requested_quantity,
      requested_weight,
    } = req.body;

    const query = `
      UPDATE tb_request_details SET 
      id_request_ticket = ?, id_chemical = ?, requested_quantity = ?, 
      requested_weight = ?, updated_by = ? 
      WHERE uuid_request_details = ?
    `;

    await executeQuery(query, [
      id_request_ticket,
      id_chemical,
      requested_quantity,
      requested_weight,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Request detail updated successfully" });
  } catch (error) {
    console.error("Error updating request detail:", error);
    res.status(500).json({ error: "Failed to update request detail" });
  }
});

// Delete request detail
app.delete("/api/request-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_request_details WHERE uuid_request_details = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Request detail deleted successfully" });
  } catch (error) {
    console.error("Error deleting request detail:", error);
    res.status(500).json({ error: "Failed to delete request detail" });
  }
});

// =============================================================================
// MARK: LEFTOVER TICKET ENDPOINTS
// =============================================================================

// Get all leftover tickets
app.get("/api/leftover-tickets", async (req, res) => {
  try {
    const query = `
      SELECT lt.id_leftover_ticket, lt.uuid_leftover_ticket, lt.id_movement_ticket,
             lt.barcode_leftover, lt.status, lt.unprocessed_quantity, lt.unprocessed_weight,
             lt.created_date, lt.completed_date, lt.created_at, lt.updated_at,
             lt.created_by, lt.updated_by,
             mt.uuid_movement_ticket, mt.type as movement_type, mt.barcode_movement
      FROM tb_leftover_ticket lt
      LEFT JOIN tb_movement_ticket mt ON lt.id_movement_ticket = mt.id_movement_ticket
      ORDER BY lt.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching leftover tickets:", error);
    res.status(500).json({ error: "Failed to fetch leftover tickets" });
  }
});

// Create new leftover ticket
app.post("/api/leftover-tickets", async (req, res) => {
  try {
    const {
      id_movement_ticket,
      barcode_leftover,
      status,
      unprocessed_quantity,
      unprocessed_weight,
      created_date,
      completed_date,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_leftover_ticket (uuid_leftover_ticket, id_movement_ticket, barcode_leftover, 
      status, unprocessed_quantity, unprocessed_weight, created_date, completed_date, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_movement_ticket,
      barcode_leftover,
      status,
      unprocessed_quantity,
      unprocessed_weight,
      created_date,
      completed_date,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Leftover ticket created successfully", uuid });
  } catch (error) {
    console.error("Error creating leftover ticket:", error);
    res.status(500).json({ error: "Failed to create leftover ticket" });
  }
});

// Update leftover ticket
app.put("/api/leftover-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_movement_ticket,
      barcode_leftover,
      status,
      unprocessed_quantity,
      unprocessed_weight,
      created_date,
      completed_date,
    } = req.body;

    const query = `
      UPDATE tb_leftover_ticket SET 
      id_movement_ticket = ?, barcode_leftover = ?, status = ?, 
      unprocessed_quantity = ?, unprocessed_weight = ?, created_date = ?, 
      completed_date = ?, updated_by = ? 
      WHERE uuid_leftover_ticket = ?
    `;

    await executeQuery(query, [
      id_movement_ticket,
      barcode_leftover,
      status,
      unprocessed_quantity,
      unprocessed_weight,
      created_date,
      completed_date,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Leftover ticket updated successfully" });
  } catch (error) {
    console.error("Error updating leftover ticket:", error);
    res.status(500).json({ error: "Failed to update leftover ticket" });
  }
});

// Delete leftover ticket
app.delete("/api/leftover-tickets/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_leftover_ticket WHERE uuid_leftover_ticket = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Leftover ticket deleted successfully" });
  } catch (error) {
    console.error("Error deleting leftover ticket:", error);
    res.status(500).json({ error: "Failed to delete leftover ticket" });
  }
});

// =============================================================================
// MARK: LEFTOVER DETAILS ENDPOINTS
// =============================================================================

// Get all leftover details
app.get("/api/leftover-details", async (req, res) => {
  try {
    const query = `
      SELECT ld.id_leftover_details, ld.uuid_leftover_details, ld.id_leftover_ticket, ld.id_chemical_lot,
             ld.leftover_quantity, ld.leftover_weight, ld.reason_leftover,
             ld.actual_processed_quantity, ld.actual_processed_weight,
             ld.created_at, ld.updated_at, ld.created_by, ld.updated_by,
             lt.uuid_leftover_ticket, lt.barcode_leftover, lt.status as leftover_status
      FROM tb_leftover_details ld
      LEFT JOIN tb_leftover_ticket lt ON ld.id_leftover_ticket = lt.id_leftover_ticket
      ORDER BY ld.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching leftover details:", error);
    res.status(500).json({ error: "Failed to fetch leftover details" });
  }
});

// Create new leftover detail
app.post("/api/leftover-details", async (req, res) => {
  try {
    const {
      id_leftover_ticket,
      id_chemical_lot,
      leftover_quantity,
      leftover_weight,
      reason_leftover,
      actual_processed_quantity,
      actual_processed_weight,
    } = req.body;
    const uuid = require("crypto").randomUUID();
    const query = `
      INSERT INTO tb_leftover_details (uuid_leftover_details, id_leftover_ticket, id_chemical_lot, 
      leftover_quantity, leftover_weight, reason_leftover, actual_processed_quantity, 
      actual_processed_weight, created_by, updated_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await executeQuery(query, [
      uuid,
      id_leftover_ticket,
      id_chemical_lot,
      leftover_quantity,
      leftover_weight,
      reason_leftover,
      actual_processed_quantity,
      actual_processed_weight,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({ message: "Leftover detail created successfully", uuid });
  } catch (error) {
    console.error("Error creating leftover detail:", error);
    res.status(500).json({ error: "Failed to create leftover detail" });
  }
});

// Update leftover detail
app.put("/api/leftover-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const {
      id_leftover_ticket,
      id_chemical_lot,
      leftover_quantity,
      leftover_weight,
      reason_leftover,
      actual_processed_quantity,
      actual_processed_weight,
    } = req.body;

    const query = `
      UPDATE tb_leftover_details SET 
      id_leftover_ticket = ?, id_chemical_lot = ?, leftover_quantity = ?, 
      leftover_weight = ?, reason_leftover = ?, actual_processed_quantity = ?, 
      actual_processed_weight = ?, updated_by = ? 
      WHERE uuid_leftover_details = ?
    `;

    await executeQuery(query, [
      id_leftover_ticket,
      id_chemical_lot,
      leftover_quantity,
      leftover_weight,
      reason_leftover,
      actual_processed_quantity,
      actual_processed_weight,
      req.body.updated_by || 0,
      uuid,
    ]);

    res.json({ message: "Leftover detail updated successfully" });
  } catch (error) {
    console.error("Error updating leftover detail:", error);
    res.status(500).json({ error: "Failed to update leftover detail" });
  }
});

// Delete leftover detail
app.delete("/api/leftover-details/:uuid", async (req, res) => {
  try {
    const { uuid } = req.params;
    const query =
      "DELETE FROM tb_leftover_details WHERE uuid_leftover_details = ?";
    await executeQuery(query, [uuid]);
    res.json({ message: "Leftover detail deleted successfully" });
  } catch (error) {
    console.error("Error deleting leftover detail:", error);
    res.status(500).json({ error: "Failed to delete leftover detail" });
  }
});

// =============================================================================
// MARK: CHEMICAL DETAILS INFORMATION ENDPOINTS
// =============================================================================

// Get all chemical details information relationships
app.get("/api/chemical-details-information", async (req, res) => {
  try {
    const query = `
      SELECT cdi.id_chemical, cdi.id_details_information, cdi.created_at, cdi.updated_at,
             cdi.created_by, cdi.updated_by,
             c.uuid_chemical, c.name_chemical, c.barcode_chemical,
             di.uuid_details_information, di.hazard_warning, di.caution, di.properties,
             di.composition, di.protective_requirements, di.precaution_first_aid,
             di.preserve, di.manufacturer_name, di.manufacturer_address,
             di.manufacturer_phone, di.made_in
      FROM tb_chemical_details_information cdi
      LEFT JOIN tb_chemical c ON cdi.id_chemical = c.id_chemical
      LEFT JOIN tb_details_information di ON cdi.id_details_information = di.id_details_information
      ORDER BY cdi.created_at DESC
    `;
    const results = await executeQuery(query);
    res.json(results);
  } catch (error) {
    console.error("Error fetching chemical details information:", error);
    res
      .status(500)
      .json({ error: "Failed to fetch chemical details information" });
  }
});

// Create new chemical details information relationship
app.post("/api/chemical-details-information", async (req, res) => {
  try {
    const { id_chemical, id_details_information } = req.body;
    const query = `
      INSERT INTO tb_chemical_details_information (id_chemical, id_details_information, created_by, updated_by) 
      VALUES (?, ?, ?, ?)
    `;
    await executeQuery(query, [
      id_chemical,
      id_details_information,
      req.body.created_by || 0,
      req.body.updated_by || 0,
    ]);
    res.json({
      message: "Chemical details information relationship created successfully",
    });
  } catch (error) {
    console.error("Error creating chemical details information:", error);
    res
      .status(500)
      .json({ error: "Failed to create chemical details information" });
  }
});

// Delete chemical details information relationship
app.delete(
  "/api/chemical-details-information/:id_chemical/:id_details_information",
  async (req, res) => {
    try {
      const { id_chemical, id_details_information } = req.params;
      const query =
        "DELETE FROM tb_chemical_details_information WHERE id_chemical = ? AND id_details_information = ?";
      await executeQuery(query, [id_chemical, id_details_information]);
      res.json({
        message:
          "Chemical details information relationship deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting chemical details information:", error);
      res
        .status(500)
        .json({ error: "Failed to delete chemical details information" });
    }
  }
);

app.listen(process.env.PORT, () => {
  console.log(`Server is running on port ${process.env.PORT}`);
});
