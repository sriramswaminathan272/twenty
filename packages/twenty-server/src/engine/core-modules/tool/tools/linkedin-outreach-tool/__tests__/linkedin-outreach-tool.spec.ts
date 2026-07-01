import { Test, type TestingModule } from '@nestjs/testing';

import { generateText } from 'ai';

import { LinkedinOutreachTool } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/linkedin-outreach-tool';
import { type ToolInput } from 'src/engine/core-modules/tool/types/tool-input.type';
import { AiModelRegistryService } from 'src/engine/metadata-modules/ai/ai-models/services/ai-model-registry.service';

jest.mock('ai', () => ({
  generateText: jest.fn(),
}));

const mockGenerateText = generateText as jest.Mock;

const baseInput: ToolInput = {
  prospectName: 'Jane Doe',
  prospectHeadline: 'VP of Sales at Acme',
  prospectContent: 'Just posted about scaling a RevOps team past 50 reps.',
  senderContext: 'I build CRM tooling for fast-growing sales teams.',
  outreachGoal: 'book a 15-minute intro call',
  messageType: 'connection_request',
  tone: 'warm',
};

describe('LinkedinOutreachTool', () => {
  let tool: LinkedinOutreachTool;
  let mockGetAvailableModels: jest.Mock;
  let mockResolveModelForAgent: jest.Mock;

  beforeEach(async () => {
    jest.clearAllMocks();

    mockGetAvailableModels = jest.fn().mockReturnValue([{ modelId: 'model-1' }]);
    mockResolveModelForAgent = jest
      .fn()
      .mockReturnValue({ model: { id: 'model-1' } });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LinkedinOutreachTool,
        {
          provide: AiModelRegistryService,
          useValue: {
            getAvailableModels: mockGetAvailableModels,
            resolveModelForAgent: mockResolveModelForAgent,
          },
        },
      ],
    }).compile();

    tool = module.get(LinkedinOutreachTool);
  });

  it('generates a message when a model is available', async () => {
    mockGenerateText.mockResolvedValue({ text: '  Hi Jane, loved your post.  ' });

    const result = await tool.execute(baseInput, { workspaceId: 'workspace-1' });

    expect(result.success).toBe(true);
    expect(mockGenerateText).toHaveBeenCalledTimes(1);
    expect(result.result).toMatchObject({
      prospectName: 'Jane Doe',
      messageType: 'connection_request',
      message: 'Hi Jane, loved your post.',
    });
    expect(result.warnings).toBeUndefined();
  });

  it('fails without calling the model when no AI models are available', async () => {
    mockGetAvailableModels.mockReturnValue([]);

    const result = await tool.execute(baseInput, { workspaceId: 'workspace-1' });

    expect(result.success).toBe(false);
    expect(result.error).toContain('No AI models are available');
    expect(mockGenerateText).not.toHaveBeenCalled();
  });

  it('fails validation when the prospect name is missing', async () => {
    const result = await tool.execute(
      { messageType: 'connection_request' },
      { workspaceId: 'workspace-1' },
    );

    expect(result.success).toBe(false);
    expect(mockGenerateText).not.toHaveBeenCalled();
  });

  it('warns when a connection request exceeds the character limit', async () => {
    mockGenerateText.mockResolvedValue({ text: 'a'.repeat(400) });

    const result = await tool.execute(baseInput, { workspaceId: 'workspace-1' });

    expect(result.success).toBe(true);
    expect(result.warnings?.[0]).toContain('exceeds the 300-character limit');
  });
});
