'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { studentService, Student } from '@/services/student.service';
import { Plus, Edit2, CreditCard, Calendar, Eye } from 'lucide-react';

const STATUS_COLORS: Record<string, string> = {
  created: 'bg-gray-100 text-gray-800 border-gray-200',
  fee_paid: 'bg-blue-50 text-blue-700 border-blue-200',
  slot_booked: 'bg-purple-50 text-purple-700 border-purple-200',
  exam_completed: 'bg-amber-50 text-amber-700 border-amber-200',
  admission_completed: 'bg-green-50 text-green-700 border-green-200',
};

const STATUS_LABELS: Record<string, string> = {
  created: 'Application Created',
  fee_paid: 'Registration Fee Paid',
  slot_booked: 'Entrance Exam Slot Booked',
  exam_completed: 'Entrance Exam Completed',
  admission_completed: 'Admission Completed',
};

export default function StudentListPage() {
  const {
    data: students,
    isLoading,
    error,
  } = useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: studentService.getAll,
  });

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
        <p className="text-sm mt-1">Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Student Applications</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage your student admission applications</p>
        </div>
        <Link
          href="/students/create"
          className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Application</span>
        </Link>
      </div>

      {students && students.length > 0 && (
        <div className="flex flex-row overflow-x-auto pb-3 gap-5 scrollbar-none whitespace-nowrap min-w-full md:grid md:grid-cols-3 md:overflow-x-visible md:pb-0">
          <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm flex items-center justify-between flex-shrink-0 w-64 md:w-auto">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Total Applications</span>
              <span className="text-2xl font-extrabold text-gray-950 mt-1 block">{students.length}</span>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-700 rounded-xl">
              <FileSpreadsheetIcon className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm flex items-center justify-between flex-shrink-0 w-64 md:w-auto">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Pending Exams</span>
              <span className="text-2xl font-extrabold text-gray-950 mt-1 block">
                {students.filter(s => s.status === 'slot_booked').length}
              </span>
            </div>
            <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
              <Calendar className="h-6 w-6" />
            </div>
          </div>

          <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm flex items-center justify-between flex-shrink-0 w-64 md:w-auto">
            <div>
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Completed Admissions</span>
              <span className="text-2xl font-extrabold text-gray-950 mt-1 block">
                {students.filter(s => s.status === 'admission_completed').length}
              </span>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
              <Eye className="h-6 w-6" />
            </div>
          </div>
        </div>
      )}

      {!students || students.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
          <FileSpreadsheetIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900">No applications created yet</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
            Get started by registering a new student application for the upcoming school terms.
          </p>
          <Link
            href="/students/create"
            className="inline-block mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            Create First Application
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-250 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">Applying Grade</th>
                  <th className="px-6 py-3">Date of Birth</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Exam Result</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-sm text-gray-700">
                {students.map((student) => {
                  const badgeColor = STATUS_COLORS[student.status] || 'bg-gray-100 text-gray-800';
                  const label = STATUS_LABELS[student.status] || student.status;

                  return (
                    <tr key={student._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-gray-900">{student.name}</td>
                      <td className="px-6 py-4">{student.applyingGrade}</td>
                      <td className="px-6 py-4">
                        {new Date(student.dob).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeColor}`}>
                          {label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {student.isAbsent ? (
                          <span className="text-red-600 font-bold text-xs uppercase">Absent</span>
                        ) : student.examScore !== undefined ? (
                          <div className="flex flex-col text-xs">
                            <span className="font-bold text-gray-950">{student.examScore} / 100</span>
                            {student.assignedCourse && (
                              <span className="text-green-600 font-semibold mt-0.5">
                                {student.assignedCourse}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs italic">Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Link
                          href={`/students/${student._id}`}
                          className={`inline-flex items-center space-x-1 text-xs font-semibold px-2.5 py-1 rounded border ${
                            student.status === 'created'
                              ? 'text-indigo-600 hover:text-indigo-900 bg-indigo-50 border-indigo-100'
                              : 'text-gray-600 hover:text-gray-900 bg-gray-50 border-gray-200'
                          }`}
                        >
                          {student.status === 'created' ? (
                            <>
                              <Edit2 className="h-3 w-3" />
                              <span>Edit</span>
                            </>
                          ) : (
                            <>
                              <Eye className="h-3 w-3" />
                              <span>View</span>
                            </>
                          )}
                        </Link>

                        {student.status === 'created' && (
                          <Link
                            href={`/students/${student._id}?tab=payment`}
                            className="inline-flex items-center space-x-1 text-xs font-semibold text-emerald-600 hover:text-emerald-900 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded"
                          >
                            <CreditCard className="h-3 w-3" />
                            <span>Pay Fee</span>
                          </Link>
                        )}

                        {student.status === 'fee_paid' && (
                          <Link
                            href={`/students/${student._id}?tab=slots`}
                            className="inline-flex items-center space-x-1 text-xs font-semibold text-purple-600 hover:text-purple-900 bg-purple-50 border border-purple-100 px-2.5 py-1 rounded"
                          >
                            <Calendar className="h-3 w-3" />
                            <span>Book Slot</span>
                          </Link>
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
            {students.map((student) => {
              const badgeColor = STATUS_COLORS[student.status] || 'bg-gray-100 text-gray-800';
              const label = STATUS_LABELS[student.status] || student.status;

              return (
                <div key={student._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-gray-950">{student.name}</h4>
                      <p className="text-xs text-gray-500 mt-1">Applying for: Grade {student.applyingGrade}</p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeColor}`}>
                      {label}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 py-3 text-xs">
                    <div>
                      <span className="text-gray-400 block uppercase font-semibold text-[9px]">Date of Birth</span>
                      <span className="font-semibold text-gray-700 mt-0.5 block">
                        {new Date(student.dob).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 block uppercase font-semibold text-[9px]">Exam Result</span>
                      <span className="font-semibold text-gray-700 mt-0.5 block">
                        {student.isAbsent ? (
                          <span className="text-red-600 font-bold uppercase text-[9px]">Absent</span>
                        ) : student.examScore !== undefined ? (
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-950">{student.examScore} / 100</span>
                            {student.assignedCourse && (
                              <span className="text-emerald-700 font-semibold mt-0.5 text-[10px]">
                                {student.assignedCourse}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">Pending</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href={`/students/${student._id}`}
                      className={`flex-1 text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold py-2 rounded-lg border ${
                        student.status === 'created'
                          ? 'text-indigo-600 hover:text-indigo-900 bg-indigo-50 border-indigo-100'
                          : 'text-gray-600 hover:text-gray-900 bg-gray-50 border-gray-200'
                      }`}
                    >
                      {student.status === 'created' ? (
                        <>
                          <Edit2 className="h-3 w-3" />
                          <span>Edit Details</span>
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>View Details</span>
                        </>
                      )}
                    </Link>

                    {student.status === 'created' && (
                      <Link
                        href={`/students/${student._id}?tab=payment`}
                        className="flex-1 text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 border border-transparent py-2 rounded-lg"
                      >
                        <CreditCard className="h-3 w-3" />
                        <span>Pay Fee</span>
                      </Link>
                    )}

                    {student.status === 'fee_paid' && (
                      <Link
                        href={`/students/${student._id}?tab=slots`}
                        className="flex-1 text-center inline-flex justify-center items-center space-x-1 text-xs font-semibold text-white bg-purple-600 hover:bg-purple-700 border border-transparent py-2 rounded-lg"
                      >
                        <Calendar className="h-3 w-3" />
                        <span>Book Exam</span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function FileSpreadsheetIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M8 13h2" />
      <path d="M14 13h2" />
      <path d="M8 17h2" />
      <path d="M14 17h2" />
    </svg>
  );
}
