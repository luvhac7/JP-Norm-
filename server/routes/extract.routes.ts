import { Router } from "express";
import { extractFromUrl, cleanExtractedText } from "../services/urlExtractor.service.js";

const router = Router();

router.post("/extract", async (req, res) => {
  const { url } = req.body ?? {};
  if (!url || typeof url !== "string") {
    res.status(400).json({ error: "URL is required" });
    return;
  }

  try {
    const rawText = await extractFromUrl(url);
    const cleanedText = cleanExtractedText(rawText);
    res.json({ extracted_text: cleanedText });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Extraction failed" });
  }
});

export default router;
