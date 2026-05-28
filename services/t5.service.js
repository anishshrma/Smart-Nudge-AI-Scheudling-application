const axios = require("axios");

const buildPrompt = (text, category) => {

    return `
You are an intelligent AI scheduler.

Analyze the uploaded content.

Generate:

Title
Description
Category
Priority

Generate a complete study or work schedule.

Every step must contain:

Date
Start Time
End Time
Task

Format:

Title:
Description:
Category:
Priority:

Step1_Date:
Step1_Start:
Step1_End:
Step1_Task:

Step2_Date:
Step2_Start:
Step2_End:
Step2_Task:

Text:
${text}
`;
};

exports.extractDetails = async (text, category) => {

    try {

        const prompt = buildPrompt(text, category);

        const response = await axios.post(
            process.env.T5_API_URL,
            {
                inputs: prompt
            }
        );

        const output =
            response.data[0]?.generated_text || "";

        return parseOutput(output);

    } catch (err) {

        console.log("T5 ERROR:", err.message);

        return {};
    }
};

const parseOutput = (text) => {

    const lines = text.split("\n");

    const data = {};

    const steps = [];

    lines.forEach(line => {

        const parts = line.split(":");

        if (parts.length >= 2) {

            const key =
                parts[0].trim();

            const value =
                parts.slice(1).join(":").trim();

            data[key] = value;
        }
    });

    let stepIndex = 1;

    while (data[`Step${stepIndex}_Task`]) {

        const start =
            data[`Step${stepIndex}_Start`] ||
            "04:00 PM";

        const end =
            data[`Step${stepIndex}_End`] ||
            "05:00 PM";

        const startParts =
            start.split(":");

        const endParts =
            end.split(":");

        const startMinuteSplit =
            startParts[1]?.split(" ") ||
            ["00", "PM"];

        const endMinuteSplit =
            endParts[1]?.split(" ") ||
            ["00", "PM"];

        steps.push({

            date:
                data[`Step${stepIndex}_Date`] || "",

            sh:
                startParts[0] || "04",

            sm:
                startMinuteSplit[0] || "00",

            sap:
                startMinuteSplit[1] || "PM",

            eh:
                endParts[0] || "05",

            em:
                endMinuteSplit[0] || "00",

            eap:
                endMinuteSplit[1] || "PM",

            work:
                data[`Step${stepIndex}_Task`] || ""
        });

        stepIndex++;
    }

    return {
        title:
            data.Title || "",

        description:
            data.Description || "",

        category:
            data.Category || "Exam",

        priority:
            data.Priority || "Medium",

        steps
    };
};