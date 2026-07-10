'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { studentService, Student } from '@/services/student.service';
import { slotService, ExamSlot } from '@/services/slot.service';
import { StudentForm } from '@/components/forms/student-form';
import { StudentInput } from '@/validators/student.validator';
import { ArrowLeft, CheckCircle2, Calendar, CreditCard, User, AlertCircle, ShieldCheck } from 'lucide-react';
import { toast } from 'react-hot-toast';

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const STEPS = [
  { id: 'created', label: 'Created' },
  { id: 'fee_paid', label: 'Fee Paid' },
  { id: 'slot_booked', label: 'Slot Booked' },
  { id: 'exam_completed', label: 'Exam Done' },
  { id: 'admission_completed', label: 'Admitted' },
];

export default function StudentDetailsPage() {
  const { id } = useParams() as { id: string };
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<'details' | 'payment' | 'slot'>('details');
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [showMockRazorpay, setShowMockRazorpay] = useState(false);
  const [processingMockPay, setProcessingMockPay] = useState(false);

  // Sync tab with query parameters if present
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'payment') setActiveTab('payment');
    else if (tabParam === 'slots') setActiveTab('slot');
  }, [searchParams]);

  // Fetch Student Application Details
  const {
    data: student,
    isLoading: isStudentLoading,
    error: studentError,
  } = useQuery<Student>({
    queryKey: ['student', id],
    queryFn: () => studentService.getById(id),
  });

  // Fetch Available Exam Slots
  const { data: slots, isLoading: isSlotsLoading } = useQuery<ExamSlot[]>({
    queryKey: ['exam-slots'],
    queryFn: slotService.getAll,
    enabled: student?.status === 'fee_paid', // Only load when booking slot
  });

  // Mutations
  const updateMutation = useMutation({
    mutationFn: (data: StudentInput) => studentService.update(id, data),
    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(['student', id], updatedStudent);
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Application updated successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to update student details');
    },
  });

  const paymentMutation = useMutation({
    mutationFn: () => studentService.payFee(id),
    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(['student', id], updatedStudent);
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Mock payment completed!');
      setActiveTab('slot');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Mock payment failed');
    },
  });

  const bookingMutation = useMutation({
    mutationFn: (slotId: string) => slotService.book(id, slotId),
    onSuccess: (updatedStudent) => {
      queryClient.setQueryData(['student', id], updatedStudent);
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast.success('Exam slot booked successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to book slot');
    },
  });

  if (isStudentLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (studentError || !student) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-semibold">Student application not found or access denied.</p>
        <Link href="/students" className="text-sm font-semibold underline mt-2 inline-block">
          Go back to list
        </Link>
      </div>
    );
  }

  const getStepIndex = (status: string) => {
    return STEPS.findIndex((step) => step.id === status);
  };

  const currentStepIndex = getStepIndex(student.status);

  const handleUpdateDetails = async (data: StudentInput) => {
    await updateMutation.mutateAsync(data);
  };

  const triggerRealRazorpay = async (key: string) => {
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      toast.error('Failed to load Razorpay Checkout SDK. Please check your internet connection.');
      return;
    }

    const options = {
      key: key,
      amount: 375 * 100, // 375 SAR in subunits (Halalas)
      currency: 'SAR',
      name: 'Madariz International School',
      description: `Admission Fee - ${student.name}`,
      image: '/logo.png',
      handler: async function (response: any) {
        toast.success(`Payment Successful! ID: ${response.razorpay_payment_id}`);
        paymentMutation.mutate();
      },
      prefill: {
        name: student.name,
        email: 'parent@example.com',
        contact: '+966133310071',
      },
      theme: {
        color: '#4f46e5',
      },
    };

    try {
      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (resp: any) {
        toast.error(resp.error.description || 'Transaction Failed');
      });
      rzp.open();
    } catch (err) {
      toast.error('Could not initialize Razorpay checkout.');
    }
  };

  const handlePayFee = () => {
    const key = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (key && key.trim() !== '') {
      triggerRealRazorpay(key);
    } else {
      setShowMockRazorpay(true);
    }
  };

  const handleMockPaySubmit = () => {
    setProcessingMockPay(true);
    setTimeout(() => {
      setProcessingMockPay(false);
      setShowMockRazorpay(false);
      toast.success('Mock Payment Authorized via Razorpay!');
      paymentMutation.mutate();
    }, 1500);
  };

  const handleBookSlot = () => {
    if (!selectedSlot) return;
    bookingMutation.mutate(selectedSlot);
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex items-center space-x-2">
        <Link href="/students" className="text-gray-500 hover:text-gray-700">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Application: {student.name}</h1>
          <p className="text-sm text-gray-500 mt-1">Manage registration steps and view progress</p>
        </div>
      </div>

      {/* Progress Workflow Tracker */}
      <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm overflow-hidden">
        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-6">Workflow Progress</h3>
        <div className="flex flex-row items-center justify-between relative overflow-x-auto pb-4 scrollbar-none whitespace-nowrap min-w-full">
          {/* Connecting Line (Horizontal) */}
          <div className="absolute left-10 right-10 top-5 h-0.5 bg-gray-200 z-0" />
          <div
            className="absolute left-10 top-5 h-0.5 bg-indigo-600 z-0 transition-all duration-300"
            style={{ width: `calc(${(currentStepIndex / (STEPS.length - 1)) * 100}% - ${(5 * (currentStepIndex / (STEPS.length - 1)))}rem)` }}
          />

          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIndex || (idx === 4 && student.status === 'admission_completed');
            const isActive = idx === currentStepIndex && student.status !== 'admission_completed';
            const isPending = idx > currentStepIndex;

            return (
              <div key={step.id} className="flex-shrink-0 flex flex-col items-center z-10 relative px-6 text-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                    isCompleted
                      ? 'bg-green-600 border-green-600 text-white'
                      : isActive
                      ? 'bg-indigo-600 border-indigo-600 text-white ring-4 ring-indigo-100'
                      : 'bg-white border-gray-300 text-gray-400'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                </div>
                <span
                  className={`mt-2 text-xs font-semibold ${
                    isActive ? 'text-indigo-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Details & Action Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Navigation Tabs (Responsive: Segmented Control on Mobile, Sidebar on Desktop) */}
        <div className="lg:col-span-1 flex flex-row lg:flex-col bg-gray-100 lg:bg-white p-1 lg:p-4 border-0 lg:border border-gray-200 rounded-xl lg:rounded-2xl lg:shadow-sm h-fit space-x-1 lg:space-x-0 lg:space-y-2 w-full">
          <button
            onClick={() => setActiveTab('details')}
            className={`flex items-center rounded-lg text-xs lg:text-sm font-bold transition-all duration-200 justify-center lg:justify-start px-3 lg:px-4 py-2.5 lg:py-3 space-x-2 flex-1 lg:flex-none ${
              activeTab === 'details'
                ? 'bg-white lg:bg-indigo-50 text-indigo-700 shadow-sm lg:shadow-none border border-gray-200 lg:border-transparent'
                : 'text-gray-500 hover:text-gray-800 lg:text-gray-600 lg:hover:bg-gray-50'
            }`}
          >
            <User className="h-4 w-4 lg:h-5 lg:w-5 flex-shrink-0" />
            <span><span className="hidden lg:inline">Student </span>Details</span>
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`flex items-center rounded-lg text-xs lg:text-sm font-bold transition-all duration-200 justify-center lg:justify-start px-3 lg:px-4 py-2.5 lg:py-3 space-x-2 flex-1 lg:flex-none ${
              activeTab === 'payment'
                ? 'bg-white lg:bg-indigo-50 text-indigo-700 shadow-sm lg:shadow-none border border-gray-200 lg:border-transparent'
                : 'text-gray-500 hover:text-gray-800 lg:text-gray-600 lg:hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4 lg:h-5 lg:w-5 flex-shrink-0" />
              <span><span className="hidden lg:inline">Registration </span>Fee</span>
            </div>
            {student.status !== 'created' && (
              <span className="bg-green-100 text-green-800 text-[9px] lg:text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider flex-shrink-0">
                Paid
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('slot')}
            className={`flex items-center rounded-lg text-xs lg:text-sm font-bold transition-all duration-200 justify-center lg:justify-start px-3 lg:px-4 py-2.5 lg:py-3 space-x-2 flex-1 lg:flex-none ${
              activeTab === 'slot'
                ? 'bg-white lg:bg-indigo-50 text-indigo-700 shadow-sm lg:shadow-none border border-gray-200 lg:border-transparent'
                : 'text-gray-500 hover:text-gray-800 lg:text-gray-600 lg:hover:bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 lg:h-5 lg:w-5 flex-shrink-0" />
              <span>Exam Slot<span className="hidden lg:inline"> Booking</span></span>
            </div>
            {student.examSlotId && (
              <span className="bg-indigo-100 text-indigo-800 text-[9px] lg:text-[10px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider flex-shrink-0">
                Booked
              </span>
            )}
          </button>
        </div>

        {/* Tab content panel */}
        <div className="lg:col-span-2 bg-white p-6 border border-gray-200 rounded-2xl shadow-sm">
          {activeTab === 'details' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Application Details</h3>

              {student.status !== 'created' && student.status !== 'fee_paid' && student.status !== 'slot_booked' && (
                <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-5 mb-6">
                  <h4 className="text-indigo-950 font-bold text-sm uppercase tracking-wide">Admission Test Result</h4>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    <div className="bg-white border border-indigo-50 px-4 py-2 rounded-lg flex-1 min-w-[120px]">
                      <span className="text-xs text-gray-500 block">Attendance</span>
                      <span className={`font-bold mt-1 block uppercase ${student.isAbsent ? 'text-red-600' : 'text-green-600'}`}>
                        {student.isAbsent ? 'Absent' : 'Present'}
                      </span>
                    </div>

                    {!student.isAbsent && student.examScore !== undefined && (
                      <div className="bg-white border border-indigo-50 px-4 py-2 rounded-lg flex-1 min-w-[120px]">
                        <span className="text-xs text-gray-500 block">Test Score</span>
                        <span className="font-bold text-gray-950 mt-1 block">
                          {student.examScore} / 100
                        </span>
                      </div>
                    )}

                    {student.assignedCourse && (
                      <div className="bg-white border border-indigo-50 px-4 py-2 rounded-lg flex-1 min-w-[120px]">
                        <span className="text-xs text-gray-500 block">Assigned Grade</span>
                        <span className="font-bold text-indigo-700 mt-1 block">
                          {student.assignedCourse}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <StudentForm
                initialData={student}
                onSubmit={handleUpdateDetails}
                isSubmitting={updateMutation.isPending}
              />
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Application Registration Fee</h3>

              {student.status === 'created' ? (
                <div className="space-y-4 max-w-md">
                  <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5">
                    <h4 className="text-indigo-950 font-bold text-sm">Summary of Charges</h4>
                    <div className="flex justify-between items-center mt-3 text-sm border-b border-indigo-100 pb-2">
                      <span className="text-indigo-700">Admission Fee (Parent Register)</span>
                      <span className="font-semibold text-indigo-950">375.00 SAR</span>
                    </div>
                    <div className="flex justify-between items-center mt-2 text-base font-bold text-indigo-950">
                      <span>Total Amount Due</span>
                      <span>375.00 SAR</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500">
                    * Razorpay Payment Integration: Click the button to launch Razorpay Checkout and process the admission fee in SAR.
                  </p>

                  <button
                    onClick={handlePayFee}
                    disabled={paymentMutation.isPending}
                    className="w-full flex justify-center items-center space-x-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition-colors focus:outline-none"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>{paymentMutation.isPending ? 'Processing...' : 'Pay Registration Fee (375.00 SAR)'}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 bg-green-50/50 rounded-2xl border border-green-100 text-center max-w-md mx-auto">
                  <CheckCircle2 className="h-12 w-12 text-green-600 mb-3" />
                  <h4 className="text-lg font-bold text-green-900">Payment Completed</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Your payment of **375.00 SAR** was successfully processed. You can now proceed to slot booking.
                  </p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'slot' && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-gray-900">Entrance Exam Booking</h3>

              {student.status === 'created' ? (
                <div className="flex items-center space-x-3 bg-amber-50 border border-amber-200 text-amber-900 p-4 rounded-xl">
                  <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                  <p className="text-sm">
                    Please pay the registration fee in the **Registration Fee** tab to unlock slot booking.
                  </p>
                </div>
              ) : student.status === 'fee_paid' ? (
                <div className="space-y-4">
                  {student.isAbsent && (
                    <div className="flex items-center space-x-3 bg-red-50 border border-red-200 text-red-950 p-4 rounded-xl">
                      <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 animate-pulse" />
                      <div className="text-sm">
                        <span className="font-bold">Reschedule Needed:</span> The student was marked absent from the previously scheduled exam. Please select a new slot below to reschedule.
                      </div>
                    </div>
                  )}
                  <p className="text-sm text-gray-500">Select one slot to schedule your child's entrance exam.</p>

                  {(() => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);

                    const regDate = student?.createdAt ? new Date(student.createdAt) : today;
                    regDate.setHours(0, 0, 0, 0);

                    const filtered = slots?.filter((slot) => {
                      const slotDate = new Date(slot.date);
                      slotDate.setHours(0, 0, 0, 0);
                      return slotDate >= today || slotDate.getTime() === regDate.getTime();
                    }) || [];

                    if (isSlotsLoading) {
                      return (
                        <div className="animate-pulse space-y-2">
                          <div className="h-10 bg-gray-150 rounded"></div>
                          <div className="h-10 bg-gray-150 rounded"></div>
                        </div>
                      );
                    }

                    if (filtered.length === 0) {
                      return <p className="text-sm text-gray-400 italic">No available exam slots scheduled after today.</p>;
                    }

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {filtered.map((slot) => {
                          const isSelected = selectedSlot === slot._id;
                          const isFull = slot.bookedCount >= slot.capacity;

                          return (
                            <button
                              key={slot._id}
                              disabled={isFull || bookingMutation.isPending}
                              onClick={() => setSelectedSlot(slot._id)}
                              className={`p-4 border rounded-xl flex flex-col items-start transition-all text-left w-full ${
                                isFull
                                  ? 'bg-gray-50 border-gray-200 opacity-50 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-100'
                                  : 'border-gray-200 hover:bg-gray-50/50'
                              }`}
                            >
                              <span className="text-sm font-bold text-gray-900">
                                {new Date(slot.date).toLocaleDateString(undefined, {
                                  weekday: 'long',
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </span>
                              <span className="text-xs font-semibold text-gray-500 mt-1">{slot.time}</span>
                              <span className="text-[10px] text-gray-400 mt-2">
                                {slot.bookedCount} / {slot.capacity} Seats Booked
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    );
                  })()}

                  <button
                    onClick={handleBookSlot}
                    disabled={!selectedSlot || bookingMutation.isPending}
                    className="w-full md:w-auto mt-4 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors focus:outline-none disabled:bg-indigo-400 disabled:cursor-not-allowed"
                  >
                    {bookingMutation.isPending ? 'Booking...' : 'Confirm Slot Booking'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-8 bg-indigo-50/50 rounded-2xl border border-indigo-100 text-center max-w-md mx-auto">
                  <Calendar className="h-12 w-12 text-indigo-600 mb-3" />
                  <h4 className="text-lg font-bold text-indigo-900">Exam Slot Confirmed</h4>
                  <p className="text-sm text-indigo-700 mt-1">
                    An entrance exam slot has been successfully booked for this student application.
                  </p>
                  
                  {student.isAbsent ? (
                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl w-full text-center">
                      <span className="text-xs text-red-500 font-semibold block">Attendance</span>
                      <p className="text-base font-extrabold text-red-700 mt-1 uppercase">Absent</p>
                    </div>
                  ) : student.examScore !== undefined ? (
                    <div className="mt-4 p-3 bg-white border border-indigo-100 rounded-xl w-full">
                      <span className="text-xs text-gray-500">Entrance Exam Mark</span>
                      <p className="text-lg font-extrabold text-indigo-950 mt-1">{student.examScore} / 100</p>
                    </div>
                  ) : null}

                  {student.assignedCourse && (
                    <div className="mt-2 p-3 bg-white border border-indigo-100 rounded-xl w-full">
                      <span className="text-xs text-gray-500">Assigned Grade</span>
                      <p className="text-lg font-extrabold text-emerald-700 mt-1">{student.assignedCourse}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mock Razorpay Checkout Modal */}
      {showMockRazorpay && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-[#1b2432] rounded-3xl overflow-hidden max-w-sm w-full shadow-2xl relative flex flex-col h-[520px] animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="bg-[#181d28] p-5 flex justify-between items-center border-b border-gray-800 flex-shrink-0">
              <div className="flex items-center space-x-3">
                <img src="/logo.png" alt="School Logo" className="h-9 w-auto object-contain" />
                <div className="text-left">
                  <h4 className="text-xs font-bold text-white tracking-wide leading-tight">Madariz Int School</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5 leading-none">Admission Fee - {student.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowMockRazorpay(false)} 
                className="text-gray-400 hover:text-white transition-colors text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            {/* Sub-Header Amount Banner */}
            <div className="bg-[#242d3d] px-6 py-4 flex justify-between items-center border-b border-gray-800 flex-shrink-0">
              <span className="text-gray-400 text-xs font-bold uppercase tracking-wider">Amount to Pay</span>
              <span className="text-lg font-black text-[#3399cc]">375.00 SAR</span>
            </div>

            {/* Modal Body / Payment Tabs */}
            <div className="flex-1 bg-[#1c2331] p-6 overflow-y-auto space-y-4">
              <div className="text-center space-y-1.5 mb-4">
                <div className="bg-[#2b3548] text-indigo-300 border border-[#37455d] text-[10px] py-1 px-3.5 rounded-full inline-block font-extrabold uppercase tracking-widest animate-pulse">
                  Razorpay Sandbox Active
                </div>
                <h5 className="text-xs font-bold text-gray-250">Select Test Payment Mode</h5>
              </div>

              {/* Mock Form Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Card Number</label>
                  <input
                    type="text"
                    disabled
                    value="4111 1111 1111 1111"
                    className="w-full bg-[#252f42] border border-gray-800 rounded-lg py-2 px-3 text-xs font-bold text-gray-200 focus:outline-none"
                  />
                  <span className="text-[9px] text-[#3399cc] mt-1 block font-semibold">Standard Razorpay Test Card (Auto-filled)</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Expiry Date</label>
                    <input
                      type="text"
                      disabled
                      value="12 / 29"
                      className="w-full bg-[#252f42] border border-gray-800 rounded-lg py-2 px-3 text-xs font-bold text-gray-200 focus:outline-none text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">CVV / CVC</label>
                    <input
                      type="password"
                      disabled
                      value="•••"
                      className="w-full bg-[#252f42] border border-gray-800 rounded-lg py-2 px-3 text-xs font-bold text-gray-200 focus:outline-none text-center"
                    />
                  </div>
                </div>

                <div className="bg-[#212a3b] border border-[#2b374d] p-3 rounded-xl flex items-start space-x-2.5">
                  <ShieldCheck className="h-5 w-5 text-[#3399cc] flex-shrink-0 mt-0.5" />
                  <p className="text-[10px] text-gray-400 leading-normal">
                    This is a secure local simulation representing the Razorpay Checkout form. No real credentials or bank transfers are processed.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer Pay Button */}
            <div className="p-5 bg-[#181d28] border-t border-gray-800 flex-shrink-0">
              <button
                onClick={handleMockPaySubmit}
                disabled={processingMockPay}
                className="w-full py-3 bg-[#3399cc] hover:bg-[#2b82af] text-white font-bold text-xs rounded-xl transition-all shadow-md active:scale-[0.98] uppercase tracking-wider flex items-center justify-center space-x-2 disabled:bg-gray-600 disabled:cursor-not-allowed"
              >
                {processingMockPay ? (
                  <div className="flex items-center space-x-2">
                    <div className="h-4.5 w-4.5 border-t-2 border-b-2 border-white rounded-full animate-spin"></div>
                    <span>Authorizing Transaction...</span>
                  </div>
                ) : (
                  <span>Pay 375.00 SAR</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
