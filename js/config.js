// FILE: js/config.js | VERSION: v11.0 Spacegec-Nav
/**
 * CONFIGURACIÓN MAESTRA v11.0
 * Gestión de identidades de áreas, disponibilidad de grados y soporte Bimodal (3P/4P).
 */

window.APP_CONFIG = {
  AREAS: {
    "matematicas": {
      nombre: "Matemáticas",
      nombreCorto: "Matemáticas",
      color: "#F07F3C",
      colorSuave: "#FFF4EC",
      carpeta: "matematicas",
      prefijo: "matematicas",
      rangoTexto: "Jardín a 11°",
      descripcion: "Pensamiento numérico, espacial, métrico y aleatorio."
    },
    "lenguaje": {
      nombre: "Lenguaje",
      nombreCorto: "Lenguaje",
      color: "#E09F00",
      colorSuave: "#FFF9E6",
      carpeta: "lenguaje",
      prefijo: "lenguaje",
      rangoTexto: "Jardín a 11°",
      descripcion: "Producción, comprensión textual y literatura."
    },
    "ciencias-sociales": {
      nombre: "Ciencias Sociales y Competencias Ciudadanas",
      nombreCorto: "Ciencias Sociales",
      color: "#3974B9",
      colorSuave: "#EEF5FC",
      carpeta: "sociales",
      prefijo: "sociales",
      rangoTexto: "Jardín a 11°",
      descripcion: "Historia, geografía, ética y ciudadanía."
    },
    "ciencias-naturales": {
      nombre: "Ciencias Naturales",
      nombreCorto: "Ciencias Naturales",
      color: "#76A818",
      colorSuave: "#F3FAEA",
      carpeta: "naturales",
      prefijo: "naturales",
      rangoTexto: "Jardín a 11°",
      descripcion: "Entorno vivo, físico, químico y CTS.",
      noDisponibles: {
        "3_periodos": ["0"]
      }
    },
    "ingles": {
      nombre: "Inglés",
      nombreCorto: "Inglés",
      color: "#8257A0",
      colorSuave: "#F6F1FA",
      carpeta: "ingles",
      prefijo: "ingles",
      rangoTexto: "Jardín a 11°",
      descripcion: "Competencia comunicativa en lengua extranjera.",
      noDisponibles: {
        "3_periodos": ["-1"]
      }
    },
    "filosofia": {
      nombre: "Filosofía",
      nombreCorto: "Filosofía",
      color: "#D98A00",
      colorSuave: "#FFF7E8",
      carpeta: "filosofia",
      prefijo: "filosofia",
      rangoTexto: "10° y 11°",
      descripcion: "Conocimiento, lenguaje, ética y sentido cultural.",
      soloGrados: ["10", "11"]
    },
    "proyecto-socioemocional": {
      nombre: "Proyecto Socioemocional",
      nombreCorto: "Socioemocional ECO",
      color: "#9B7BB6",
      colorSuave: "#F8F4FC",
      carpeta: "Socioemocional",
      prefijo: "Socioemocional",
      rangoTexto: "Jardín a 11°",
      descripcion: "Competencias emocionales, talleres y diccionario ECO."
    }
  },

  GRADOS: ["-1", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"],

  MODALIDADES_TIEMPO: {
    "3": "3_periodos",
    "4": "4_periodos"
  },

  TIPO_MALLA: "4_periodos",

  getNombreGrado(grado, compacto = false) {
    const g = String(grado);
    if (g === "-1") return compacto ? "Jardín" : "Jardín (-1)";
    if (g === "0") return compacto ? "Trans." : "Transición (0)";
    return `${g}°`;
  },

  esGradoDisponible(areaKey, grado, tipoMalla = this.TIPO_MALLA) {
    const area = this.AREAS[areaKey];
    if (!area) return false;
    const g = String(grado);
    if (Array.isArray(area.soloGrados) && !area.soloGrados.includes(g)) return false;
    const omitidos = area.noDisponibles?.[tipoMalla];
    if (Array.isArray(omitidos) && omitidos.includes(g)) return false;
    return true;
  },

  primerGradoDisponible(areaKey, tipoMalla = this.TIPO_MALLA) {
    const area = this.AREAS[areaKey];
    if (!area) return "1";
    if (Array.isArray(area.soloGrados) && area.soloGrados.length > 0) {
      return area.soloGrados[0];
    }
    return this.GRADOS.find(g => this.esGradoDisponible(areaKey, g, tipoMalla)) || "1";
  }
};
