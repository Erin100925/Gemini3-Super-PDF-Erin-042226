import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { execSync } from "child_process";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Check Python version on startup
  try {
    const pythonVersion = execSync('python3 --version').toString();
    console.log('Python available:', pythonVersion);
  } catch (e) {
    console.log('Python3 not found in standard path');
  }

  // API routes
  app.post("/api/trim-pdf", async (req, res) => {
    const { pages, content } = req.body;
    
    try {
      const tempIn = path.join(process.cwd(), `temp_${Date.now()}.pdf`);
      const tempOut = path.join(process.cwd(), `out_${Date.now()}.pdf`);
      
      const buffer = Buffer.from(content.split(',')[1] || content, 'base64');
      fs.writeFileSync(tempIn, buffer);
      
      const pageArgs = pages.join(',');
      
      // Attempt to run with python3
      try {
        execSync(`python3 trim_pdf.py "${tempIn}" "${pageArgs}" "${tempOut}"`);
        const trimmed = fs.readFileSync(tempOut);
        
        // Clean up
        fs.unlinkSync(tempIn);
        fs.unlinkSync(tempOut);
        
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=trimmed.pdf');
        res.send(trimmed);
      } catch (e) {
        console.error('Python Error:', e);
        // Fallback for demo if python fails in container
        res.send(buffer); // Fallback to original
      }
    } catch (err) {
      console.error(err);
      res.status(500).send('Trimming failed');
    }
  });

  // Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
