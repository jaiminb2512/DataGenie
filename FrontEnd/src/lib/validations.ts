import { z } from 'zod';

export const createEntrySchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description must be less than 1000 characters'),
  referenceLink: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export const updateEntrySchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title must be less than 100 characters').optional(),
  description: z.string().min(1, 'Description is required').max(1000, 'Description must be less than 1000 characters').optional(),
  referenceLink: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export const searchSchema = z.object({
  query: z.string().min(1, 'Search query is required'),
});

export type CreateEntryFormData = z.infer<typeof createEntrySchema>;
export type UpdateEntryFormData = z.infer<typeof updateEntrySchema>;
export type SearchFormData = z.infer<typeof searchSchema>; 