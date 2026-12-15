import dotenv from "dotenv";
import { ChatGroq } from "@langchain/groq";
import rl from "readline/promises";
import { stdin, stdout } from "process";

dotenv.config();

const readLine = rl.createInterface({
  input: stdin,
  output: stdout,
});

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  apiKey: process.env.GROQ_API_KEY,
  
});

while (true) {
  const userInput = await readLine.question("Enter your message: ");
  const aiMsg = await llm.stream([{
    role:"user",
    content:userInput
  }]);
  
  for await (const chunks of aiMsg){
    // console.log(chunks.content)
    process.stdout.write(chunks.content)
  }
  process.stdout.write("\n")
}
