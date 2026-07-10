'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { studentSchema, StudentInput } from '@/validators/student.validator';
import { FormField } from './form-field';

interface StudentFormProps {
  initialData?: Partial<StudentInput> & { status?: string };
  onSubmit: (data: StudentInput) => Promise<void>;
  isSubmitting?: boolean;
}

export const StudentForm: React.FC<StudentFormProps> = ({
  initialData,
  onSubmit,
  isSubmitting = false,
}) => {
  const isReadOnly = initialData?.status && initialData.status !== 'created';

  // Format date of birth correctly for HTML5 date input (YYYY-MM-DD)
  const defaultDob = initialData?.dob
    ? new Date(initialData.dob).toISOString().split('T')[0]
    : '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentInput>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: initialData?.name || '',
      dob: defaultDob,
      gender: initialData?.gender || 'male',
      previousSchool: initialData?.previousSchool || '',
      applyingGrade: initialData?.applyingGrade || 'Grade 1',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-lg">
      {isReadOnly && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded-md mb-4">
          <p className="text-sm text-yellow-700">
            This student application is currently read-only because the registration fee has already been paid.
          </p>
        </div>
      )}

      <FormField
        label="Student Full Name"
        name="name"
        placeholder="Jane Doe"
        disabled={isReadOnly || isSubmitting}
        register={register('name')}
        error={errors.name}
      />

      <FormField
        label="Date of Birth"
        name="dob"
        type="date"
        disabled={isReadOnly || isSubmitting}
        register={register('dob')}
        error={errors.dob}
      />

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Gender
        </label>
        <select
          {...register('gender')}
          disabled={isReadOnly || isSubmitting}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        {errors.gender && (
          <p className="mt-1 text-xs text-red-500">{errors.gender.message}</p>
        )}
      </div>

      <FormField
        label="Previous School"
        name="previousSchool"
        placeholder="Greenwood Academy"
        disabled={isReadOnly || isSubmitting}
        register={register('previousSchool')}
        error={errors.previousSchool}
      />

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Applying Grade
        </label>
        <select
          {...register('applyingGrade')}
          disabled={isReadOnly || isSubmitting}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        >
          <option value="Grade 1">Grade 1</option>
          <option value="Grade 2">Grade 2</option>
          <option value="Grade 3">Grade 3</option>
          <option value="Grade 4">Grade 4</option>
        </select>
        {errors.applyingGrade && (
          <p className="mt-1 text-xs text-red-500">{errors.applyingGrade.message}</p>
        )}
      </div>

      {!isReadOnly && (
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Saving Application...' : 'Save Student Application'}
        </button>
      )}
    </form>
  );
};
