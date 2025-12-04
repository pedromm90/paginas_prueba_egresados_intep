const pool = require("./db");

const ciclos = [
  "Técnico",
  "Tecnólogo",
  "Profesional Universitario",
  "Especialización Universitaria",
];

const unidades = [
  "Unidad de Sistemas y Electricidad (USE)",
  "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
  "Unidad de Administración y Contaduría",
  "Otros: Programas que ya no forman parte de la institución",
];

const tiposDocumento = [
  { nombre: "CÉDULA DE CIUDADANÍA", abreviatura: "CC" },
  { nombre: "TARJETA DE IDENTIDAD", abreviatura: "TI" },
  { nombre: "CÉDULA DE EXTRANJERÍA", abreviatura: "CE" },
  { nombre: "PASAPORTE", abreviatura: "PP" },
];

const programas = [
  // USE
  {
    nombre: "Técnica Profesional en Soporte de Sistemas Informáticos y Redes",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Sistemas e Informática",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Ingeniería de Sistemas",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Producción Gráfica",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Expresión Gráfica y Digital",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Técnico",
  },
  {
    nombre: "Tecnología en Administración de Entornos Web",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión de Sistemas Informáticos",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Producción de Animación Digital",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Animación Digital",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Administración de Sistemas Informáticos",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Ingeniería Informática",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Profesional en Diseño Visual Digital",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Especialización en Big Data y Analítica de Datos",
    unidad: "Unidad de Sistemas y Electricidad (USE)",
    ciclo: "Especialización Universitaria",
  },

  // UCAYA
  {
    nombre: "Técnico Profesional en Producción Agropecuaria",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Procesos Agroindustriales",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre:
      "Técnica Profesional en Procesos Agroindustriales Sede Buenavista, Quindío",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Promotoría Ambiental",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Producción Agrícola",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Técnicas Agropecuarias",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Manejo y Extensión Ambiental",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Producción de Semillas",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Administración Agropecuaria Sostenible",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Técnico",
  },
  {
    nombre: "Tecnología en Producción y Gestión Agropecuaria",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Agroindustrial",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Agroindustrial Sede Buenavista, Quindío",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Ambiental",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión de la Producción Agrícola",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Administración Agropecuaria",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Profesional en Agroindustria",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Administración Ambiental",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Especialización en Agricultura Biológica",
    unidad: "Unidad de Ciencias Ambientales y Agropecuarias (UCAYA)",
    ciclo: "Especialización Universitaria",
  },

  // Administración y Contaduría
  {
    nombre: "Técnico Profesional en Contabilidad y Costos",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Contabilidad y Costos – El Dovio, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Contabilidad y Costos – Cali, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Procesos Administrativos",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Administración de Empresas",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Servicios Turísticos y Hoteleros",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Secretariado Ejecutivo Sistematizado",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Mercadeo y Ventas",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Técnico",
  },
  {
    nombre: "Tecnología en Gestión Contable",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Contable – El Dovio, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Contable – Cali, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Empresarial",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Tecnología en Gestión Ejecutiva",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Tecnólogo",
  },
  {
    nombre: "Contaduría Pública",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Contaduría Pública – El Dovio, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Contaduría Pública – Cali, Valle",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Administración de Empresas",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Profesional Universitario",
  },
  {
    nombre: "Especialización en Gestión de Proyectos",
    unidad: "Unidad de Administración y Contaduría",
    ciclo: "Especialización Universitaria",
  },

  // Otros
  {
    nombre: "Técnico Profesional en Diseño para Internet y Comercio",
    unidad: "Otros: Programas que ya no forman parte de la institución",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Multimedia Empresarial y Educativa",
    unidad: "Otros: Programas que ya no forman parte de la institución",
    ciclo: "Técnico",
  },
  {
    nombre: "Técnico Profesional en Educación Preescolar",
    unidad: "Otros: Programas que ya no forman parte de la institución",
    ciclo: "Técnico",
  },
  {
    nombre:
      "Técnico Profesional en Administración de Planteles Educativos de Básica Primaria",
    unidad: "Otros: Programas que ya no forman parte de la institución",
    ciclo: "Técnico",
  },
];

async function seed() {
  try {
    const connection = await pool.getConnection();
    console.log("Conectado a la base de datos.");

    // Insertar Ciclos
    for (const ciclo of ciclos) {
      await connection.query(
        "INSERT IGNORE INTO ciclos_formacion (nombre) VALUES (?)",
        [ciclo]
      );
    }
    console.log("Ciclos insertados.");

    // Insertar Unidades
    for (const unidad of unidades) {
      await connection.query(
        "INSERT IGNORE INTO unidades_academicas (nombre) VALUES (?)",
        [unidad]
      );
    }
    console.log("Unidades insertadas.");

    // Insertar Tipos de Documento
    for (const tipo of tiposDocumento) {
      await connection.query(
        "INSERT IGNORE INTO tipos_documento (nombre, abreviatura) VALUES (?, ?)",
        [tipo.nombre, tipo.abreviatura]
      );
    }
    console.log("Tipos de Documento insertados.");

    // Insertar Programas
    for (const prog of programas) {
      // Obtener ID de Unidad
      const [unidadRows] = await connection.query(
        "SELECT id FROM unidades_academicas WHERE nombre = ?",
        [prog.unidad]
      );
      const unidadId = unidadRows[0].id;

      // Obtener ID de Ciclo
      const [cicloRows] = await connection.query(
        "SELECT id FROM ciclos_formacion WHERE nombre = ?",
        [prog.ciclo]
      );
      const cicloId = cicloRows[0].id;

      // Insertar Programa
      await connection.query(
        "INSERT IGNORE INTO programas_academicos (nombre, unidad_id, ciclo_id) VALUES (?, ?, ?)",
        [prog.nombre, unidadId, cicloId]
      );
    }
    console.log("Programas insertados.");

    connection.release();
    process.exit(0);
  } catch (error) {
    console.error("Error al sembrar datos:", error);
    process.exit(1);
  }
}

seed();
