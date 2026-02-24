import React, { useRef, useState } from "react";

const VerbalTestsTab = ({
  register,
  errors,
  selectedOption,
  handleCheckboxChange,
  setActiveTab,
  setValue,
  getValues,
  isValid,
  trigger,
}) => {
  const [tqScores, setTqScores] = useState({
    Information: "",
    Comprehension: "",
    Arithmetic: "",
    Similarities: "",
    Vocabulary: "",
    Digit_Span: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [calculationDone, setCalculationDone] = useState(false);
  const [isPrevHovered, setIsPrevHovered] = useState(false);
  const [isPrevPressed, setIsPrevPressed] = useState(false);
  const [isCalcHovered, setIsCalcHovered] = useState(false);
  const [isCalcPressed, setIsCalcPressed] = useState(false);
  const [isNextHovered, setIsNextHovered] = useState(false);
  const [isNextPressed, setIsNextPressed] = useState(false);
  const tabRef = useRef(null);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const formElements = Array.from(
        tabRef.current.querySelectorAll("input:not([type='hidden']), select, button")
      ).filter((el) => !el.disabled);
      const index = formElements.indexOf(document.activeElement);
      if (index > -1 && index < formElements.length - 1) formElements[index + 1].focus();
    }
  };

  const handleCalculate = async () => {
    setErrorMessage("");
    setLoading(true);
    const values = getValues();
    const age = localStorage.getItem("childAge");
    const tests = [
      { name: "Information", raw_score: Number(values.information) },
      { name: "Comprehension", raw_score: Number(values.comprehension) },
      { name: "Arithmetic", raw_score: Number(values.arithmetic) },
      { name: "Similarities", raw_score: Number(values.similarities) },
    ];

    if (selectedOption === "vocabulary") {
      localStorage.setItem("verbalChoice", "Vocabulary");
      tests.push({ name: "Vocabulary", raw_score: Number(values.vocabulary) });
    } else if (selectedOption === "digitSpan") {
      localStorage.setItem("verbalChoice", "Digit_Span");
      tests.push({ name: "Digit_Span", raw_score: Number(values.digitSpan) });
    }

    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${apiBase}/api/getAllTQScores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age, section: "verbal", tests }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMessage(data.error || "Failed to fetch TQ scores");
        return;
      }

      const updated = { ...tqScores };
      let totalTQ = 0;
      let count = 0;
      data.results.forEach((item) => {
        if (item && typeof item.tq_score === "number") {
          updated[item.name] = item.tq_score;
          localStorage.setItem(`TQ_${item.name}`, item.tq_score);
          if (item.name === "Digit_Span") localStorage.setItem("TQ_DigitSpan", item.tq_score);
          totalTQ += item.tq_score;
          count += 1;
        } else {
          updated[item.name] = "N/A";
        }
      });
      setTqScores(updated);

      if (count > 0) {
        const avg = (totalTQ / count).toFixed(2);
        localStorage.setItem("verbalIQ", avg);
      }
      setCalculationDone(true);
    } catch (err) {
      setErrorMessage("Internal error, please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-full sm:max-w-4xl mx-auto px-4 sm:px-6 md:px-8 space-y-6" ref={tabRef}>
      {[
        ["information", "Information", "Information"],
        ["comprehension", "Comprehension", "Comprehension"],
        ["arithmetic", "Arithmetic", "Arithmetic"],
        ["similarities", "Similarities", "Similarities"],
      ].map(([id, label, key]) => (
        <div className="flex flex-col" key={id}>
          <label htmlFor={id} className="text-base sm:text-lg font-medium" style={{ color: "var(--text-gray)" }}>
            {label} {errors[id] && <span className="text-red-500">*</span>}
          </label>
          <input
            id={id}
            type="number"
            onWheel={(e) => e.target.blur()}
            placeholder={`Enter ${label.toLowerCase()} score`}
            className="block w-full px-4 py-2 sm:py-3 mt-2 border rounded-lg text-base sm:text-lg focus:outline-none transition-all duration-200"
            style={{ color: "var(--dark-gray)", borderColor: errors[id] ? "red" : "var(--medium-gray)" }}
            {...register(id, { required: true })}
            onKeyDown={handleKeyDown}
            onBlur={(e) => setValue(id, e.target.value, { shouldValidate: true })}
          />
          {tqScores[key] && !loading && (
            <div className="p-3 rounded-lg mt-2 shadow-sm border border-gray-300" style={{ backgroundColor: "var(--light-gray)", borderLeft: "5px solid var(--primary-red)" }}>
              <p className="text-lg font-semibold" style={{ color: "var(--dark-gray)" }}>
                TQ {label} Score: {tqScores[key]}
              </p>
            </div>
          )}
        </div>
      ))}

      <div className="flex flex-col sm:flex-row sm:space-x-6 space-y-3 sm:space-y-0 mt-4">
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="vocabulary"
            checked={selectedOption === "vocabulary"}
            onChange={() => handleCheckboxChange("vocabulary")}
            className="h-4 w-4"
          />
          <label htmlFor="vocabulary" className="text-base sm:text-lg font-medium" style={{ color: "var(--text-gray)" }}>
            Vocabulary
          </label>
        </div>
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="digitSpan"
            checked={selectedOption === "digitSpan"}
            onChange={() => handleCheckboxChange("digitSpan")}
            className="h-4 w-4"
          />
          <label htmlFor="digitSpan" className="text-base sm:text-lg font-medium" style={{ color: "var(--text-gray)" }}>
            Digit Span
          </label>
        </div>
      </div>

      {selectedOption === "vocabulary" && (
        <div className="flex flex-col">
          <label htmlFor="vocabularyInput" className="text-base sm:text-lg font-medium" style={{ color: "var(--text-gray)" }}>
            Vocabulary {errors.vocabulary && <span className="text-red-500">*</span>}
          </label>
          <input
            id="vocabularyInput"
            type="number"
            onWheel={(e) => e.target.blur()}
            placeholder="Enter vocabulary score"
            className="block w-full px-4 py-2 mt-1 border rounded-lg text-base sm:text-lg focus:outline-none transition-all duration-200"
            style={{ color: "var(--dark-gray)", borderColor: errors.vocabulary ? "red" : "var(--medium-gray)" }}
            {...register("vocabulary", { required: selectedOption === "vocabulary" })}
            onKeyDown={handleKeyDown}
            onBlur={(e) => setValue("vocabulary", e.target.value, { shouldValidate: true })}
          />
          {tqScores.Vocabulary && !loading && (
            <div className="p-3 rounded-lg mt-2 shadow-sm border border-gray-300" style={{ backgroundColor: "var(--light-gray)", borderLeft: "5px solid var(--primary-red)" }}>
              <p className="text-lg font-semibold" style={{ color: "var(--dark-gray)" }}>
                TQ Vocabulary Score: {tqScores.Vocabulary}
              </p>
            </div>
          )}
        </div>
      )}

      {selectedOption === "digitSpan" && (
        <div className="flex flex-col">
          <label htmlFor="digitSpanInput" className="text-base sm:text-lg font-medium" style={{ color: "var(--text-gray)" }}>
            Digit Span {errors.digitSpan && <span className="text-red-500">*</span>}
          </label>
          <input
            id="digitSpanInput"
            type="number"
            onWheel={(e) => e.target.blur()}
            placeholder="Enter digit span score"
            className="block w-full px-4 py-2 mt-1 border rounded-lg text-base sm:text-lg focus:outline-none transition-all duration-200"
            style={{ color: "var(--dark-gray)", borderColor: errors.digitSpan ? "red" : "var(--medium-gray)" }}
            {...register("digitSpan", { required: selectedOption === "digitSpan" })}
            onKeyDown={handleKeyDown}
            onBlur={(e) => setValue("digitSpan", e.target.value, { shouldValidate: true })}
          />
          {tqScores.Digit_Span && !loading && (
            <div className="p-3 rounded-lg mt-2 shadow-sm border border-gray-300" style={{ backgroundColor: "var(--light-gray)", borderLeft: "5px solid var(--primary-red)" }}>
              <p className="text-lg font-semibold" style={{ color: "var(--dark-gray)" }}>
                TQ Digit Span Score: {tqScores.Digit_Span}
              </p>
            </div>
          )}
        </div>
      )}

      {errorMessage && <p className="text-red-600 font-semibold mt-4">{errorMessage}</p>}

      <div className="flex flex-col sm:flex-row justify-between space-y-3 sm:space-y-0 sm:space-x-4 mt-6">
        <button
          type="button"
          className="w-full sm:w-auto px-4 py-2 rounded-lg"
          style={{
            backgroundColor: isPrevPressed ? "#333333" : isPrevHovered ? "#444444" : "#666666",
            color: "white",
            transform: isPrevPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={() => setActiveTab("tab2")}
          disabled={loading}
          onMouseEnter={() => setIsPrevHovered(true)}
          onMouseLeave={() => setIsPrevHovered(false)}
          onMouseDown={() => setIsPrevPressed(true)}
          onMouseUp={() => setIsPrevPressed(false)}
        >
          Previous
        </button>

        <button
          type="button"
          className="w-full sm:w-auto px-4 py-2 rounded-lg"
          style={{
            backgroundColor: isCalcPressed ? "#094B5C" : isCalcHovered ? "#0B5F73" : "#0E7490",
            color: "white",
            transform: isCalcPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={async () => {
            const fields = ["information", "comprehension", "arithmetic", "similarities"];
            if (!selectedOption) {
              setErrorMessage("Please select either Vocabulary or Digit Span.");
              return;
            }
            if (selectedOption === "vocabulary") fields.push("vocabulary");
            if (selectedOption === "digitSpan") fields.push("digitSpan");
            const ok = await trigger(fields);
            if (ok) handleCalculate();
          }}
          disabled={loading || !isValid}
          onMouseEnter={() => setIsCalcHovered(true)}
          onMouseLeave={() => setIsCalcHovered(false)}
          onMouseDown={() => setIsCalcPressed(true)}
          onMouseUp={() => setIsCalcPressed(false)}
        >
          {loading ? "Calculating..." : "Calculate"}
        </button>

        {calculationDone && (
          <button
            type="button"
            className="w-full sm:w-auto px-4 py-2 rounded-lg"
            style={{
              backgroundColor: isNextPressed ? "#094B5C" : isNextHovered ? "#0B5F73" : "#0E7490",
              color: "white",
              transform: isNextPressed ? "scale(0.98)" : "scale(1)",
            }}
            onClick={() => setActiveTab("tab4")}
            disabled={loading || !isValid}
            onMouseEnter={() => setIsNextHovered(true)}
            onMouseLeave={() => setIsNextHovered(false)}
            onMouseDown={() => setIsNextPressed(true)}
            onMouseUp={() => setIsNextPressed(false)}
          >
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default VerbalTestsTab;
