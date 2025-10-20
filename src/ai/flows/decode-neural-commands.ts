'use server';

/**
 * @fileOverview This file defines a Genkit flow for decoding neural commands.
 *
 * It takes a text input representing a brain thought command and uses an LLM to
 * parse the command and extract relevant information such as the action to perform
 * and any associated parameters (e.g., contact name, message content, app name).
 *
 * The flow returns a structured object containing the decoded command information.
 *
 * @interface DecodeNeuralCommandsInput - The input type for the decodeNeuralCommands function.
 * @interface DecodeNeuralCommandsOutput - The return type for the decodeNeuralCommands function.
 * @function decodeNeuralCommands - A function that takes a DecodeNeuralCommandsInput and returns a Promise of DecodeNeuralCommandsOutput.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DecodeNeuralCommandsInputSchema = z.object({
  thought: z
    .string()
    .describe("The brain thought command to decode, e.g., 'call dominika', 'send message hello', 'open camera'."),
});
export type DecodeNeuralCommandsInput = z.infer<typeof DecodeNeuralCommandsInputSchema>;

const DecodeNeuralCommandsOutputSchema = z.object({
  action: z
    .string()
    .describe("The action to perform, e.g., 'call', 'send_message', 'open_app'."),
  contactName: z
    .string()
    .optional()
    .describe("The name of the contact to call or message, if applicable."),
  messageContent: z
    .string()
    .optional()
    .describe("The content of the message to send, if applicable."),
  appName: z
    .string()
    .optional()
    .describe("The name of the app to open, if applicable."),
});
export type DecodeNeuralCommandsOutput = z.infer<typeof DecodeNeuralCommandsOutputSchema>;

export async function decodeNeuralCommands(input: DecodeNeuralCommandsInput): Promise<DecodeNeuralCommandsOutput> {
  return decodeNeuralCommandsFlow(input);
}

const decodeNeuralCommandsPrompt = ai.definePrompt({
  name: 'decodeNeuralCommandsPrompt',
  input: {schema: DecodeNeuralCommandsInputSchema},
  output: {schema: DecodeNeuralCommandsOutputSchema},
  prompt: `You are a neural command decoder. Your task is to parse brain thought commands and extract relevant information.

  Analyze the following thought and determine the action to perform, any associated contact name, message content, or app name.

  Thought: {{{thought}}}

  Return the information in the following JSON format:
  {
    "action": "<action_to_perform>",
    "contactName": "<contact_name>",
    "messageContent": "<message_content>",
    "appName": "<app_name>"
  }

  If a field is not applicable, leave it blank. For example, if the thought is "call dominika", the JSON should be:
  {
    "action": "call",
    "contactName": "dominika"
  }

  If the thought is "send message hello", the JSON should be:
  {
    "action": "send_message",
    "messageContent": "hello"
  }

  If the thought is "open camera", the JSON should be:
  {
    "action": "open_app",
    "appName": "camera"
  }

  Ensure that the output is valid JSON.
`,
});

const decodeNeuralCommandsFlow = ai.defineFlow(
  {
    name: 'decodeNeuralCommandsFlow',
    inputSchema: DecodeNeuralCommandsInputSchema,
    outputSchema: DecodeNeuralCommandsOutputSchema,
  },
  async input => {
    const {output} = await decodeNeuralCommandsPrompt(input);
    return output!;
  }
);
