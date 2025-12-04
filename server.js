const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const pool = require("./backend/db");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname)); // Serve static files from root
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage: storage });

// API Routes

// GET /api/tipos-documento
app.get("/api/tipos-documento", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM tipos_documento");
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener tipos de documento" });
  }
});

// GET /api/programas
app.get("/api/programas", async (req, res) => {
  try {
    const [rows] = await pool.query(`
            SELECT p.id, p.nombre, u.nombre as unidad_nombre 
            FROM programas_academicos p
            JOIN unidades_academicas u ON p.unidad_id = u.id
            ORDER BY u.id, p.nombre
        `);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener programas" });
  }
});

// GET /api/egresados - Get all egresados with filters and pagination
app.get("/api/egresados", async (req, res) => {
  try {
    const {
      search,
      programa,
      unidad,
      pais,
      ciudad,
      page = 1,
      limit = 12,
    } = req.query;

    let query = `
            SELECT DISTINCT e.*, td.abreviatura as tipo_doc_abreviatura
            FROM egresados e
            JOIN tipos_documento td ON e.tipo_documento_id = td.id
            LEFT JOIN egresados_programas ep ON e.id = ep.egresado_id
            LEFT JOIN programas_academicos p ON ep.programa_id = p.id
            LEFT JOIN unidades_academicas u ON p.unidad_id = u.id
            WHERE 1=1
        `;

    const params = [];

    if (search) {
      query += ` AND (e.nombre_completo LIKE ? OR e.profesion_actual LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }

    if (programa) {
      query += ` AND p.nombre = ?`;
      params.push(programa);
    }

    if (unidad) {
      query += ` AND u.nombre = ?`;
      params.push(unidad);
    }

    if (pais) {
      query += ` AND e.pais_residencia = ?`;
      params.push(pais);
    }

    if (ciudad) {
      query += ` AND e.ciudad_residencia = ?`;
      params.push(ciudad);
    }

    query += ` ORDER BY e.created_at DESC`;

    // Get total count
    const countQuery = query.replace(
      /SELECT DISTINCT e\.\*, td\.abreviatura as tipo_doc_abreviatura/,
      "SELECT COUNT(DISTINCT e.id) as total"
    );
    const [countResult] = await pool.query(countQuery, params);
    const total = countResult[0].total;

    // Add pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);

    const [rows] = await pool.query(query, params);

    // Fetch cycles and programs for each egresado
    for (let egresado of rows) {
      // Ciclos
      const [cicloRows] = await pool.query(
        `
                SELECT c.nombre 
                FROM egresados_ciclos ec
                JOIN ciclos_formacion c ON ec.ciclo_id = c.id
                WHERE ec.egresado_id = ?
            `,
        [egresado.id]
      );
      egresado.ciclos_realizados = cicloRows.map((r) => r.nombre);

      // Programas
      const [progRows] = await pool.query(
        `
                SELECT p.nombre 
                FROM egresados_programas ep
                JOIN programas_academicos p ON ep.programa_id = p.id
                WHERE ep.egresado_id = ?
            `,
        [egresado.id]
      );
      egresado.programas = progRows.map((r) => r.nombre);

      // Emprendimientos (Productos y Servicios)
      const [prodRows] = await pool.query(
        "SELECT * FROM productos WHERE egresado_id = ?",
        [egresado.id]
      );
      const [servRows] = await pool.query(
        "SELECT * FROM servicios WHERE egresado_id = ?",
        [egresado.id]
      );

      egresado.emprendimientos = [
        ...prodRows.map((p) => ({ ...p, tipo: "Producto" })),
        ...servRows.map((s) => ({ ...s, tipo: "Servicio" })),
      ];
    }

    res.json({
      data: rows,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener egresados" });
  }
});

const nodemailer = require("nodemailer");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// POST /api/forgot-password
app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;
  try {
    const [users] = await pool.query(
      "SELECT * FROM egresados WHERE email = ?",
      [email]
    );
    if (users.length === 0) {
      // Security: Don't reveal if email exists
      return res.json({
        message: "Si el correo existe, se ha enviado un enlace.",
      });
    }

    const user = users[0];
    const token = crypto.randomBytes(20).toString("hex");
    const expires = new Date(Date.now() + 3600000); // 1 hour

    await pool.query(
      "UPDATE egresados SET reset_token = ?, reset_token_expires = ? WHERE id = ?",
      [token, expires, user.id]
    );

    const resetLink = `http://localhost:3000/reset-password.html?token=${token}`;

    // Mock Email Sending (Log to console)
    console.log(`[EMAIL] To: ${email}`);
    console.log(`[EMAIL] Subject: Recuperación de contraseña`);
    console.log(
      `[EMAIL] Body: Para restablecer tu contraseña, haz clic aquí: ${resetLink}`
    );

    // In production, use transporter.sendMail(...)

    res.json({ message: "Si el correo existe, se ha enviado un enlace." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// POST /api/reset-password
app.post("/api/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;
  try {
    const [users] = await pool.query(
      "SELECT * FROM egresados WHERE reset_token = ? AND reset_token_expires > NOW()",
      [token]
    );

    if (users.length === 0) {
      return res.status(400).json({ error: "Token inválido o expirado" });
    }

    const user = users[0];
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      "UPDATE egresados SET password = ?, reset_token = NULL, reset_token_expires = NULL WHERE id = ?",
      [hashedPassword, user.id]
    );

    res.json({ message: "Contraseña actualizada correctamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al restablecer contraseña" });
  }
});

// Secret key for JWT (should be in .env)
const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// Email Transporter (Mock or Real)
const transporter = nodemailer.createTransport({
  service: "gmail", // Or your service
  auth: {
    user: process.env.EMAIL_USER || "test@example.com",
    pass: process.env.EMAIL_PASS || "password",
  },
});

// Helper: Generate Random Password
function generatePassword() {
  const chars =
    "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
  let password = "";
  for (let i = 0; i < 10; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

// Middleware: Authenticate Token
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

// POST /api/register - Register new egresado
app.post(
  "/api/register",
  upload.fields([
    { name: "foto_perfil", maxCount: 1 },
    { name: "fotos_emprendimiento", maxCount: 4 },
  ]),
  async (req, res) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        nombre_completo,
        tipo_documento_id,
        documento_identidad,
        fecha_grado,
        trabaja_actualmente,
        tipo_profesion,
        profesion_actual,
        telefono,
        email,
        redes_sociales,
        destacado_por,
        ciclos_seleccionados,
        programas_seleccionados,
        pais_residencia,
        ciudad_residencia,

        tiene_emprendimiento,
        tipo_emprendimiento,
        nombre_emprendimiento,
        descripcion_emprendimiento,
        descripciones_fotos, // JSON string of array
      } = req.body;

      const foto_perfil = req.files["foto_perfil"]
        ? req.files["foto_perfil"][0].path
        : null;
      const fotos_emprendimiento = req.files["fotos_emprendimiento"] || [];

      // Generate and Hash Password
      const plainPassword = generatePassword();
      const hashedPassword = await bcrypt.hash(plainPassword, 10);

      // Insert Egresado
      const [result] = await connection.query(
        `
            INSERT INTO egresados (
                nombre_completo, tipo_documento_id, documento_identidad, foto_perfil,
                fecha_grado, trabaja_actualmente, tipo_profesion,
                profesion_actual, telefono, email, redes_sociales, destacado_por, 
                pais_residencia, ciudad_residencia, password
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        [
          nombre_completo,
          tipo_documento_id,
          documento_identidad,
          foto_perfil,
          fecha_grado,
          trabaja_actualmente === "true",
          trabaja_actualmente === "true" ? tipo_profesion : null,
          trabaja_actualmente === "true" ? profesion_actual : null,
          telefono,
          email,
          redes_sociales,
          destacado_por,
          pais_residencia,
          ciudad_residencia,
          hashedPassword,
        ]
      );

      const egresadoId = result.insertId;

      // Insert Cycles (Many-to-Many)
      if (ciclos_seleccionados) {
        const ciclosArray = JSON.parse(ciclos_seleccionados);
        for (const cicloName of ciclosArray) {
          const [cRows] = await connection.query(
            "SELECT id FROM ciclos_formacion WHERE nombre = ?",
            [cicloName]
          );
          if (cRows.length > 0) {
            await connection.query(
              "INSERT INTO egresados_ciclos (egresado_id, ciclo_id) VALUES (?, ?)",
              [egresadoId, cRows[0].id]
            );
          }
        }
      }

      // Insert Programs (Many-to-Many)
      if (programas_seleccionados) {
        const programasArray = JSON.parse(programas_seleccionados);
        for (const progName of programasArray) {
          const [pRows] = await connection.query(
            "SELECT id FROM programas_academicos WHERE nombre = ?",
            [progName]
          );
          if (pRows.length > 0) {
            await connection.query(
              "INSERT INTO egresados_programas (egresado_id, programa_id) VALUES (?, ?)",
              [egresadoId, pRows[0].id]
            );
          }
        }
      }

      // Insert Entrepreneurship
      if (tiene_emprendimiento === "true") {
        const fotosData = [];
        const descripciones = descripciones_fotos
          ? JSON.parse(descripciones_fotos)
          : [];

        fotos_emprendimiento.forEach((file, index) => {
          fotosData.push({
            url: file.path,
            descripcion: descripciones[index] || "",
          });
        });

        const table =
          tipo_emprendimiento === "Producto" ? "productos" : "servicios";
        // Validate table name to prevent SQL injection (though 'tipo_emprendimiento' should be controlled)
        if (["productos", "servicios"].includes(table)) {
          await connection.query(
            `INSERT INTO ${table} (egresado_id, nombre, descripcion, fotos) VALUES (?, ?, ?, ?)`,
            [
              egresadoId,
              nombre_emprendimiento,
              descripcion_emprendimiento,
              JSON.stringify(fotosData),
            ]
          );
        }
      }

      await connection.commit();

      // Send Email (Log for now)
      console.log(`
    =========================================
    NUEVO EGRESADO REGISTRADO: ${nombre_completo}
    EMAIL: ${email}
    (Contraseña enviada por correo)
    =========================================
    `);

      // Send Email
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Bienvenido a la Comunidad de Egresados INTEP",
        text: `Estimado Egresado ${nombre_completo},\n\nCon tu correo electrónico generamos la siguiente contraseña: ${plainPassword}\n\nPuedes ingresar a Nuestra Comunidad de Egresados INTEP ingresando tu correo electrónico y la contraseña que te hemos suministrado.`,
      };

      try {
        await transporter.sendMail(mailOptions);
        console.log("Email sent successfully to " + email);
      } catch (emailError) {
        console.error("Error sending email:", emailError);
        // Don't fail registration if email fails, but log it
      }

      res.json({ message: "Registro exitoso", id: egresadoId });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res
        .status(500)
        .json({ error: "Error al registrar egresado: " + error.message });
    } finally {
      connection.release();
    }
  }
);

// POST /api/login
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  console.log(`Login attempt for: ${email}`);
  try {
    const [rows] = await pool.query("SELECT * FROM egresados WHERE email = ?", [
      email,
    ]);
    if (rows.length === 0) {
      console.log("User not found");
      return res.status(400).json({ error: "Usuario no encontrado" });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    console.log(`Password match: ${match}`);

    if (match) {
      const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
      res.json({
        token,
        user: { id: user.id, nombre: user.nombre_completo, email: user.email },
      });
    } else {
      res.status(401).json({ error: "Contraseña incorrecta" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Error en el servidor" });
  }
});

// GET /api/profile
app.get("/api/profile", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM egresados WHERE id = ?", [
      req.user.id,
    ]);
    if (rows.length === 0) return res.sendStatus(404);
    const user = rows[0];
    delete user.password; // Don't send password
    res.json(user);
  } catch (error) {
    res.sendStatus(500);
  }
});

// PUT /api/profile/update
app.put(
  "/api/profile/update",
  authenticateToken,
  upload.single("foto_perfil"),
  async (req, res) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        nombre_completo,
        tipo_documento_id,
        documento_identidad,
        fecha_grado,
        trabaja_actualmente,
        tipo_profesion,
        profesion_actual,
        telefono,
        email,
        redes_sociales,
        destacado_por,
        ciclos_seleccionados,
        programas_seleccionados,
        pais_residencia,
        ciudad_residencia,
      } = req.body;

      let updateQuery = `
            UPDATE egresados SET 
                nombre_completo = ?, 
                tipo_documento_id = ?, 
                documento_identidad = ?, 
                fecha_grado = ?, 
                trabaja_actualmente = ?, 
                tipo_profesion = ?, 
                profesion_actual = ?, 
                telefono = ?, 
                email = ?, 
                redes_sociales = ?, 
                destacado_por = ?,
                pais_residencia = ?,
                ciudad_residencia = ?
        `;
      const params = [
        nombre_completo,
        tipo_documento_id,
        documento_identidad,
        fecha_grado,
        trabaja_actualmente === "true",
        trabaja_actualmente === "true" ? tipo_profesion : null,
        trabaja_actualmente === "true" ? profesion_actual : null,
        telefono,
        email,
        redes_sociales,
        destacado_por,
        pais_residencia,
        ciudad_residencia,
      ];

      if (req.file) {
        updateQuery += `, foto_perfil = ?`;
        params.push(req.file.path);
      }

      updateQuery += ` WHERE id = ?`;
      params.push(req.user.id);

      await connection.query(updateQuery, params);

      // Update Cycles
      if (ciclos_seleccionados) {
        await connection.query(
          "DELETE FROM egresados_ciclos WHERE egresado_id = ?",
          [req.user.id]
        );
        const ciclosArray = JSON.parse(ciclos_seleccionados);
        for (const cicloName of ciclosArray) {
          const [cRows] = await connection.query(
            "SELECT id FROM ciclos_formacion WHERE nombre = ?",
            [cicloName]
          );
          if (cRows.length > 0) {
            await connection.query(
              "INSERT INTO egresados_ciclos (egresado_id, ciclo_id) VALUES (?, ?)",
              [req.user.id, cRows[0].id]
            );
          }
        }
      }

      // Update Programs
      if (programas_seleccionados) {
        await connection.query(
          "DELETE FROM egresados_programas WHERE egresado_id = ?",
          [req.user.id]
        );
        const programasArray = JSON.parse(programas_seleccionados);
        for (const progName of programasArray) {
          const [pRows] = await connection.query(
            "SELECT id FROM programas_academicos WHERE nombre = ?",
            [progName]
          );
          if (pRows.length > 0) {
            await connection.query(
              "INSERT INTO egresados_programas (egresado_id, programa_id) VALUES (?, ?)",
              [req.user.id, pRows[0].id]
            );
          }
        }
      }

      await connection.commit();
      res.json({ message: "Perfil actualizado correctamente" });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res.status(500).json({ error: "Error al actualizar perfil" });
    } finally {
      connection.release();
    }
  }
);

// POST /api/entrepreneurships
app.post(
  "/api/entrepreneurships",
  authenticateToken,
  upload.array("fotos_emprendimiento", 4),
  async (req, res) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        tipo_emprendimiento,
        nombre_emprendimiento,
        descripcion_emprendimiento,
        descripciones_fotos,
      } = req.body;

      const fotosData = [];
      const descripciones = descripciones_fotos
        ? JSON.parse(descripciones_fotos)
        : [];

      if (req.files) {
        req.files.forEach((file, index) => {
          fotosData.push({
            url: file.path,
            descripcion: descripciones[index] || "",
          });
        });
      }

      const table =
        tipo_emprendimiento === "Producto" ? "productos" : "servicios";
      if (["productos", "servicios"].includes(table)) {
        await connection.query(
          `INSERT INTO ${table} (egresado_id, nombre, descripcion, fotos) VALUES (?, ?, ?, ?)`,
          [
            req.user.id,
            nombre_emprendimiento,
            descripcion_emprendimiento,
            JSON.stringify(fotosData),
          ]
        );
      } else {
        throw new Error("Tipo de emprendimiento inválido");
      }

      await connection.commit();
      res.json({ message: "Emprendimiento agregado exitosamente" });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res.status(500).json({ error: "Error al agregar emprendimiento" });
    } finally {
      connection.release();
    }
  }
);

// POST /api/change-password
app.post("/api/change-password", authenticateToken, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  try {
    const [rows] = await pool.query("SELECT * FROM egresados WHERE id = ?", [
      req.user.id,
    ]);
    const user = rows[0];

    if (await bcrypt.compare(oldPassword, user.password)) {
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await pool.query("UPDATE egresados SET password = ? WHERE id = ?", [
        hashedPassword,
        req.user.id,
      ]);
      res.json({ message: "Contraseña actualizada exitosamente" });
    } else {
      res.status(400).json({ error: "La contraseña actual es incorrecta" });
    }
  } catch (error) {
    res.status(500).json({ error: "Error al cambiar contraseña" });
  }
});

// GET /api/productos-servicios - Get all with filters and pagination
app.get("/api/productos-servicios", async (req, res) => {
  try {
    const {
      search,
      tipo,
      egresado,
      unidad,
      programa,
      page = 1,
      limit = 9,
    } = req.query;

    const buildQuery = (table, typeName) => {
      let query = `
            SELECT DISTINCT t.*, '${typeName}' as tipo, e.nombre_completo, e.telefono, e.email, e.foto_perfil as foto_egresado
            FROM ${table} t
            JOIN egresados e ON t.egresado_id = e.id
            LEFT JOIN egresados_programas ep ON e.id = ep.egresado_id
            LEFT JOIN programas_academicos p ON ep.programa_id = p.id
            LEFT JOIN unidades_academicas u ON p.unidad_id = u.id
            WHERE 1=1
        `;
      const params = [];

      if (search) {
        query += ` AND (t.nombre LIKE ? OR t.descripcion LIKE ? OR e.telefono LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      if (egresado) {
        query += ` AND e.nombre_completo LIKE ?`;
        params.push(`%${egresado}%`);
      }

      if (unidad) {
        query += ` AND u.nombre = ?`;
        params.push(unidad);
      }

      if (programa) {
        query += ` AND p.nombre = ?`;
        params.push(programa);
      }

      return { query, params };
    };

    let productos = [];
    let servicios = [];

    if (!tipo || tipo === "Producto") {
      const { query, params } = buildQuery("productos", "Producto");
      const [rows] = await pool.query(query, params);
      productos = rows;
    }

    if (!tipo || tipo === "Servicio") {
      const { query, params } = buildQuery("servicios", "Servicio");
      const [rows] = await pool.query(query, params);
      servicios = rows;
    }

    // Combine and sort
    const allItemsMap = new Map();
    [...productos, ...servicios].forEach((item) => {
      allItemsMap.set(`${item.tipo}-${item.id}`, item);
    });

    const allItems = Array.from(allItemsMap.values()).sort(
      (a, b) => b.created_at - a.created_at
    );

    // Apply pagination
    const total = allItems.length;
    const startIndex = (parseInt(page) - 1) * parseInt(limit);
    const endIndex = startIndex + parseInt(limit);
    const paginatedItems = allItems.slice(startIndex, endIndex);

    res.json({
      data: paginatedItems,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener productos y servicios" });
  }
});

// GET /api/blogs - Public feed with pagination
app.get("/api/blogs", async (req, res) => {
  try {
    const { page = 1, limit = 9 } = req.query;

    // Get total count
    const [countResult] = await pool.query(
      "SELECT COUNT(*) as total FROM blogs"
    );
    const total = countResult[0].total;

    // Get paginated results
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const [rows] = await pool.query(
      `
      SELECT b.*, e.nombre_completo, e.foto_perfil 
      FROM blogs b
      JOIN egresados e ON b.egresado_id = e.id
      ORDER BY b.created_at DESC
      LIMIT ? OFFSET ?
    `,
      [parseInt(limit), offset]
    );

    res.json({
      data: rows,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener blogs" });
  }
});

// GET /api/my-blogs - User specific
app.get("/api/my-blogs", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM blogs WHERE egresado_id = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener mis blogs" });
  }
});

// POST /api/blogs - Create new blog
app.post(
  "/api/blogs",
  authenticateToken,
  upload.single("imagen"),
  async (req, res) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const { titulo, contenido, categoria } = req.body;
      const imagen_url = req.file ? req.file.path : null;

      await connection.query(
        "INSERT INTO blogs (titulo, contenido, imagen_url, categoria, egresado_id) VALUES (?, ?, ?, ?, ?)",
        [titulo, contenido, imagen_url, categoria, req.user.id]
      );

      await connection.commit();
      res.json({ message: "Blog publicado exitosamente" });
    } catch (error) {
      await connection.rollback();
      console.error(error);
      res.status(500).json({ error: "Error al publicar blog" });
    } finally {
      connection.release();
    }
  }
);

// PUT /api/blogs/:id - Update existing blog
app.put(
  "/api/blogs/:id",
  authenticateToken,
  upload.single("imagen"),
  async (req, res) => {
    try {
      const blogId = req.params.id;
      const { titulo, contenido, categoria } = req.body;

      // Check if blog exists and belongs to user
      const [existing] = await pool.query("SELECT * FROM blogs WHERE id = ?", [
        blogId,
      ]);

      if (existing.length === 0) {
        return res.status(404).json({ error: "Blog no encontrado" });
      }

      if (existing[0].egresado_id !== req.user.id) {
        return res
          .status(403)
          .json({ error: "No tienes permiso para editar este blog" });
      }

      // Update image only if new one is uploaded
      const imagen_url = req.file ? req.file.path : existing[0].imagen_url;

      await pool.query(
        "UPDATE blogs SET titulo = ?, contenido = ?, imagen_url = ?, categoria = ? WHERE id = ?",
        [titulo, contenido, imagen_url, categoria, blogId]
      );

      res.json({ message: "Blog actualizado exitosamente", id: blogId });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al actualizar el blog" });
    }
  }
);

// GET /api/blogs/:id - Get single blog by ID
app.get("/api/blogs/:id", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT b.*, e.nombre_completo, e.foto_perfil,
             (SELECT GROUP_CONCAT(p.nombre SEPARATOR ', ') 
              FROM egresados_programas ep 
              JOIN programas_academicos p ON ep.programa_id = p.id 
              WHERE ep.egresado_id = e.id) as programas_formacion
      FROM blogs b
      JOIN egresados e ON b.egresado_id = e.id
      WHERE b.id = ?
    `,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Blog no encontrado" });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener el blog" });
  }
});

// GET /api/blogs/:id/comments - Get comments for a blog
app.get("/api/blogs/:id/comments", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT c.*, e.nombre_completo, e.foto_perfil 
      FROM comentarios c
      JOIN egresados e ON c.egresado_id = e.id
      WHERE c.blog_id = ?
      ORDER BY c.created_at DESC
    `,
      [req.params.id]
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al obtener comentarios" });
  }
});

// POST /api/blogs/:id/comments - Add a comment
app.post("/api/blogs/:id/comments", authenticateToken, async (req, res) => {
  try {
    const { contenido } = req.body;
    const blogId = req.params.id;
    const egresadoId = req.user.id;

    if (!contenido) {
      return res
        .status(400)
        .json({ error: "El comentario no puede estar vacío" });
    }

    await pool.query(
      "INSERT INTO comentarios (blog_id, egresado_id, contenido) VALUES (?, ?, ?)",
      [blogId, egresadoId, contenido]
    );

    res.json({ message: "Comentario agregado exitosamente" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al agregar comentario" });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
