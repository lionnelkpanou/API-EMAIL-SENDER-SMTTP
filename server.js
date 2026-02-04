import express from "express";
import nodemailer from "nodemailer";

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ✅ MASTER API KEY (VERY IMPORTANT)
const MASTER_KEY = process.env.MASTER_KEY;

app.post("/send-email", async (req, res) => {

  // 🔐 Protect the endpoint
  if (req.headers["x-master-key"] !== MASTER_KEY) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {

    const {
      smtp_host,
      smtp_port,
      smtp_user,
      smtp_pass,
      to,
      subject,
      message
    } = req.body;

    // Basic validation
    if (!smtp_host || !smtp_user || !smtp_pass) {
      return res.status(400).json({ error: "Missing SMTP credentials" });
    }

    const transporter = nodemailer.createTransport({
      host: smtp_host,
      port: smtp_port || 587,
      secure: smtp_port == 465, // auto-detect SSL
      auth: {
        user: smtp_user,
        pass: smtp_pass,
      },
    });

    await transporter.sendMail({
      from: smtp_user,
      to,
      subject,
      text: message,
    });

    res.json({ status: "Email sent ✅" });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error: "Failed to send email",
      details: error.message
    });
  }
});

app.get("/", (req, res) => {
  res.send("Dynamic SMTP Email API Running 🚀");
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
