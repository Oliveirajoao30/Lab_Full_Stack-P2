const mongoose = require("mongoose");

const carroSchema = new mongoose.Schema(
  {
    marca:  { type: String, required: true, trim: true },
    modelo: { type: String, required: true, trim: true },
    ano:    { type: Number, required: true, min: 1900, max: 2100 },
    preco:  { type: Number, required: true, min: 0 },
    cor:    { type: String, default: "Não informada" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Carro", carroSchema);
