import { GoogleGenAI } from "@google/genai";

try{

    

console.log("Experiment started...");

const ai = new GoogleGenAI({
    apiKey: ""
});

const createDirectoryDeclaration = {
    name: "createDirectory",
    description: "Create a directory.",
    parameters: {
        type: "OBJECT",
        properties: {
            path: {
                type: "STRING"
            }
        },
        required: ["path"]
    }
};

const writeFileDeclaration = {
    name: "writeFile",
    description: "Write content to a file.",
    parameters: {
        type: "OBJECT",
        properties: {
            path: {
                type: "STRING"
            },
            content: {
                type: "STRING"
            }
        },
        required: ["path", "content"]
    }
};

console.log("Calling Gemini...");


const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",

    contents: "Create a simple calculator project.",

    config: {
        tools: [{
            functionDeclarations: [
                createDirectoryDeclaration,
                writeFileDeclaration
            ]
        }]
    }
});

console.log("Gemini replied!");

console.dir(response, { depth: null });
}

catch (err) {

    console.error(err);

}