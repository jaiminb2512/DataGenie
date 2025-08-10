import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, ExternalLink } from 'lucide-react';
import { createEntrySchema, type CreateEntryFormData } from '../lib/validations';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export const AddEntryPage: React.FC = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CreateEntryFormData>({
    resolver: zodResolver(createEntrySchema),
  });

  const onSubmit = async (data: CreateEntryFormData) => {
    setIsSubmitting(true);
    try {
      await apiService.createEntry(data);
      toast.success('Entry created successfully!');
      reset();
      navigate('/entries');
    } catch (error) {
      console.error('Create entry error:', error);
      toast.error('Failed to create entry. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className=" mx-auto">
      <div className="card">
        <div className="flex items-center mb-6">
          <Plus className="w-6 h-6 mr-2 text-primary-600" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">Add New Entry</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Title *
            </label>
            <input
              {...register('title')}
              type="text"
              id="title"
              placeholder="Enter entry title..."
              className="input"
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description *
            </label>
            <textarea
              {...register('description')}
              id="description"
              rows={4}
              placeholder="Enter detailed description..."
              className="input resize-none"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="referenceLink" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Reference Link (Optional)
            </label>
            <div className="relative">
              <ExternalLink className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                {...register('referenceLink')}
                type="url"
                id="referenceLink"
                placeholder="https://example.com"
                className="input pl-10"
              />
            </div>
            {errors.referenceLink && (
              <p className="mt-1 text-sm text-red-600">{errors.referenceLink.message}</p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary px-6 py-2 flex-1 disabled:opacity-50"
            >
              {isSubmitting ? 'Creating...' : 'Create Entry'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/entries')}
              className="btn-outline px-6 py-2 flex-1 sm:flex-none"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; 