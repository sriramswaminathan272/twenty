import { isNonEmptyString } from 'twenty-shared/utils';

import {
  LINKEDIN_CONNECTION_REQUEST_CHARACTER_LIMIT,
  LINKEDIN_OPENING_MESSAGE_CHARACTER_LIMIT,
} from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/constants/linkedin-outreach.constants';
import { type LinkedinOutreachToolInput } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/types/linkedin-outreach-tool-input.type';

type LinkedinOutreachPrompt = {
  system: string;
  prompt: string;
  characterLimit: number;
};

export const buildLinkedinOutreachPrompt = (
  input: LinkedinOutreachToolInput,
): LinkedinOutreachPrompt => {
  const isConnectionRequest = input.messageType === 'connection_request';

  const characterLimit = isConnectionRequest
    ? LINKEDIN_CONNECTION_REQUEST_CHARACTER_LIMIT
    : LINKEDIN_OPENING_MESSAGE_CHARACTER_LIMIT;

  const messageTypeDescription = isConnectionRequest
    ? `a LinkedIn connection request note (a first touch to get the connection accepted). It MUST stay within ${characterLimit} characters.`
    : `an opening LinkedIn direct message to start a conversation. Keep it within ${characterLimit} characters.`;

  const system = [
    'You are an expert B2B sales development representative who writes personalized LinkedIn outreach.',
    `Write ${messageTypeDescription}`,
    `Use a ${input.tone} tone.`,
    'Rules:',
    '- Open with a specific, genuine reason for reaching out drawn from the prospect context provided. Never use generic flattery.',
    '- Reference the recent content or the prospect\'s role when it is provided; do not invent facts that are not given.',
    '- Sound human and conversational, not like a template or a mass blast.',
    '- End with a low-friction next step aligned with the outreach goal.',
    '- Return ONLY the message text, with no subject line, quotation marks, or commentary.',
  ].join('\n');

  const details: string[] = [`Prospect name: ${input.prospectName}`];

  if (isNonEmptyString(input.prospectHeadline)) {
    details.push(`Prospect headline/role: ${input.prospectHeadline}`);
  }

  if (isNonEmptyString(input.prospectCompany)) {
    details.push(`Prospect company: ${input.prospectCompany}`);
  }

  if (isNonEmptyString(input.prospectContent)) {
    details.push(
      `Recent content / profile to personalize around:\n${input.prospectContent}`,
    );
  }

  if (isNonEmptyString(input.senderContext)) {
    details.push(`About the sender (starter): ${input.senderContext}`);
  }

  if (isNonEmptyString(input.outreachGoal)) {
    details.push(`Goal of the outreach: ${input.outreachGoal}`);
  }

  const prompt = [
    'Draft the outreach message using the following context:',
    '',
    details.join('\n'),
  ].join('\n');

  return { system, prompt, characterLimit };
};
