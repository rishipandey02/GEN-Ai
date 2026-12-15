import { ChatMistralAI } from "@langchain/mistralai";
import dotenv from "dotenv";
import rl from "readline/promises";
import { HumanMessage, AIMessage,AIMessageChunk, SystemMessage, tool,createAgent } from "langchain";
import {tavily} from "@tavily/core"
import * as z from "zod"


dotenv.config();
const tavly = tavily({apiKey:process.env.TAVILY_API_KEY})

async function getLatestInformation({ query }) {
    const response = await tavly.search(query)
    const result = response.results
    const content = result.map(result => result.content).join('\n\n\n')
  return content;
}

const getLatestInformationTool = tool(
    getLatestInformation,
    {
        name:"get_latest_information",
        description:"Get Latest information about any topic",
        schema:z.object({
            query:z.string().describe("The topic to get latest information about")
        }),
    }
);

const readline = rl.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const model = new ChatMistralAI({
  model: "mistral-small-latest",
  apiKey: process.env.MISTRAL_API_KEY,
});

const agent = createAgent({
    model,
    tools:[getLatestInformation]
})

const messages = [
  new SystemMessage(`You are alex, you are joyful,senior software developer wo loves to explain things related to MERN
        current date is ${new Date().toLocaleDateString()}`),
];
while (true) {
  const userPrompt = await readline.question("Enter Your Question: ");
  messages.push(new HumanMessage(userPrompt));

  const stream = await agent.stream({
    messages,

  },{streamMode:"messages"});

  let aiResponse = "";

  for await (const [chunk] of stream) {
    if(chunk instanceof AIMessageChunk){process.stdout.write(chunk.text);
    aiResponse += chunk.text;}
  }
  messages.push(new AIMessage(aiResponse));

  process.stdout.write("\n");
}
