import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { ethers } from "ethers";
import fs from "fs";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Load contract ABI
const abi = JSON.parse(fs.readFileSync("./contract/HerbProvenance.json", "utf8"));

// Connect blockchain
const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, abi, wallet);

// API Routes
app.get("/", (req, res) => {
  res.send("AyurChain Backend Running ✅");
});

app.post("/api/batch/create", async (req, res) => {
  try {
    const { batchId, farmer, location } = req.body;
    const tx = await contract.createBatch(batchId, farmer, location);
    await tx.wait();
    res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/batch/update", async (req, res) => {
  try {
    const { batchId, stage, details } = req.body;
    const tx = await contract.updateBatch(batchId, stage, details);
    await tx.wait();
    res.json({ success: true, txHash: tx.hash });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/batch/:batchId", async (req, res) => {
  try {
    const history = await contract.getBatchHistory(req.params.batchId);
    res.json({ batchId: req.params.batchId, history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Backend running on port ${PORT}`));
