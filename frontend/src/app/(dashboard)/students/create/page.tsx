'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { studentService } from '@/services/student.service';
import { StudentInput } from '@/validators/student.validator';
import { StudentForm } from '@/components/forms/student-form';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';

export default function CreateStudentPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: StudentInput) => {
    setIsSubmitting(true);
    setError(null);

    try {
      await studentService.create(data);
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student application created successfully!');
      router.push('/students');
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to create student application. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Link href="/students" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">New Student Application</h1>
          <p className="text-sm text-gray-500 mt-1">Register a new child for term enrollment</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded-md max-w-lg">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm max-w-lg">
        <StudentForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
      </div>
    </div>
  );
}
