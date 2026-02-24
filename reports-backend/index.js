const express = require("express");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const puppeteer = require("puppeteer-core");
const chromium = require("@sparticuz/chromium");
const upload = multer();
const cors = require("cors");
require("dotenv").config();

const IQNorm = require("./models/tqNorms");
const iqNormRoutes = require("./routes/tqRoutes");
const validateRawScoreRoutes = require("./routes/validateRawScore");
const classifyTQ = require("./helpers/tqClassifier");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("Mongo error:", err));

  
// Example route to add a subtest
app.post("/add", async (req, res) => {
  try {
    const data = await IQNorm.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const normalize = (v) => {
  const s = (v ?? "").toString().trim();
  if (!s) return "";
  const lower = s.toLowerCase();
  if (lower === "undefined" || lower === "null") return "";
  return s;
};

const getPronouns = (gender, overrides = {}) => ({
  he_she:
    overrides.he_she ||
    (gender === "female" ? "she" : gender === "other" ? "they" : "he"),
  him_her:
    overrides.him_her ||
    (gender === "female" ? "her" : gender === "other" ? "them" : "him"),
  his_her:
    overrides.his_her ||
    (gender === "female" ? "her" : gender === "other" ? "their" : "his"),
});

const buildReplacements = (body) => {
  const gender = (body.gender || "").toLowerCase();
  const pronouns = getPronouns(gender, {
    he_she: body.he_she,
    him_her: body.him_her,
    his_her: body.his_her,
  });

  const normVocabulary = normalize(body.Vocabulary);
  const normDigitSpan = normalize(body.DigitSpan);
  const verbalChoice = (body.verbalChoice || "").toString();
  const parseNumeric = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const resolvedInformant =
    body.informant === "other"
      ? normalize(body.otherInformant) || "Other"
      : normalize(body.informant);
  const resolvedSchool =
    body.school === "other"
      ? normalize(body.otherSchool) || "Other"
      : normalize(body.school);

  const readingAgeNum = parseNumeric(body.readingAge);
  const spellingAgeNum = parseNumeric(body.spellingAge);
  const childAgeNum = parseNumeric(body.age);
  const readingRelation =
    normalize(body.belowReading) ||
    (readingAgeNum !== null && childAgeNum !== null
      ? readingAgeNum < childAgeNum
        ? "below"
        : readingAgeNum > childAgeNum
        ? "above"
        : "equal to"
      : "below");
  const spellingRelation =
    normalize(body.aboveSpelling) ||
    (spellingAgeNum !== null && childAgeNum !== null
      ? spellingAgeNum < childAgeNum
        ? "below"
        : spellingAgeNum > childAgeNum
        ? "above"
        : "equal to"
      : "above");
  const backgroundObservation =
    normalize(body.backgroundObservation) ||
    `${body.name || "The child"} was cooperative for assessment. Behavioral observation reveals that ${pronouns.he_she} was attentive and followed test instructions.`;

  let digitVocabLabel = "null";
  let digitVocabScore = "null";
  if (verbalChoice === "Vocabulary") {
    digitVocabLabel = "Vocabulary";
    digitVocabScore = normVocabulary || "null";
  } else if (verbalChoice === "Digit_Span" || verbalChoice === "Digit Span") {
    digitVocabLabel = "Digit Span";
    digitVocabScore = normDigitSpan || "null";
  } else {
    if (normVocabulary) {
      digitVocabLabel = "Vocabulary";
      digitVocabScore = normVocabulary;
    } else if (normDigitSpan) {
      digitVocabLabel = "Digit Span";
      digitVocabScore = normDigitSpan;
    }
  }

  return {
    "«Name»": body.name || "",
    "«Gender»": body.gender || "",
    "«Date_of_Testing»": body.dateOfTesting || "",
    "«Class»": body.class || "",
    "«Date_of_Birth»": body.dob || "",
    "«Informant»": resolvedInformant || "",
    "«Age»": body.age || "",
    "«School_Name»": resolvedSchool || "",
    "«Tests_Administered»": body.testsadministered || "",
    "«Other_Test»": body.otherTest || "",
    "«Background_Observation»": backgroundObservation,
    "«NIMHANS_Math_Notes»": normalize(body.nimhansMath) || "",
    "«Verbal_quotient»": body.verbalQuotient || "",
    "«suggests»": body.suggests || "",
    "«Information»": normalize(body.Information) || "N/A",
    "«Comprehension»": normalize(body.Comprehension) || "N/A",
    "«Arithmetic»": normalize(body.Arithmetic) || "N/A",
    "«Similarities»": normalize(body.Similarities) || "N/A",
    "«Vocabulary»": normVocabulary || "N/A",
    "«Digit_Span»": normDigitSpan || "N/A",
    "«Information_Level»": body.Information
      ? classifyTQ(Number(body.Information)).old
      : "N/A",
    "«Comprehension_Level»": body.Comprehension
      ? classifyTQ(Number(body.Comprehension)).old
      : "N/A",
    "«Arithmetic_Level»": body.Arithmetic
      ? classifyTQ(Number(body.Arithmetic)).old
      : "N/A",
    "«Similarities_Level»": body.Similarities
      ? classifyTQ(Number(body.Similarities)).old
      : "N/A",
    "«Vocabulary_Level»": normVocabulary
      ? classifyTQ(Number(normVocabulary)).old
      : "N/A",
    "«Digit_Span_Level»": normDigitSpan
      ? classifyTQ(Number(normDigitSpan)).old
      : "N/A",
    "«DigitVocabLabel»": digitVocabLabel,
    "«DigitVocabScore»": digitVocabScore,
    "«performance_quotient»": normalize(body.performanceQuotient) || "",
    "«performance_quotient_Level»": body.performanceQuotient
      ? classifyTQ(Number(body.performanceQuotient)).old
      : "N/A",
    "«Picture_Completion»": normalize(body.Picture_Completion) || "N/A",
    "«Block_Design»": normalize(body.Block_Design) || "N/A",
    "«Object_Assembly»": normalize(body.Object_Assembly) || "N/A",
    "«Coding»": normalize(body.Coding) || "N/A",
    "«Mazes»": normalize(body.Mazes) || "N/A",
    "«Picture_Completion_Level»": body.Picture_Completion
      ? classifyTQ(Number(body.Picture_Completion)).old
      : "N/A",
    "«Block_Design_Level»": body.Block_Design
      ? classifyTQ(Number(body.Block_Design)).old
      : "N/A",
    "«Object_Assembly_Level»": body.Object_Assembly
      ? classifyTQ(Number(body.Object_Assembly)).old
      : "N/A",
    "«Coding_Level»": body.Coding ? classifyTQ(Number(body.Coding)).old : "N/A",
    "«Mazes_Level»": body.Mazes ? classifyTQ(Number(body.Mazes)).old : "N/A",
    "«Overall_Quotient»": normalize(body.overallQuotient) || "",
    "«Overall_Level»": body.overallQuotient
      ? classifyTQ(Number(body.overallQuotient)).old
      : "N/A",
    "«Points»": normalize(body.pointsDifference) || "",
    "«reading_age»": normalize(body.readingAge) || "",
    "«below_than»": readingRelation,
    "«Spelling_age»": normalize(body.spellingAge) || "",
    "«below_than1»": spellingRelation,
    "«Summery»": body.summary || "",
    "«Final_Level»": body.finalLevel || "",
    "«Recomodations»": body.recommend1 || "",
    "«Recomodations_2»": body.recommend2 || "",
    "«Recomodations_3»": body.recommend3 || "",
    "«he_she»": pronouns.he_she,
    "«him_her»": pronouns.him_her,
    "«his_her»": pronouns.his_her,
  };
};

app.use("/report_template", express.static(path.join(__dirname, "template")));

const renderReportHtml = (body) => {
  const templatePath = path.join(__dirname, "template", "complete_report.html");
  if (!fs.existsSync(templatePath)) {
    throw new Error("Template file missing at " + templatePath);
  }
  let htmlContent = fs.readFileSync(templatePath, "utf8");
  const replacements = buildReplacements(body);
  for (const key in replacements) {
    htmlContent = htmlContent.replace(new RegExp(key, "g"), replacements[key]);
  }
  return htmlContent;
};

app.post("/generate-preview", upload.none(), (req, res) => {
  try {
    const htmlContent = renderReportHtml(req.body);
    res.send(htmlContent);
  } catch (error) {
    console.error("Error generating preview:", error);
    res.status(500).send("Error generating preview");
  }
});

let browserInstance; // reuse browser for all requests
// app.post("/download-preview-pdf", upload.none(), async (req, res) => {
//   try {
//     const templatePath = path.join(
//       __dirname,
//       "template",
//       "complete_report.html"
//     );
//     let htmlContent = fs.readFileSync(templatePath, "utf8");

//     const replacements = buildReplacements(req.body);
//     for (const key in replacements) {
//       htmlContent = htmlContent.replace(
//         new RegExp(key, "g"),
//         replacements[key]
//       );
//     }

//     if (!browserInstance) {
//       browserInstance = await puppeteer.launch({ args: ["--no-sandbox"] });
//     }
//     const page = await browserInstance.newPage();
//     await page.setContent(htmlContent, { waitUntil: "networkidle0" });

//     const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
//     await page.close();

//     res.set({
//       "Content-Type": "application/pdf",
//       "Content-Disposition": "attachment; filename=Preview_Report.pdf",
//     });
//     res.send(pdfBuffer);
//   } catch (error) {
//     console.error("Error generating PDF:", error);
//     res.status(500).send("Failed to generate PDF");
//   }
// });

app.post("/download-preview-pdf", upload.none(), async (req, res) => {
  try {
    const htmlContent = renderReportHtml(req.body);
    const launchErrors = [];
    let browser = null;

    // 1) Try Sparticuz chromium (works on many hosted/serverless environments).
    try {
      const executablePath = await chromium.executablePath();
      if (executablePath) {
        browser = await puppeteer.launch({
          args: chromium.args,
          defaultViewport: chromium.defaultViewport,
          executablePath,
          headless: true,
        });
      }
    } catch (err) {
      launchErrors.push(`sparticuz: ${err.message}`);
    }

    // 2) Fallback to explicit CHROME_PATH from env.
    if (!browser && process.env.CHROME_PATH) {
      try {
        browser = await puppeteer.launch({
          executablePath: process.env.CHROME_PATH,
          headless: true,
          args: ["--no-sandbox", "--disable-setuid-sandbox"],
        });
      } catch (err) {
        launchErrors.push(`CHROME_PATH: ${err.message}`);
      }
    }

    // 3) Local Windows fallback paths for Chrome/Edge.
    if (!browser) {
      const localCandidates = [
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
      ];

      for (const candidate of localCandidates) {
        if (!fs.existsSync(candidate)) continue;
        try {
          browser = await puppeteer.launch({
            executablePath: candidate,
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox"],
          });
          break;
        } catch (err) {
          launchErrors.push(`${candidate}: ${err.message}`);
        }
      }
    }

    if (!browser) {
      throw new Error(
        `No browser executable available for PDF generation. Tried Sparticuz/CHROME_PATH/local paths. Details: ${launchErrors.join(" | ")}`
      );
    }

    const page = await browser.newPage();
    await page.setContent(htmlContent, { waitUntil: "domcontentloaded" });

    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });

    await page.close();
    await browser.close();

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=Preview_Report.pdf",
    });
    res.send(pdfBuffer);

  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).send("Failed to generate PDF: " + error.message);
  }
});

app.post("/download-preview-doc", upload.none(), (req, res) => {
  try {
    const htmlContent = renderReportHtml(req.body);
    res.set({
      "Content-Type": "application/msword",
      "Content-Disposition": "attachment; filename=Assessment_Report.doc",
    });
    res.send(`<!DOCTYPE html><html><body>${htmlContent}</body></html>`);
  } catch (error) {
    console.error("Error generating DOC:", error);
    res.status(500).send("Failed to generate DOC: " + error.message);
  }
});

app.use("/api", iqNormRoutes);
app.use("/api", validateRawScoreRoutes);
app.listen(8000, () => console.log("Server running on port 8000"));
