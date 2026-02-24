import React, { useEffect, useState } from "react";

const classOptions = [
  "PP1",
  "PP2",
  "I",
  "II",
  "III",
  "IV",
  "V",
  "VI",
  "VII",
  "VIII",
  "IX",
  "X",
  "XI",
  "XII",
];

const schoolOptions = [
  "Young Innovator International School",
  "Kendriya Vidyalaya",
  "Delhi Public School",
  "National Public School",
  "Sri Chaitanya",
  "Narayana",
  "Other",
];

const complaintSuggestions = [
  "Difficulty in concentration",
  "Poor handwriting",
  "Reading problems",
  "Spelling mistakes",
  "Difficulty in following instructions",
  "Memory issues",
  "Difficulty in mathematics",
];

const calculateAge = (dob, testDate) => {
  const birthDate = new Date(dob);
  const testingDate = new Date(testDate);
  let age = testingDate.getFullYear() - birthDate.getFullYear();
  const m = testingDate.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && testingDate.getDate() < birthDate.getDate())) age--;
  return age;
};

const PersonalDetailsTab = ({
  register,
  watch,
  errors,
  setValue,
  age,
  setAge,
  setActiveTab,
  isValid,
  trigger,
}) => {
  const dob = watch("dob");
  const dateOfTesting = watch("dateOfTesting");
  const selectedInformant = watch("informant");
  const selectedSchool = watch("school");

  const [isNextButtonHovered, setIsNextButtonHovered] = useState(false);
  const [isNextButtonPressed, setIsNextButtonPressed] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [complaintInput, setComplaintInput] = useState("");
  const tabRef = React.useRef(null);

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const formElements = Array.from(
        tabRef.current.querySelectorAll("input:not([type='hidden']), select")
      );
      const index = formElements.indexOf(event.target);
      if (index > -1 && index < formElements.length - 1) {
        formElements[index + 1].focus();
      }
    }
  };

  useEffect(() => {
    if (dob && dateOfTesting) {
      const computedAge = calculateAge(dob, dateOfTesting);
      localStorage.setItem("childAge", computedAge);
      setAge(computedAge);
    }
  }, [dob, dateOfTesting, setAge]);

  useEffect(() => {
    setValue("complaints", complaints);
    localStorage.setItem("currentComplaints", JSON.stringify(complaints));
  }, [complaints, setValue]);

  return (
    <div className="space-y-6" ref={tabRef}>
      <div className="flex flex-col">
        <label htmlFor="name" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Name {errors.name && <span className="text-red-500">*</span>}
        </label>
        <input
          id="name"
          type="text"
          placeholder="Enter child name"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.name ? "red" : "var(--medium-gray)" }}
          {...register("name", { required: true })}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="gender" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Gender {errors.gender && <span className="text-red-500">*</span>}
        </label>
        <select
          id="gender"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.gender ? "red" : "var(--medium-gray)" }}
          {...register("gender", { required: true })}
          onKeyDown={handleKeyDown}
        >
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="flex flex-col">
        <label htmlFor="dob" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Date of Birth {errors.dob && <span className="text-red-500">*</span>}
        </label>
        <input
          id="dob"
          type="date"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.dob ? "red" : "var(--medium-gray)" }}
          {...register("dob", { required: true })}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="dateOfTesting" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Date of Testing {errors.dateOfTesting && <span className="text-red-500">*</span>}
        </label>
        <input
          id="dateOfTesting"
          type="date"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{
            color: "var(--dark-gray)",
            borderColor: errors.dateOfTesting ? "red" : "var(--medium-gray)",
          }}
          {...register("dateOfTesting", { required: true })}
          onKeyDown={handleKeyDown}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="age" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Age
        </label>
        <input
          id="age"
          type="text"
          value={age ? `${age} years` : ""}
          readOnly
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
        />
      </div>

      <div className="flex flex-col">
        <label htmlFor="class" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Class {errors.class && <span className="text-red-500">*</span>}
        </label>
        <select
          id="class"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.class ? "red" : "var(--medium-gray)" }}
          {...register("class", { required: true })}
          onKeyDown={handleKeyDown}
        >
          <option value="">Select Class</option>
          {classOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col">
        <label htmlFor="informant" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Informant {errors.informant && <span className="text-red-500">*</span>}
        </label>
        <select
          id="informant"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.informant ? "red" : "var(--medium-gray)" }}
          {...register("informant", { required: true })}
          onKeyDown={handleKeyDown}
        >
          <option value="">Select Informant</option>
          <option value="father">Father</option>
          <option value="mother">Mother</option>
          <option value="parents">Parents</option>
          <option value="grand-parent">Grand Parent</option>
          <option value="guardian">Guardian</option>
          <option value="other">Other</option>
        </select>
      </div>

      {selectedInformant === "other" && (
        <div className="flex flex-col">
          <label htmlFor="otherInformant" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
            Specify Informant {errors.otherInformant && <span className="text-red-500">*</span>}
          </label>
          <input
            id="otherInformant"
            type="text"
            placeholder="e.g., caretaker, warden"
            className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
            style={{
              color: "var(--dark-gray)",
              borderColor: errors.otherInformant ? "red" : "var(--medium-gray)",
            }}
            {...register("otherInformant", {
              validate: (v) => (selectedInformant === "other" ? !!String(v || "").trim() : true),
            })}
            onKeyDown={handleKeyDown}
          />
        </div>
      )}

      <div className="flex flex-col">
        <label htmlFor="school" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          School {errors.school && <span className="text-red-500">*</span>}
        </label>
        <select
          id="school"
          className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
          style={{ color: "var(--dark-gray)", borderColor: errors.school ? "red" : "var(--medium-gray)" }}
          {...register("school", { required: true })}
          onKeyDown={handleKeyDown}
        >
          <option value="">Select School</option>
          {schoolOptions.map((option) => (
            <option key={option} value={option === "Other" ? "other" : option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      {selectedSchool === "other" && (
        <div className="flex flex-col">
          <label htmlFor="otherSchool" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
            Enter School Name {errors.otherSchool && <span className="text-red-500">*</span>}
          </label>
          <input
            id="otherSchool"
            type="text"
            placeholder="Enter school name"
            className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg transition-all duration-200"
            style={{ color: "var(--dark-gray)", borderColor: errors.otherSchool ? "red" : "var(--medium-gray)" }}
            {...register("otherSchool", {
              validate: (v) => (selectedSchool === "other" ? !!String(v || "").trim() : true),
            })}
            onKeyDown={handleKeyDown}
          />
        </div>
      )}

      <div className="flex flex-col">
        <label htmlFor="complaints" className="text-base font-medium" style={{ color: "var(--text-gray)" }}>
          Presenting Complaints
        </label>

        <div className="flex flex-wrap gap-2 mt-2 mb-2">
          {complaints.map((c, idx) => (
            <div key={idx} className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
              <span className="text-sm">{c}</span>
              <button
                type="button"
                onClick={() => setComplaints(complaints.filter((cc) => cc !== c))}
                className="text-red-500 hover:text-red-700"
              >
                x
              </button>
            </div>
          ))}
        </div>

        <div className="relative">
          <input
            id="complaints"
            type="text"
            value={complaintInput}
            onChange={(e) => setComplaintInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                const item = complaintInput.trim();
                if (item && !complaints.includes(item)) setComplaints([...complaints, item]);
                setComplaintInput("");
              }
            }}
            placeholder="Type or select complaint"
            className="block w-full px-4 py-3 mt-2 text-base text-gray-900 border rounded-lg"
            style={{ color: "var(--dark-gray)", borderColor: "var(--medium-gray)" }}
          />

          {complaintInput && (
            <ul className="absolute z-10 w-full bg-white border rounded-lg mt-1 max-h-40 overflow-y-auto shadow">
              {complaintSuggestions
                .filter(
                  (opt) =>
                    opt.toLowerCase().includes(complaintInput.toLowerCase()) &&
                    !complaints.includes(opt)
                )
                .map((opt, idx) => (
                  <li
                    key={idx}
                    onClick={() => {
                      setComplaints([...complaints, opt]);
                      setComplaintInput("");
                    }}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    {opt}
                  </li>
                ))}
            </ul>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          className="px-4 py-2 rounded-lg"
          style={{
            backgroundColor: isNextButtonPressed
              ? "#094B5C"
              : isNextButtonHovered
              ? "#0B5F73"
              : "#0E7490",
            color: "white",
            transition: "background-color 0.2s ease, transform 0.1s ease",
            transform: isNextButtonPressed ? "scale(0.98)" : "scale(1)",
          }}
          onClick={async () => {
            const fields = [
              "name",
              "gender",
              "dob",
              "dateOfTesting",
              "class",
              "informant",
              "school",
            ];
            if (selectedInformant === "other") fields.push("otherInformant");
            if (selectedSchool === "other") fields.push("otherSchool");
            const result = await trigger(fields);
            if (result) setActiveTab("tab2");
          }}
          disabled={!isValid}
          onMouseEnter={() => setIsNextButtonHovered(true)}
          onMouseLeave={() => setIsNextButtonHovered(false)}
          onMouseDown={() => setIsNextButtonPressed(true)}
          onMouseUp={() => setIsNextButtonPressed(false)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default PersonalDetailsTab;
