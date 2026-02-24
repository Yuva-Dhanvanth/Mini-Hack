import React, { useEffect, useRef, useState } from "react";
import { useFieldArray } from "react-hook-form";

const summaryOptions = [
  "No significant learning difficulty identified",
  "Mild specific learning difficulty profile",
  "Moderate specific learning difficulty profile",
  "Learning support needed with focused intervention",
];

const recommendationSamples = [
  "Parental counseling to understand the child profile and improve home support.",
  "Remedial intervention targeting reading, spelling, and mathematics.",
  "Classroom accommodations and differentiated assessment support.",
  "Structured training for attention, working memory, and planning skills.",
  "Regular follow-up review with school and therapist feedback.",
];

const getPronouns = (gender) => {
  if (gender === "female") return { he_she: "she", him_her: "her", his_her: "her" };
  if (gender === "other") return { he_she: "they", him_her: "them", his_her: "their" };
  return { he_she: "he", him_her: "him", his_her: "his" };
};

const classifyRange = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "";
  if (n >= 130) return "Very Superior";
  if (n >= 120) return "Superior";
  if (n >= 110) return "High Average";
  if (n >= 90) return "Average level of intelligence";
  if (n >= 80) return "Low Average level of intelligence";
  if (n >= 70) return "Borderline level of intelligence";
  return "Extremely Low";
};

