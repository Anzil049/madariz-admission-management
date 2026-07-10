'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { admissionService } from '@/services/admission.service';
import { Student } from '@/services/student.service';
import { Check, ClipboardEdit, GraduationCap, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  created: 'bg-gray-100 text-gray-800 border-gray-200',
  fee_paid: 'bg-blue-50 text-blue-700 border-blue-200',
  slot_booked: 'bg-purple-50 text-purple-700 border-purple-200',
  exam_completed: 'bg-amber-50 text-amber-700 border-amber-200',
  admission_completed: 'bg-green-50 text-green-700 border-green-200',
};

const STATUS_LABELS: Record<string, string> = {
  created: 'Created',
  fee_paid: 'Fee Paid',
  slot_booked: 'Slot Booked',
  exam_completed: 'Exam Completed',
  admission_completed: 'Admitted',
};

export default function AdmissionsPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<'all' | 'pending_exam' | 'pending_course' | 'completed'>('all');
  
  // Scoring/Assignment modals states
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);
  const [modalType, setModalType] = useState<'score' | 'course' | null>(null);
  const [inputScore, setInputScore] = useState<number | ''>('');
  const [selectedCourse, setSelectedCourse] = useState<string>('Grade 1');
  const [isAbsent, setIsAbsent] = useState<boolean>(false);

  // Query
  const { data: applications, isLoading, error } = useQuery<Student[]>({
    queryKey: ['admissions'],
    queryFn: admissionService.getApplications,
  });

  // Mutations
  const scoreMutation = useMutation({
    mutationFn: ({ studentId, payload }: { studentId: string; payload: { score?: number; isAbsent?: boolean } }) =>
      admissionService.updateScore(studentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] });
      closeModals();
      toast.success('Exam marks updated successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update score');
    },
  });

  const courseMutation = useMutation({
    mutationFn: ({ studentId, course }: { studentId: string; course: string }) =>
      admissionService.assignCourse(studentId, course),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admissions'] });
      closeModals();
      toast.success('Course assigned successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to assign course');
    },
  });

  const closeModals = () => {
    setActiveStudentId(null);
    setModalType(null);
    setInputScore('');
    setSelectedCourse('Grade 1');
    setIsAbsent(false);
  };

  const handleScoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentId) return;
    if (!isAbsent && inputScore === '') return;
    
    scoreMutation.mutate({
      studentId: activeStudentId,
      payload: {
        score: isAbsent ? undefined : Number(inputScore),
        isAbsent,
      },
    });
  };

  const handleCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentId || !selectedCourse) return;
    courseMutation.mutate({ studentId: activeStudentId, course: selectedCourse });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-semibold">Failed to fetch applications.</p>
        <p className="text-sm mt-1">Please log in with appropriate authorization.</p>
      </div>
    );
  }

  // Filter logic
  const filteredApps = (applications || []).filter((app) => {
    if (filter === 'pending_exam') return app.status === 'slot_booked';
    if (filter === 'pending_course') return app.status === 'exam_completed';
    if (filter === 'completed') return app.status === 'admission_completed';
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Student Admission Board</h1>
        <p className="text-sm text-gray-500 mt-1">
          Review details, update entrance exam scores, and assign final courses
        </p>
      </div>

      {/* Tabs / Filter Navigation (Responsive: Segmented Control on Mobile, Border Underline on Desktop) */}
      <div className="flex flex-row overflow-x-auto pb-1 md:pb-0 scrollbar-none whitespace-nowrap bg-gray-100 md:bg-transparent p-1 md:p-0 rounded-xl md:rounded-none md:border-b md:border-gray-200 space-x-1 md:space-x-6 text-xs md:text-sm font-semibold w-full">
        {(
          [
            { id: 'all', label: 'All Applications', mobileLabel: 'All' },
            { id: 'pending_exam', label: 'Pending Exam Marks', mobileLabel: 'Pending Exam' },
            { id: 'pending_course', label: 'Pending Course Assignment', mobileLabel: 'Pending Course' },
            { id: 'completed', label: 'Admissions Completed', mobileLabel: 'Admitted' },
          ] as const
        ).map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex-shrink-0 px-3 md:px-0 py-2.5 md:py-0 md:pb-3 rounded-lg md:rounded-none transition-all ${
                isActive
                  ? 'bg-white md:bg-transparent text-indigo-700 md:text-indigo-600 md:border-b-2 md:border-indigo-600 shadow-sm md:shadow-none'
                  : 'text-gray-500 hover:text-gray-900 md:hover:text-gray-900'
              }`}
            >
              <span className="hidden md:inline">{tab.label}</span>
              <span className="inline md:hidden">{tab.mobileLabel}</span>
            </button>
          );
        })}
      </div>

      {/* Table grid */}
      {filteredApps.length === 0 ? (
        <div className="bg-white border border-gray-200 p-12 rounded-2xl text-center shadow-sm">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No applications match this filter</h3>
          <p className="text-sm text-gray-500 mt-1">There are no records in this workflow state.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-250 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Grade Applied</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Exam Score</th>
                  <th className="px-6 py-3">Course/Grade Assigned</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {filteredApps.map((app) => {
                  const badgeColor = STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800';
                  const label = STATUS_LABELS[app.status] || app.status;

                  return (
                    <tr key={app._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-900">{app.name}</td>
                      <td className="px-6 py-4">{app.applyingGrade}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeColor}`}>
                          {label}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-bold">
                        {app.examScore !== undefined ? `${app.examScore} / 100` : '-'}
                      </td>
                      <td className="px-6 py-4 font-semibold text-indigo-950">
                        {app.assignedCourse || '-'}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {app.status === 'slot_booked' && (
                          <button
                            onClick={() => {
                              setActiveStudentId(app._id);
                              setModalType('score');
                            }}
                            className="inline-flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-900 bg-indigo-50 border border-indigo-100 px-2.5 py-1.5 rounded"
                          >
                            <ClipboardEdit className="h-3.5 w-3.5" />
                            <span>Update Score</span>
                          </button>
                        )}

                        {app.status === 'exam_completed' && (
                          <button
                            onClick={() => {
                              setActiveStudentId(app._id);
                              setModalType('course');
                              setSelectedCourse(app.applyingGrade); // Default to what they applied for
                            }}
                            className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 hover:text-emerald-900 bg-emerald-50 border border-emerald-100 px-2.5 py-1.5 rounded"
                          >
                            <GraduationCap className="h-3.5 w-3.5" />
                            <span>Assign Course</span>
                          </button>
                        )}

                        {app.status === 'admission_completed' && (
                          <span className="inline-flex items-center space-x-1 text-xs font-semibold text-green-700 bg-green-50 px-2 py-1 rounded">
                            <Check className="h-3.5 w-3.5" />
                            <span>Admission Finished</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className="grid grid-cols-1 gap-4 md:hidden">
            {filteredApps.map((app) => {
              const badgeColor = STATUS_COLORS[app.status] || 'bg-gray-100 text-gray-800';
              const label = STATUS_LABELS[app.status] || app.status;

              return (
                <div key={app._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-gray-950">{app.name}</h4>
                      <p className="text-xs text-gray-500 mt-1">Applying for: {app.applyingGrade}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeColor}`}>
                      {label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 py-3 text-xs">
                    <div>
                      <span className="text-gray-400 block uppercase font-semibold text-[9px]">Exam Score</span>
                      <span className="font-mono font-bold text-gray-950 mt-0.5 block">
                        {app.examScore !== undefined ? `${app.examScore} / 100` : '-'}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block uppercase font-semibold text-[9px]">Assigned Course</span>
                      <span className="font-semibold text-indigo-950 mt-0.5 block">
                        {app.assignedCourse || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    {app.status === 'slot_booked' && (
                      <button
                        onClick={() => {
                          setActiveStudentId(app._id);
                          setModalType('score');
                        }}
                        className="w-full text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold py-2 rounded-lg text-indigo-600 hover:text-indigo-900 bg-indigo-50 border border-indigo-100"
                      >
                        <ClipboardEdit className="h-3.5 w-3.5" />
                        <span>Update Score</span>
                      </button>
                    )}

                    {app.status === 'exam_completed' && (
                      <button
                        onClick={() => {
                          setActiveStudentId(app._id);
                          setModalType('course');
                          setSelectedCourse(app.applyingGrade);
                        }}
                        className="w-full text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold py-2 rounded-lg text-emerald-600 hover:text-emerald-900 bg-emerald-50 border border-emerald-100"
                      >
                        <GraduationCap className="h-3.5 w-3.5" />
                        <span>Assign Course</span>
                      </button>
                    )}

                    {app.status === 'admission_completed' && (
                      <span className="w-full text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold py-2 rounded-lg text-green-700 bg-green-50 border border-green-100 animate-in fade-in duration-100">
                        <Check className="h-3.5 w-3.5" />
                        <span>Admission Finished</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Enter Marks Dialog/Modal */}
      {modalType === 'score' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-gray-900">Enter Exam Marks</h3>
            <p className="text-xs text-gray-500 mt-1">Provide entrance test score (0 - 100) for this student application.</p>
            <form onSubmit={handleScoreSubmit} className="mt-4 space-y-4">
              <div className="flex items-center space-x-2 mb-2 bg-gray-50 p-2.5 rounded-lg border border-gray-250">
                <input
                  type="checkbox"
                  id="isAbsent"
                  checked={isAbsent}
                  onChange={(e) => setIsAbsent(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <label htmlFor="isAbsent" className="text-xs font-semibold text-gray-700 select-none cursor-pointer">
                  Student was absent from the exam
                </label>
              </div>

              {!isAbsent && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Score Mark</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    placeholder="e.g. 85"
                    value={inputScore}
                    onChange={(e) => setInputScore(e.target.value === '' ? '' : Number(e.target.value))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModals}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={scoreMutation.isPending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold disabled:bg-indigo-400"
                >
                  {scoreMutation.isPending ? 'Saving...' : 'Save Marks'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Course Dialog/Modal */}
      {modalType === 'course' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-gray-200 max-w-md w-full p-6 shadow-xl animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-lg font-bold text-gray-900">Assign Enrollment Course</h3>
            <p className="text-xs text-gray-500 mt-1">Select the grade level class course assignment for this student.</p>
            <form onSubmit={handleCourseSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Select Class Course</label>
                <select
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200"
                >
                  <option value="Grade 1">Grade 1</option>
                  <option value="Grade 2">Grade 2</option>
                  <option value="Grade 3">Grade 3</option>
                  <option value="Grade 4">Grade 4</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={closeModals}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={courseMutation.isPending}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-semibold disabled:bg-emerald-400"
                >
                  {courseMutation.isPending ? 'Assigning...' : 'Assign Class'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
