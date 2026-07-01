import { type z } from 'zod';

import { type LinkedinOutreachToolInputZodSchema } from 'src/engine/core-modules/tool/tools/linkedin-outreach-tool/linkedin-outreach-tool.schema';

export type LinkedinOutreachToolInput = z.infer<
  typeof LinkedinOutreachToolInputZodSchema
>;
