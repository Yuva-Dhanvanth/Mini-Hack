import React, { useRef, useState } from "react";

const PerformanceTestsTab = ({
  register,
  errors,
  setActiveTab,
  getValues,
  isValid,
  trigger,
  setValue,
}) => {
  const [tqScores, setTqScores] = useState({
    Picture: "",
    Block: "",
    Object: "",
    Coding: "",
    Maze: "",
  });
  const [performanceIQ, setPerformanceIQ] = useState(localStorage.getItem("performanceIQ") || "");
  const [finalIQ, setFinalIQ] = useState(localStorage.getItem("OverallTQ") || "");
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
      { name: "Picture", raw_score: Number(values.pictureCompletion) },
      { name: "Block", raw_score: Number(values.blockDesign) },
      { name: "Object", raw_score: Number(values.objectAssembly) },
      { name: "Coding", raw_score: Number(values.coding) },
      { name: "Maze", raw_score: Number(values.mazes) },
    ];

    try {
      const apiBase = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${apiBase}/api/getAllTQScores`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age, section: "performance", tests }),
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
          totalTQ += item.tq_score;
          count += 1;
        } else {
          updated[item.name] = "N/A";
        }
      });
      setTqScores(updated);

      let piq = "";
      if (count > 0) piq = (totalTQ / count).toFixed(2);
      setPerformanceIQ(piq);
      localStorage.setItem("performanceIQ", piq);

      const verbal = Number(localStorage.getItem("verbalIQ"));
      const perf = Number(piq);
      const overall =
        Number.isFinite(verbal) && Number.isFinite(perf)
          ? ((verbal + perf) / 2).toFixed(2)
          : Number.isFinite(perf)
          ? perf.toFixed(2)
          : "";
      setFinalIQ(overall);
      localStorage.setItem("OverallTQ", overall);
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
        ["pictureCompletion", "Picture Completion", "Picture"],
        ["blockDesign", "Block Design", "Block"],
        ["objectAssembly", "Object Assembly", "Object"],
        ["coding", "Coding", "Coding"],
        ["mazes", "Mazes", "Maze"],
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

      {(performanceIQ || finalIQ) && !loading && calculationDone && (
        <div className="p-4 rounded-lg mt-6 shadow-md" style={{ backgroundColor: "var(--light-gray)" }}>
          <h3 className="text-xl font-bold mb-4" style={{ color: "var(--dark-gray)" }}>
            Overall Summary Scores
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {performanceIQ && (
              <p className="text-lg font-semibold" style={{ color: "var(--dark-gray)" }}>
                PQ: {performanceIQ}
              </p>
            )}
            {finalIQ && (
              <p className="text-lg font-semibold" style={{ color: "var(--dark-gray)" }}>
                Total IQ: {finalIQ}
              </p>
            )}
          </div>
        </div>
      )}

      {errorMessage && <p className="text-red-600 font-semibold mt-4">{errorMessage}</p>}

      <div className="flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0 sm:space-x-4">
        <button
          type="button"
          className="px-4 py-2 w-full sm:w-auto rounded-lg"
          style={{
            backgroundColor: isPrevPressed ? "#333333" : isPrevHovered ? "#444444" : "#666666",
            color: "white",
            transform: isPrevPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={() => setActiveTab("tab3")}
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
          className="px-4 py-2 rounded-lg"
          style={{
            backgroundColor: isCalcPressed ? "#094B5C" : isCalcHovered ? "#0B5F73" : "#0E7490",
            color: "white",
            transform: isCalcPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={async () => {
            const ok = await trigger([
              "pictureCompletion",
              "blockDesign",
              "objectAssembly",
              "coding",
              "mazes",
            ]);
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

        {calculationDone && !loading && (
          <button
            type="button"
            className="px-4 py-2 rounded-lg"
            style={{
              backgroundColor: isNextPressed ? "#094B5C" : isNextHovered ? "#0B5F73" : "#0E7490",
              color: "white",
              transform: isNextPressed ? "scale(0.98)" : "scale(1)",
            }}
            onClick={() => setActiveTab("tab5")}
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

export default PerformanceTestsTab;
