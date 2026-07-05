// make me a simple calculator

import { GoogleGenAI } from "@google/genai";
import readlineSync from 'readline-sync';
import { exec } from "child_process";
import { promisify } from "util";
import os from 'os';

import fs from "fs";

const platform = os.platform();

const asyncExecute = promisify(exec);

const History = [];
const ai = new GoogleGenAI({ apiKey: "" });


//  Tool create karte hai, jo kisi bhi terminal/ shell command ko execute kar sakta hai

async function executeCommand({command}) {
     
    try{
    const {stdout, stderr} = await asyncExecute(command);

    if(stderr){
        return `Error: ${stderr}`
    }

    return `Success: ${stdout} || Task executed completely`

    }
    catch(error){
      
      return `Error: ${error}`
    }
    
}

function writeFile({ path, content }) {

    try {

        fs.writeFileSync(path, content, "utf8");

        return `Successfully wrote to ${path}`;

    }

    catch (error) {

        return `Error: ${error.message}`;

    }

}

function createDirectory({ path }) {

    try {

        fs.mkdirSync(path, {
            recursive: true
        });

        return `Directory ${path} created`;

    }
    catch (err) {

        return err.message;

    }

}



const executeCommandDeclaration = {
    name: "executeCommand",
    description:"Execute terminal commands only. Use this tool for commands like mkdir, npm install, npm run dev, git, node, npx and other shell commands. Do NOT use this tool to write the contents of source code files.",
    parameters:{
        type:'OBJECT',
        properties:{
            command:{
                type:'STRING',
                description: 'It will be a single terminal command. Ex: "mkdir calculator"'
            },
        },
        required: ['command']   
    }

}

const writeFileDeclaration = {
    name: "writeFile",
    description: "Create or overwrite a file with the provided content. Use this tool whenever you need to write HTML, CSS, JavaScript, JSON, Markdown, or any source code.",
    parameters: {
        type: "OBJECT",
        properties: {
            path: {
                type: "STRING",
                description: "Path of the file."
            },
            content: {
                type: "STRING",
                description: "Content to write into the file."
            }
        },
        required: ["path", "content"]
    }
}

const createDirectoryDeclaration = {
    name: "createDirectory",
    description: "Create a directory if it does not already exist.",
    parameters: {
        type: "OBJECT",
        properties: {
            path: {
                type: "STRING",
                description: "The directory path to create."
            }
        },
        required: ["path"]
    }
}


const availableTools = {
    createDirectory,
    executeCommand,
    writeFile

}



async function runAgent(userProblem) {

    History.push({
            role:'user',
            parts:[{text:userProblem}]
    });

   
    while(true){

        let response;
        
        try{

            console.log("Tools registered:");
            console.log([
                executeCommandDeclaration.name,
                writeFileDeclaration.name
            ]);

            response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: History,
                config: {
                    systemInstruction: `You are an expert AI agent specializing in automated frontend web development. Your goal is to build a complete, functional frontend for a website based on the user's request. You have access to two tools:

                    You have access to three tools.

                    1. createDirectory
                    - Use this whenever a new folder needs to be created.
                    - Never use executeCommand to create directories.

                    2. writeFile
                    - Use this whenever you need to create or overwrite HTML, CSS, JavaScript, JSON, Markdown or any source code file.
                    - The file is automatically created if it does not exist.

                    3. executeCommand
                    - Use ONLY for commands that must run in a terminal, such as:
                    - npm install
                    - npm run dev
                    - git
                    - node
                    - npx

                    Your user's operating system is: ${platform}

                    <-- Core Mission -->

                    Your objective is to complete the user's request using as FEW Gemini responses as possible.

                    Before responding, think about ALL the commands required for the current stage.

                    If several operations are independent, return all required tool calls in the same response. Use the appropriate tool for each task.

                    Examples:

                    - Use executeCommand to create a directory.

                    - Use writeFile to create or overwrite index.html.

                    - Use writeFile to create or overwrite style.css.

                    - Use writeFile to create or overwrite script.js.

                    - If multiple tool calls are independent, return them together.

                    Only ask for another model response when you actually need information from the previous command.

                    If a command fails, analyze the error and return corrected commands.


        
                    <-- Standard Project Plan -->



                    1. Create the project directory using createDirectory.

                    2. Use writeFile for every source code file.
                    The writeFile tool creates the file automatically if it does not already exist.
                    Never create empty source code files using executeCommand.

                    3. Use executeCommand only for terminal tasks like npm install, npm run dev, git, mkdir, etc.

                    4. Once everything is finished, reply with a summary of what you created.

                    <-- Final Step -->
                    Once all files are created and validated, your final response MUST be a plain text message to the user, summarizing what you did and where the files are located. Do not call any more tools at this point.
                    `,
                

                    tools: [{
                        functionDeclarations: [
                            createDirectoryDeclaration,
                            writeFileDeclaration,
                            executeCommandDeclaration
                        ]
                    }],


                },
            });

            console.log("========== RAW RESPONSE ==========");
            console.dir(response, { depth: null });
            console.log("==================================");

        }
        catch(error){

            console.log(error.message);
            break;

        }


        if (response.functionCalls && response.functionCalls.length > 0) { // making multiple function calls after a response from the LLM

            console.log(response.functionCalls);

            for (const functionCall of response.functionCalls) {

                const { name, args } = functionCall;

                const funCall = availableTools[name];

                const result = await funCall(args);

                console.log(result);

                const functionResponsePart = {
                    name: name,
                    response: {
                        result: result,
                    },
                };

                History.push({
                    role: "model",
                    parts: [
                        {
                            functionCall: functionCall,
                        },
                    ],
                });

                History.push({
                    role: "user",
                    parts: [
                        {
                            functionResponse: functionResponsePart,
                        },
                    ],
                });
            }

        }
        
        else{

            History.push({
                role:'model',
                parts:[{text:response.text}]
            })
            console.log(response.text);
            break;
        }


    }




}


async function main() {

  console.log("I am an AI_AGENT: let's create a website");
  const userProblem = readlineSync.question("Ask me anything--> ");
  await runAgent(userProblem);
  main();

}


main();
