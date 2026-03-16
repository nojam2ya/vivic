import { z } from 'zod';

const designTokensSchema = z.record(z.string(), z.string().optional());

export const blockNodeSchema: z.ZodType<any> = z.lazy(() => z.object({
  id: z.string(),
  type: z.string(),
  props: z.record(z.string(), z.unknown()),
  tokens: designTokensSchema,
  children: z.array(blockNodeSchema),
}));

export const editorSchemaValidation = z.object({
  version: z.string(),
  projectName: z.string(),
  rootBlock: blockNodeSchema,
  metadata: z.object({
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});
