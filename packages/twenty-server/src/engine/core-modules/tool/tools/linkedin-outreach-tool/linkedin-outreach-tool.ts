import { Injectable, Logger } from '@nestjs/common';

import { generateText } from 'ai';

import { LinkedinOutreachToolInputZodSchema } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/linkedin-outreach-tool.schema';
import { buildLinkedinOutreachPrompt } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/utils/build-linkedin-outreach-prompt.util';
import { type LinkedinOutreachToolInput } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/types/linkedin-outreach-tool-input.type';
import { type ToolInput } from 'src/engine/core-modules/tool/types/tool-input.type';
import { type ToolOutput } from 'src/engine/core-modules/tool/types/tool-output.type';
import { type ToolExecutionContext } from 'src/engine/core-modules/tool/types/tool-execution-context.type';
import { type Tool } from 'src/engine/core-modules/tool/types/tool.type';
import { AiModelRegistryService } from 'src/engine/metadata-modules/ai/ai-models/services/ai-model-registry.service';

@Injectable()
export class LinkedinOutreachTool implements Tool {
  private readonly logger = new Logger(LinkedinOutreachTool.name);

  description =
    'Draft a personalized LinkedIn outreach message to initiate a conversation with a prospect. Analyzes the prospect (role, company, recent content) together with the sender context to script either a connection request note or an opening direct message. Returns the message text only; it does not send anything on LinkedIn.';
  inputSchema = LinkedinOutreachToolInputZodSchema;

  constructor(
    private readonly aiModelRegistryService: AiModelRegistryService,
  ) {}

  async execute(
    parameters: ToolInput,
    _context: ToolExecutionContext,
  ): Promise<ToolOutput> {
    const parsedInput =
      LinkedinOutreachToolInputZodSchema.safeParse(parameters);

    if (!parsedInput.success) {
      return {
        success: false,
        message: 'Failed to generate LinkedIn outreach message',
        error: parsedInput.error.issues
          .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
          .join(', '),
      };
    }

    const input: LinkedinOutreachToolInput = parsedInput.data;

    if (this.aiModelRegistryService.getAvailableModels().length === 0) {
      return {
        success: false,
        message: 'Failed to generate LinkedIn outreach message',
        error:
          'No AI models are available. Please configure at least one AI provider API key.',
      };
    }

    try {
      const registeredModel =
        this.aiModelRegistryService.resolveModelForAgent(null);

      const { system, prompt, characterLimit } =
        buildLinkedinOutreachPrompt(input);

      const { text } = await generateText({
        model: registeredModel.model,
        system,
        prompt,
      });

      const message = text.trim();

      const warnings =
        message.length > characterLimit
          ? [
              `The generated message is ${message.length} characters, which exceeds the ${characterLimit}-character limit for this message type.`,
            ]
          : undefined;

      this.logger.log(
        `LinkedIn ${input.messageType} drafted for ${input.prospectName}`,
      );

      return {
        success: true,
        message: `LinkedIn ${input.messageType} drafted for ${input.prospectName}`,
        result: {
          prospectName: input.prospectName,
          messageType: input.messageType,
          tone: input.tone,
          message,
          characterCount: message.length,
          characterLimit,
        },
        ...(warnings && { warnings }),
      };
    } catch (error) {
      this.logger.error(
        `Failed to generate LinkedIn outreach message: ${error}`,
      );

      return {
        success: false,
        message: 'Failed to generate LinkedIn outreach message',
        error:
          error instanceof Error
            ? error.message
            : 'Failed to generate LinkedIn outreach message',
      };
    }
  }
}