const RecommendationsTab = ({
  register,
  setActiveTab,
  control,
  setValue,
  getValues,
}) => {
  const { fields, append } = useFieldArray({
    control,
    name: "recommendations",
  });
  const hasAppendedOnce = useRef(false);
  const [isLoadingDownload, setIsLoadingDownload] = useState(false);
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isAddHovered, setIsAddHovered] = useState(false);
  const [isAddPressed, setIsAddPressed] = useState(false);
  const [isPreviewHovered, setIsPreviewHovered] = useState(false);
  const [isPreviewPressed, setIsPreviewPressed] = useState(false);
  const [isDownloadHovered, setIsDownloadHovered] = useState(false);
  const [isDownloadPressed, setIsDownloadPressed] = useState(false);
  const [isDocHovered, setIsDocHovered] = useState(false);
  const [isDocPressed, setIsDocPressed] = useState(false);

  useEffect(() => {
    if (!hasAppendedOnce.current) {
      append({ text: "" });
      hasAppendedOnce.current = true;
    }
  }, [append]);

  const buildFormData = () => {
    const values = getValues();
    const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
    const pronouns = getPronouns(values.gender);
    const complaints = values.complaints || [];
    const age = Number(localStorage.getItem("childAge"));
    const reading = Number(values.readingAge);
    const spelling = Number(values.spellingAge);
    const verbalQ = localStorage.getItem("verbalIQ");
    const performanceQ = localStorage.getItem("performanceIQ");
    const overallQ = localStorage.getItem("OverallTQ");

    const formData = new FormData();
    formData.append("name", values.name || "");
    formData.append("age", localStorage.getItem("childAge") || "");
    formData.append("gender", values.gender || "");
    formData.append("class", values.class || "");
    formData.append("informant", values.informant || "");
    formData.append("otherInformant", values.otherInformant || "");
    formData.append("dob", values.dob || "");
    formData.append("dateOfTesting", values.dateOfTesting || "");
    formData.append("school", values.school || "");
    formData.append("otherSchool", values.otherSchool || "");
    formData.append("testsadministered", values.testsadministered || "");
    formData.append("otherTest", values.otherTest || "");
    formData.append("readingAge", values.readingAge || "");
    formData.append("spellingAge", values.spellingAge || "");
    formData.append("belowReading", Number.isFinite(reading) && Number.isFinite(age) ? (reading < age ? "below" : reading > age ? "above" : "equal to") : "");
    formData.append("aboveSpelling", Number.isFinite(spelling) && Number.isFinite(age) ? (spelling > age ? "above" : spelling < age ? "below" : "equal to") : "");
    formData.append("he_she", pronouns.he_she);
    formData.append("him_her", pronouns.him_her);
    formData.append("his_her", pronouns.his_her);
    formData.append("complaints", Array.isArray(complaints) ? complaints.join(", ") : "");

    formData.append("Information", localStorage.getItem("TQ_Information"));
    formData.append("Comprehension", localStorage.getItem("TQ_Comprehension"));
    formData.append("Arithmetic", localStorage.getItem("TQ_Arithmetic"));
    formData.append("Similarities", localStorage.getItem("TQ_Similarities"));
    formData.append("Vocabulary", localStorage.getItem("TQ_Vocabulary"));
    formData.append("DigitSpan", localStorage.getItem("TQ_DigitSpan"));
    formData.append("Picture_Completion", localStorage.getItem("TQ_Picture"));
    formData.append("Block_Design", localStorage.getItem("TQ_Block"));
    formData.append("Object_Assembly", localStorage.getItem("TQ_Object"));
    formData.append("Coding", localStorage.getItem("TQ_Coding"));
    formData.append("Mazes", localStorage.getItem("TQ_Maze"));
    formData.append("verbalQuotient", verbalQ || "");
    formData.append("performanceQuotient", performanceQ || "");
    formData.append("overallQuotient", overallQ || "");

    const verbal = Number(verbalQ);
    const perf = Number(performanceQ);
    formData.append(
      "pointsDifference",
      Number.isFinite(verbal) && Number.isFinite(perf) ? String(Math.abs(perf - verbal).toFixed(2)) : ""
    );
    formData.append("suggests", classifyRange(verbalQ));
    formData.append("finalLevel", values.summary || "");
    formData.append("summary", values.summary || "");
    formData.append("backgroundObservation", values.backgroundObservation || "");
    formData.append("nimhansMath", values.nimhansMath || "");

    values.recommendations?.forEach((rec, index) => {
      formData.append(`recommend${index + 1}`, rec.text || "");
    });
    formData.append("verbalChoice", localStorage.getItem("verbalChoice") || "");

    return { formData, apiBase };
  };

  const handlePreview = async () => {
    const { formData, apiBase } = buildFormData();
    try {
      setIsLoadingPreview(true);
      const response = await fetch(`${apiBase}/generate-preview`, {
        method: "POST",
        body: formData,
      });
      const html = await response.text();
      const newWindow = window.open("", "_blank");
      newWindow.document.open();
      newWindow.document.write(html);
      newWindow.document.close();
    } catch (error) {
      console.error("Preview failed:", error);
    } finally {
      setIsLoadingPreview(false);
    }
  };

  const handleDownload = async () => {
    const { formData, apiBase } = buildFormData();
    try {
      setIsLoadingDownload(true);
      const response = await fetch(`${apiBase}/download-preview-pdf`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to generate report");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Assessment_Report.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Download failed. Check console for more info.");
    } finally {
      setIsLoadingDownload(false);
    }
  };

  const handleDownloadDoc = async () => {
    const { formData, apiBase } = buildFormData();
    try {
      setIsLoadingDoc(true);
      const response = await fetch(`${apiBase}/download-preview-doc`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) throw new Error("Failed to generate DOC report");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "Assessment_Report.doc";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("DOC download failed:", error);
      alert("DOC download failed. Check console for more info.");
    } finally {
      setIsLoadingDoc(false);
    }
  };

  const generateSummarySuggestion = () => {
    const overall = Number(localStorage.getItem("OverallTQ"));
    if (!Number.isFinite(overall)) return;
    if (overall >= 110) setValue("summary", summaryOptions[0], { shouldValidate: true });
    else if (overall >= 90) setValue("summary", summaryOptions[1], { shouldValidate: true });
    else if (overall >= 80) setValue("summary", summaryOptions[2], { shouldValidate: true });
    else setValue("summary", summaryOptions[3], { shouldValidate: true });
  };

  return (
    <div className="max-w-full sm:max-w-4xl mx-auto px-4 sm:px-6 md:px-8 space-y-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="summary" className="text-base sm:text-lg font-medium text-gray-700">
          Summary (Dropdown)
        </label>
        <select
          id="summary"
          className="block w-full px-4 py-3 text-base sm:text-lg text-gray-900 border rounded-lg"
          style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
          {...register("summary")}
        >
          <option value="">Select Summary</option>
          {summaryOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="self-start px-3 py-2 rounded text-sm text-white bg-[#666666] hover:bg-[#444444]"
          onClick={generateSummarySuggestion}
        >
          Auto-generate from IQ
        </button>
      </div>

      <div className="flex flex-col">
        <label htmlFor="backgroundObservation" className="text-base sm:text-lg font-medium text-gray-700">
          Background & Behavioral Observation
        </label>
        <textarea
          id="backgroundObservation"
          placeholder="Enter child-specific background and observations"
          rows={4}
          className="block w-full px-4 py-3 mt-2 text-base sm:text-lg text-gray-900 border rounded-lg resize-none"
          style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
          {...register("backgroundObservation")}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="nimhansMath" className="text-base sm:text-lg font-medium text-gray-700">
          NIMHANS Math Notes (optional)
        </label>
        <textarea
          id="nimhansMath"
          placeholder="Enter NIMHANS arithmetic notes only if assessed"
          rows={3}
          className="block w-full px-4 py-3 mt-2 text-base sm:text-lg text-gray-900 border rounded-lg resize-none"
          style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
          {...register("nimhansMath")}
        />
      </div>

      <div className="space-y-6">
        <label className="text-base sm:text-lg font-medium text-gray-700">Recommendations</label>
        {fields.map((field, index) => (
          <div key={field.id} className="flex flex-col">
            <div className="flex flex-row items-center justify-between mb-1 gap-2">
              <span className="text-gray-700 font-semibold">Recommendation {index + 1}</span>
              <button
                type="button"
                className="px-4 py-1 text-white bg-[#0E7490] rounded-lg text-sm sm:text-base hover:bg-[#094B5C] transition"
                onClick={() => {
                  const sample = recommendationSamples[index % recommendationSamples.length];
                  setValue(`recommendations.${index}.text`, sample, { shouldValidate: true });
                }}
              >
                Insert Sample
              </button>
            </div>
            <textarea
              placeholder={`Enter Recommendation ${index + 1}`}
              rows={4}
              className="block w-full px-4 py-3 mt-2 text-base sm:text-lg text-gray-900 border rounded-lg resize-none"
              style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
              {...register(`recommendations.${index}.text`)}
            />
          </div>
        ))}

        <button
          type="button"
          className="px-6 py-3 rounded-lg text-base sm:text-lg transition"
          style={{
            backgroundColor: isAddPressed ? "#094B5C" : isAddHovered ? "#0B5F73" : "#0E7490",
            color: "white",
            transform: isAddPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={() => append({ text: "" })}
          onMouseEnter={() => setIsAddHovered(true)}
          onMouseLeave={() => setIsAddHovered(false)}
          onMouseDown={() => setIsAddPressed(true)}
          onMouseUp={() => setIsAddPressed(false)}
        >
          + Add Recommendation
        </button>
      </div>

      <div className="flex flex-wrap justify-between gap-4 mt-6">
        <button
          type="button"
          className="flex-1 sm:flex-auto px-4 py-3 rounded transition"
          style={{ backgroundColor: "#666666", color: "white" }}
          onClick={() => setActiveTab("tab4")}
          disabled={isLoadingDownload || isLoadingPreview || isLoadingDoc}
        >
          Previous
        </button>

        <div className="flex flex-1 sm:flex-auto justify-end gap-x-4">
          <button
            type="button"
            className="px-4 py-2 rounded transition"
            onClick={handlePreview}
            disabled={isLoadingDownload || isLoadingPreview || isLoadingDoc}
            style={{
              backgroundColor: isPreviewHovered ? "#2c9d64" : "#228b55",
              color: "white",
              transform: isPreviewPressed ? "scale(0.98)" : "scale(1)",
            }}
            onMouseEnter={() => setIsPreviewHovered(true)}
            onMouseLeave={() => setIsPreviewHovered(false)}
            onMouseDown={() => setIsPreviewPressed(true)}
            onMouseUp={() => setIsPreviewPressed(false)}
          >
            {isLoadingPreview ? "Generating Preview..." : "Preview Report"}
          </button>

          <button
            type="button"
            className="px-6 py-3 rounded transition"
            style={{
              backgroundColor: isDownloadHovered ? "#2c9d64" : "#228b55",
              color: "white",
              transform: isDownloadPressed ? "scale(0.98)" : "scale(1)",
            }}
            onClick={handleDownload}
            disabled={isLoadingDownload || isLoadingPreview || isLoadingDoc}
            onMouseEnter={() => setIsDownloadHovered(true)}
            onMouseLeave={() => setIsDownloadHovered(false)}
            onMouseDown={() => setIsDownloadPressed(true)}
            onMouseUp={() => setIsDownloadPressed(false)}
          >
            {isLoadingDownload ? "Downloading..." : "Download Report"}
          </button>

          <button
            type="button"
            className="px-6 py-3 rounded transition"
            style={{
              backgroundColor: isDocHovered ? "#3f7bd8" : "#2f65b6",
              color: "white",
              transform: isDocPressed ? "scale(0.98)" : "scale(1)",
            }}
            onClick={handleDownloadDoc}
            disabled={isLoadingDownload || isLoadingPreview || isLoadingDoc}
            onMouseEnter={() => setIsDocHovered(true)}
            onMouseLeave={() => setIsDocHovered(false)}
            onMouseDown={() => setIsDocPressed(true)}
            onMouseUp={() => setIsDocPressed(false)}
          >
            {isLoadingDoc ? "Downloading DOC..." : "Download DOC"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsTab;
