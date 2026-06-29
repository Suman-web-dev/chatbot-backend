import readline from "node:readline/promises"
import Groq from "groq-sdk";
import { tavily } from "@tavily/core";

const tavly = tavily({ apiKey: process.env.TAVILY_API_KEY })
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function generate(userMessage) {
  // const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const messages = [
    {
      role: "system",
      content: `You are a smart personal assistant.
      if you know answer to question answer it directly in plain english.
      if the answer require real time , or up to date information or if you do not know the answer, use available toll to find it
Use have access to use following tools: searchWeb:(query: string) use this to search the internet for current or unknown information. 
Decide when to use own knowledge and when to use tool.
Do not mention tool until not needed.

Examples:
Q. What is the wherather in mumbai right now ?
A. Use the latest tool and find current wheather

Q. What is the Capital of france ?
A. The Capital of france is paris

Q. Tell me latest IT news?
A. Use search tool to get latest news.
const date and time: ${new Date().toUTCString()}`
    },

  ];

 
   
    messages.push({
      role: "user",
      content: userMessage,

    })
    while (true) {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0,
        messages: messages,



        "tools": [
          {
            "type": "function",
            "function": {
              "name": "webSearch",
              "description": "Search the latest information and realtime data",
              "parameters": {
                "type": "object",
                "properties": {
                  "query": {
                    "type": "string",
                    "description": "Search query to perform search"
                  },

                },
                "required": ["query"]
              }
            }
          }
        ],
        tool_choice: 'auto'
      });

      messages.push(completion.choices[0].message)
      const toolCalls = completion.choices[0].message.tool_calls

      if (!toolCalls) {
        return completion.choices[0].message.content;
        
      }
      for (const tool of toolCalls) {
        // console.log(`tool`,tool);
        const funcName = tool.function.name;
        const functionParam = tool.function.arguments;

        if (funcName === 'webSearch') {
          const toolResult = await webSearch(JSON.parse(functionParam));
          // console.log(`Tool Result:`, toolResult);

          messages.push({
            tool_call_id: tool.id,
            role: 'tool',
            name: funcName,
            content: toolResult,
          })
        }
      }
    }
  }




  // console.log(
  //   JSON.stringify(
  //     completion.choices[0].message,
  //     null,
  //     2
  //   )
  // );




async function webSearch({ query }) {
  console.log("calling web search");
  const response = await tavly.search(query);
  // console.log("Resposne", response);

  const finalResult = response.results.map((result) => result.content).join('\n\n');
  // console.log("final result :", finalResult);

  return finalResult;
}