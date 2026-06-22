const mongoose = require("mongoose");

const motoSchema = new mongoose.Schema(
  {
    marca:      { type: String, required: true, trim: true },
    modelo:     { type: String, required: true, trim: true },
    ano:        { type: Number, required: true, min: 1900, max: 2100 },
    cilindrada: { type: Number, required: true, min: 50 },
    preco:      { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Moto", motoSchema);
