// Synthesize voice from decoded thought to provide auditory feedback.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const SynthesizeVoiceFromDecodedThoughtInputSchema = z.object({
  decodedThought: z.string().describe('The decoded thought to synthesize into voice.'),
});
export type SynthesizeVoiceFromDecodedThoughtInput =
  z.infer<typeof SynthesizeVoiceFromDecodedThoughtInputSchema>;

const SynthesizeVoiceFromDecodedThoughtOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe('The audio data URI of the synthesized voice in WAV format.'),
});
export type SynthesizeVoiceFromDecodedThoughtOutput =
  z.infer<typeof SynthesizeVoiceFromDecodedThoughtOutputSchema>;

export async function synthesizeVoiceFromDecodedThought(
  input: SynthesizeVoiceFromDecodedThoughtInput
): Promise<SynthesizeVoiceFromDecodedThoughtOutput> {
  return synthesizeVoiceFromDecodedThoughtFlow(input);
}

const synthesizeVoiceFromDecodedThoughtFlow = ai.defineFlow(
  {
    name: 'synthesizeVoiceFromDecodedThoughtFlow',
    inputSchema: SynthesizeVoiceFromDecodedThoughtInputSchema,
    outputSchema: SynthesizeVoiceFromDecodedThoughtOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: input.decodedThought,
    });

    if (!media) {
      throw new Error('No media returned from TTS model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const audioDataUri = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

    return {audioDataUri};
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
