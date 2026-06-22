const mongoose = require("mongoose");

const marcaRoupaSchema = new mongoose.Schema(
  {
    nome:     { type: String, required: true, trim: true, unique: true },
    pais:     { type: String, required: true, trim: true },
    segmento: {
      type: String,
      enum: ["luxo", "casual", "esportivo", "outro"],
      default: "casual",
    },
    ativa: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("MarcaRoupa", marcaRoupaSchema);
