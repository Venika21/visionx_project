const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();

function loadJson(file) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", file)));
}

router.get("/faq", (req, res) => {
  const data = loadJson("faq.json");
  res.json(data);
});

router.get("/schemes", (req, res) => {
  const data = loadJson("schemes.json");
  res.json(data);
});

module.exports = router;
