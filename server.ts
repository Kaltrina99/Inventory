import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import mssql from 'mssql';

const PORT = Number(process.env.PORT) || 3000;
const CONFIG_FILE = path.join(process.cwd(), 'applet_db_config.json');
const SANDBOX_FILE = path.join(process.cwd(), 'local_sandbox_db.json');

// Interface for DB credentials
interface DbConfig {
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  password?: string;
  dialect?: 'mssql' | 'sqlite' | 'postgres' | 'mysql';
  enabled?: boolean;
}

// Initialise app
async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  // Helper: Read active DB configuration from file
  function readDbConfig(): DbConfig {
    if (fs.existsSync(CONFIG_FILE)) {
      try {
        return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
      } catch (err) {
        // Fallback
      }
    }
    return { dialect: 'mssql', enabled: false };
  }

  // Helper: Write active DB configuration to file
  function writeDbConfig(cfg: DbConfig) {
    fs.writeFileSync(CONFIG_FILE, JSON.stringify(cfg, null, 2), 'utf-8');
  }

  // Helper: Read sandbox local data
  function readSandboxData() {
    if (fs.existsSync(SANDBOX_FILE)) {
      try {
        return JSON.parse(fs.readFileSync(SANDBOX_FILE, 'utf-8'));
      } catch (e) {
        // Reset
      }
    }
    return { dresses: [], clients: [], sales: [] };
  }

  // Helper: Write sandbox local data
  function writeSandboxData(data: any) {
    fs.writeFileSync(SANDBOX_FILE, JSON.stringify(data, null, 2), 'utf-8');
  }

  // API: Get DB configuration
  app.get('/api/db/config', (req, res) => {
    const config = readDbConfig();
    // Return config with password redacted for security
    const redacted = { ...config, password: config.password ? '********' : '' };
    res.json(redacted);
  });

  // API: Save and update DB configuration
  app.post('/api/db/config', (req, res) => {
    const current = readDbConfig();
    const incoming = req.body;
    
    // Preserve password if redacted placeholder was sent
    const updated: DbConfig = {
      host: incoming.host,
      port: Number(incoming.port) || 1433,
      database: incoming.database,
      username: incoming.username,
      dialect: incoming.dialect || 'mssql',
      enabled: incoming.enabled ?? false,
    };

    if (incoming.password && incoming.password !== '********') {
      updated.password = incoming.password;
    } else {
      updated.password = current.password || '';
    }

    writeDbConfig(updated);
    res.json({ success: true, message: 'Database configuration updated successfully!' });
  });

  // API: Test SQL Server connection
  app.post('/api/db/test', async (req, res) => {
    const config = req.body;
    
    // Fallback if password was redacted
    if (config.password === '********') {
      const current = readDbConfig();
      config.password = current.password;
    }

    const host = config.host || 'localhost';
    const port = Number(config.port) || 1433;
    const database = config.database;
    const user = config.username;
    const password = config.password;

    try {
      // Configure dynamic sql pool parameters
      const sqlConfig: mssql.config = {
        server: host,
        port: port,
        database: database,
        user: user,
        password: password,
        options: {
          encrypt: true, // Use encryption for safety
          trustServerCertificate: true, // Essential for local testing / self-signed certs
          connectTimeout: 5000,
        },
      };

      // Attempt to connect
      const pool = await mssql.connect(sqlConfig);
      await pool.close();

      res.json({
        success: true,
        message: `Successfully established communication to SQL Server at ${host}:${port}!`
      });
    } catch (err: any) {
      console.error('SQL Server Connection Error:', err);
      res.json({
        success: false,
        message: err.message || 'Unknown MSSQL link failure. Check host address or port accessibility.'
      });
    }
  });

  // API: Check database availability without downloading the full catalog
  app.get('/api/db/status', async (_req, res) => {
    const config = readDbConfig();
    if (!config.enabled || !config.host) {
      return res.json({ connected: false });
    }

    let pool: mssql.ConnectionPool | undefined;
    let connected = false;
    try {
      pool = await new mssql.ConnectionPool({
        server: config.host,
        port: Number(config.port) || 1433,
        database: config.database,
        user: config.username,
        password: config.password,
        options: {
          encrypt: true,
          trustServerCertificate: true,
          connectTimeout: 5000,
        },
      }).connect();
      await pool.request().query('SELECT 1');
      connected = true;
    } catch (err) {
      console.error('SQL Server Status Check Error:', err);
    } finally {
      if (pool) {
        try {
          await pool.close();
        } catch (err) {
          console.error('SQL Server Status Pool Close Error:', err);
          connected = false;
        }
      }
    }
    if (connected) {
      return res.json({ connected: true });
    }
    res.status(503).json({ connected: false });
  });

  // API: Execute SQL Initial Migration script
  app.post('/api/db/migrate', async (req, res) => {
    const config = readDbConfig();
    if (!config.enabled || !config.host) {
      return res.status(400).json({ success: false, message: 'MSSQL connection is not configured or disabled.' });
    }

    try {
      const sqlConfig: mssql.config = {
        server: config.host,
        port: Number(config.port) || 1433,
        database: config.database,
        user: config.username,
        password: config.password,
        options: {
          encrypt: true,
          trustServerCertificate: true,
          connectTimeout: 8000,
        },
      };

      const pool = await mssql.connect(sqlConfig);

      // 1. Create Dresses Table if not exists
      await pool.request().query(`
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Dresses' AND xtype='U')
        BEGIN
          CREATE TABLE Dresses (
            id NVARCHAR(100) PRIMARY KEY,
            code NVARCHAR(100) NOT NULL,
            brand NVARCHAR(100),
            collection NVARCHAR(255),
            color NVARCHAR(100),
            colors NVARCHAR(MAX),
            image NVARCHAR(MAX),
            purchasePrice DECIMAL(18,2) DEFAULT 0,
            borderCost DECIMAL(18,2) DEFAULT 0,
            retailPrice DECIMAL(18,2) DEFAULT 0,
            wholesalePrice DECIMAL(18,2) DEFAULT 0,
            wholesaleMinQty INT DEFAULT 1,
            description NVARCHAR(MAX),
            totalStock INT DEFAULT 0,
            status NVARCHAR(50),
            isArchived BIT DEFAULT 0,
            sizes_38 INT DEFAULT 0,
            sizes_40 INT DEFAULT 0,
            sizes_42 INT DEFAULT 0,
            sizes_44 INT DEFAULT 0,
            sizes_46 INT DEFAULT 0,
            sizes_48 INT DEFAULT 0,
            sizes_50 INT DEFAULT 0,
            createdAt NVARCHAR(100)
          )
        END
      `);

      // 2. Create Clients Table if not exists
      await pool.request().query(`
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Clients' AND xtype='U')
        BEGIN
          CREATE TABLE Clients (
            id NVARCHAR(100) PRIMARY KEY,
            name NVARCHAR(255) NOT NULL,
            handle NVARCHAR(255),
            phone NVARCHAR(100),
            type NVARCHAR(50),
            company NVARCHAR(255),
            email NVARCHAR(255)
          )
        END
      `);

      // 3. Create Sales Table if not exists
      await pool.request().query(`
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Sales' AND xtype='U')
        BEGIN
          CREATE TABLE Sales (
            id NVARCHAR(100) PRIMARY KEY,
            clientId NVARCHAR(100),
            clientName NVARCHAR(255),
            clientHandle NVARCHAR(255),
            date NVARCHAR(100),
            dressId NVARCHAR(100),
            dressCode NVARCHAR(100),
            sizeSelected NVARCHAR(50),
            quantity INT DEFAULT 1,
            unitPrice DECIMAL(18,2) DEFAULT 0,
            totalPrice DECIMAL(18,2) DEFAULT 0,
            isOnlineOrder BIT DEFAULT 0,
            orderSource NVARCHAR(100),
            status NVARCHAR(100),
            items NVARCHAR(MAX)
          )
        END
      `);

      await pool.close();

      res.json({
        success: true,
        message: 'Initial Database SQL Server migrations completed! Dresses, Clients, and Sales schemas verified successfully.'
      });
    } catch (err: any) {
      console.error('SQL Migration execution failure:', err);
      res.json({
        success: false,
        message: 'Migration execution error: ' + (err.message || 'Check database access permissions.')
      });
    }
  });

  // API Core: Sync pull all listings (supports fallback to sandbox JSON or direct SQL)
  app.get('/api/sync/fetch-all', async (req, res) => {
    const config = readDbConfig();
    
    // If SQL server isn't active/enabled, fallback to fast sandbox json file
    if (!config.enabled || !config.host) {
      const data = readSandboxData();
      return res.json({ connected: false, ...data });
    }

    try {
      const sqlConfig: mssql.config = {
        server: config.host,
        port: Number(config.port) || 1433,
        database: config.database,
        user: config.username,
        password: config.password,
        options: {
          encrypt: true,
          trustServerCertificate: true,
          connectTimeout: 5000,
        },
      };

      const pool = await mssql.connect(sqlConfig);

      // Fetch Dresses
      const dressesResult = await pool.request().query('SELECT * FROM Dresses');
      const dresses = dressesResult.recordset.map(row => {
        let colorsArray = ['Gold'];
        try {
          if (row.colors) {
            colorsArray = JSON.parse(row.colors);
          }
        } catch (e) {
          // Keep default
        }
        return {
          id: row.id,
          code: row.code,
          brand: row.brand,
          collection: row.collection,
          color: row.color,
          colors: colorsArray,
          image: row.image,
          purchasePrice: Number(row.purchasePrice) || 0,
          borderCost: Number(row.borderCost) || 0,
          retailPrice: Number(row.retailPrice) || 0,
          wholesalePrice: Number(row.wholesalePrice) || 0,
          wholesaleMinQty: Number(row.wholesaleMinQty) || 1,
          description: row.description || '',
          totalStock: Number(row.totalStock) || 0,
          status: row.status || 'In Stock',
          isArchived: Boolean(row.isArchived),
          createdAt: row.createdAt,
          sizes: {
            '38': Number(row.sizes_38) || 0,
            '40': Number(row.sizes_40) || 0,
            '42': Number(row.sizes_42) || 0,
            '44': Number(row.sizes_44) || 0,
            '46': Number(row.sizes_46) || 0,
            '48': Number(row.sizes_48) || 0,
            '50': Number(row.sizes_50) || 0,
          }
        };
      });

      // Fetch Clients
      const clientsResult = await pool.request().query('SELECT * FROM Clients');
      const clients = clientsResult.recordset.map(row => ({
        id: row.id,
        name: row.name,
        handle: row.handle || '',
        phone: row.phone || '',
        type: row.type || 'individual',
        company: row.company || '',
        email: row.email || '',
      }));

      // Fetch Sales
      const salesResult = await pool.request().query('SELECT * FROM Sales');
      const sales = salesResult.recordset.map(row => {
        let itemsArray = undefined;
        try {
          if (row.items) {
            itemsArray = JSON.parse(row.items);
          }
        } catch (e) {
          // Fail silent
        }
        return {
          id: row.id,
          clientId: row.clientId,
          clientName: row.clientName,
          clientHandle: row.clientHandle || '',
          date: row.date,
          dressId: row.dressId || '',
          dressCode: row.dressCode || '',
          sizeSelected: row.sizeSelected || '40',
          quantity: Number(row.quantity) || 1,
          unitPrice: Number(row.unitPrice) || 0,
          totalPrice: Number(row.totalPrice) || 0,
          isOnlineOrder: Boolean(row.isOnlineOrder),
          orderSource: row.orderSource || 'In-Store',
          status: row.status || 'Completed',
          items: itemsArray
        };
      });

      await pool.close();

      res.json({ connected: true, dresses, clients, sales });
    } catch (err: any) {
      console.error('SQL Server Fetch Data Error:', err.message);
      // Fail back to local sandbox gracefully with message
      const data = readSandboxData();
      res.json({
        connected: false,
        error: `SQL server communication fault: ${err.message}. Showing local cache data instead.`,
        ...data
      });
    }
  });

  // API Core: Sync batch save all (used when items are modified on UX)
  app.post('/api/sync/save-all', async (req, res) => {
    const { dresses, clients, sales } = req.body || {};
    if (!Array.isArray(dresses) || !Array.isArray(clients) || !Array.isArray(sales)) {
      return res.status(400).json({
        connected: false,
        success: false,
        message: 'Dresses, clients, and sales must all be arrays.',
      });
    }

    const config = readDbConfig();

    // Save to our Local Sandbox JSON always as backup
    writeSandboxData({ dresses, clients, sales });

    if (!config.enabled || !config.host) {
      return res.json({ connected: false, success: true, message: 'Saved successfully to local sandbox.' });
    }

    try {
      const sqlConfig: mssql.config = {
        server: config.host,
        port: Number(config.port) || 1433,
        database: config.database,
        user: config.username,
        password: config.password,
        options: {
          encrypt: true,
          trustServerCertificate: true,
          connectTimeout: 5000,
        },
      };

      const pool = await mssql.connect(sqlConfig);
      const transaction = new mssql.Transaction(pool);
      try {
        await transaction.begin();
        // Keep the existing records intact unless the complete replacement succeeds.
        await new mssql.Request(transaction).query('DELETE FROM Sales');
        await new mssql.Request(transaction).query('DELETE FROM Clients');
        await new mssql.Request(transaction).query('DELETE FROM Dresses');

        for (const d of dresses) {
          const sizesStr = d.sizes || {};
          await new mssql.Request(transaction)
            .input('id', mssql.NVarChar, d.id)
            .input('code', mssql.NVarChar, d.code || '')
            .input('brand', mssql.NVarChar, d.brand || '')
            .input('collection', mssql.NVarChar, d.collection || '')
            .input('color', mssql.NVarChar, d.color || '')
            .input('colors', mssql.NVarChar(mssql.MAX), JSON.stringify(d.colors || []))
            .input('image', mssql.NVarChar(mssql.MAX), d.image || '')
            .input('purchasePrice', mssql.Decimal, d.purchasePrice || 0)
            .input('borderCost', mssql.Decimal, d.borderCost || 0)
            .input('retailPrice', mssql.Decimal, d.retailPrice || 0)
            .input('wholesalePrice', mssql.Decimal, d.wholesalePrice || 0)
            .input('wholesaleMinQty', mssql.Int, d.wholesaleMinQty || 1)
            .input('description', mssql.NVarChar(mssql.MAX), d.description || '')
            .input('totalStock', mssql.Int, d.totalStock || 0)
            .input('status', mssql.NVarChar, d.status || 'In Stock')
            .input('isArchived', mssql.Bit, d.isArchived ? 1 : 0)
            .input('s38', mssql.Int, Number(sizesStr['38']) || 0)
            .input('s40', mssql.Int, Number(sizesStr['40']) || 0)
            .input('s42', mssql.Int, Number(sizesStr['42']) || 0)
            .input('s44', mssql.Int, Number(sizesStr['44']) || 0)
            .input('s46', mssql.Int, Number(sizesStr['46']) || 0)
            .input('s48', mssql.Int, Number(sizesStr['48']) || 0)
            .input('s50', mssql.Int, Number(sizesStr['50']) || 0)
            .input('createdAt', mssql.NVarChar, d.createdAt || '')
            .query(`
              INSERT INTO Dresses (
                id, code, brand, collection, color, colors, image, purchasePrice, borderCost,
                retailPrice, wholesalePrice, wholesaleMinQty, description, totalStock, status, isArchived,
                sizes_38, sizes_40, sizes_42, sizes_44, sizes_46, sizes_48, sizes_50, createdAt
              ) VALUES (
                @id, @code, @brand, @collection, @color, @colors, @image, @purchasePrice, @borderCost,
                @retailPrice, @wholesalePrice, @wholesaleMinQty, @description, @totalStock, @status, @isArchived,
                @s38, @s40, @s42, @s44, @s46, @s48, @s50, @createdAt
              )
            `);
        }

        for (const c of clients) {
          await new mssql.Request(transaction)
            .input('id', mssql.NVarChar, c.id)
            .input('name', mssql.NVarChar, c.name || '')
            .input('handle', mssql.NVarChar, c.handle || '')
            .input('phone', mssql.NVarChar, c.phone || '')
            .input('type', mssql.NVarChar, c.type || 'individual')
            .input('company', mssql.NVarChar, c.company || '')
            .input('email', mssql.NVarChar, c.email || '')
            .query(`
              INSERT INTO Clients (id, name, handle, phone, type, company, email)
              VALUES (@id, @name, @handle, @phone, @type, @company, @email)
            `);
        }

        for (const s of sales) {
          await new mssql.Request(transaction)
            .input('id', mssql.NVarChar, s.id)
            .input('clientId', mssql.NVarChar, s.clientId || '')
            .input('clientName', mssql.NVarChar, s.clientName || '')
            .input('clientHandle', mssql.NVarChar, s.clientHandle || '')
            .input('date', mssql.NVarChar, s.date || '')
            .input('dressId', mssql.NVarChar, s.dressId || '')
            .input('dressCode', mssql.NVarChar, s.dressCode || '')
            .input('sizeSelected', mssql.NVarChar, s.sizeSelected || '40')
            .input('quantity', mssql.Int, s.quantity || 1)
            .input('unitPrice', mssql.Decimal, s.unitPrice || s.totalPrice || 0)
            .input('totalPrice', mssql.Decimal, s.totalPrice || 0)
            .input('isOnlineOrder', mssql.Bit, s.isOnlineOrder ? 1 : 0)
            .input('orderSource', mssql.NVarChar, s.orderSource || 'In-Store')
            .input('status', mssql.NVarChar, s.status || 'Completed')
            .input('items', mssql.NVarChar(mssql.MAX), JSON.stringify(s.items || []))
            .query(`
              INSERT INTO Sales (
                id, clientId, clientName, clientHandle, date, dressId, dressCode, sizeSelected,
                quantity, unitPrice, totalPrice, isOnlineOrder, orderSource, status, items
              ) VALUES (
                @id, @clientId, @clientName, @clientHandle, @date, @dressId, @dressCode, @sizeSelected,
                @quantity, @unitPrice, @totalPrice, @isOnlineOrder, @orderSource, @status, @items
              )
            `);
        }

        await transaction.commit();
      } catch (err) {
        try {
          await transaction.rollback();
        } catch (rollbackError) {
          console.error('SQL Sync Rollback Failure:', rollbackError);
        }
        throw err;
      } finally {
        try {
          await pool.close();
        } catch (closeError) {
          console.error('SQL Sync Pool Close Failure:', closeError);
        }
      }

      res.json({ connected: true, success: true, message: 'All luxury catalog records synced successfully to active SQL Server Database!' });
    } catch (err: any) {
      console.error('SQL Sync Save Failure:', err);
      res.status(500).json({ connected: false, message: 'Failed to write record sets directly to MSSQL: ' + err.message });
    }
  });

  // Vite integration middleware & Asset handling for full-stack
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Bespoke Full-Stack Server starting on http://localhost:${PORT}`);
  });
}

startServer();
