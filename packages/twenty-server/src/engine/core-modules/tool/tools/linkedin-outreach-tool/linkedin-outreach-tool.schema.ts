import { z } from 'zod';

// Generates the message text only. Delivering it on LinkedIn is out of scope.
export const LinkedinOutreachToolInputZodSchema = z.object({
  prospectName: z
    .string()
    .describe('Full name of the prospect to reach out to.'),
  prospectHeadline: z
    .string()
    .describe(
      "The prospect's LinkedIn headline, job title, or role (e.g. 'VP of Sales at Acme').",
    )
    .optional(),
  prospectCompany: z
    .string()
    .describe("The prospect's current company.")
    .optional(),
  prospectContent: z
    .string()
    .describe(
      "Recent content to analyze and personalize around: a recent post, article, comment, or an excerpt of the prospect's profile. This is the primary signal used to make the message feel specific and non-generic.",
    )
    .optional(),
  senderContext: z
    .string()
    .describe(
      "The sender's own context or 'starter': who the sender is, what they do, and why they are relevant to the prospect. Used to ground the message in a genuine reason to connect.",
    )
    .optional(),
  outreachGoal: z
    .string()
    .describe(
      'The goal or call to action for the conversation (e.g. book an intro call, explore a partnership, invite to an event).',
    )
    .optional(),
  messageType: z
    .enum(['connection_request', 'opening_message'])
    .describe(
      "'connection_request' produces a short note that fits LinkedIn's 300-character limit; 'opening_message' produces a slightly longer first direct message.",
    )
    .default('connection_request'),
  tone: z
    .enum(['professional', 'casual', 'warm', 'direct'])
    .describe('The tone of voice for the message.')
    .default('professional'),
});
