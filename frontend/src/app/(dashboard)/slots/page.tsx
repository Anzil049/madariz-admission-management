'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { slotService, ExamSlot } from '@/services/slot.service';
import { Plus, Calendar, Clock, Users } from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function SlotManagementPage() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('10:00 AM');
  const [capacity, setCapacity] = useState<number>(20);

  const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Query
  const { data: slots, isLoading, error } = useQuery<ExamSlot[]>({
    queryKey: ['exam-slots'],
    queryFn: slotService.getAll,
  });

  // Mutation
  const createSlotMutation = useMutation({
    mutationFn: (data: { date: string; time: string; capacity?: number }) =>
      slotService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exam-slots'] });
      setShowForm(false);
      setDate('');
      setTime('10:00 AM');
      setCapacity(20);
      toast.success('Entrance exam slot created successfully!');
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || 'Failed to create slot');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) return;
    createSlotMutation.mutate({ date, time, capacity });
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
        <p className="font-semibold">Failed to fetch slots.</p>
        <p className="text-sm mt-1">Please ensure you are logged in as an Admission Team member.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Exam Slot Management</h1>
          <p className="text-sm text-gray-500 mt-1">Schedule and manage entrance examination time slots</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-sm focus:outline-none"
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? 'Cancel' : 'Create Slot'}</span>
        </button>
      </div>

      {/* Creation form */}
      {showForm && (
        <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm max-w-md animate-in fade-in duration-150">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Add Predefined Slot</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                required
                min={getTodayString()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
              <select
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
              >
                <option value="10:00 AM">10:00 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="2:00 PM">2:00 PM</option>
                <option value="4:00 PM">4:00 PM</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Seat Capacity</label>
              <input
                type="number"
                min="1"
                required
                value={capacity}
                onChange={(e) => setCapacity(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={createSlotMutation.isPending}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors focus:outline-none disabled:bg-indigo-400"
            >
              {createSlotMutation.isPending ? 'Saving...' : 'Save Exam Slot'}
            </button>
          </form>
        </div>
      )}

      {/* Slots grid list */}
      {!slots || slots.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center shadow-sm">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-gray-900">No exam slots created</h3>
          <p className="text-sm text-gray-500 mt-1">
            Predefine a few exam slots (e.g. 15 July 10:00 AM, 15 July 2:00 PM) for parent selection.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {slots.map((slot) => {
            const isFull = slot.bookedCount >= slot.capacity;

            return (
              <div key={slot._id} className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2 text-indigo-600">
                    <Calendar className="h-5 w-5" />
                    <span className="text-sm font-bold">
                      {new Date(slot.date).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      isFull ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {isFull ? 'Full' : 'Available'}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-gray-700 text-sm">
                  <Clock className="h-4 w-4 text-gray-400" />
                  <span className="font-semibold">{slot.time}</span>
                </div>

                <div className="border-t border-gray-100 pt-3 flex justify-between items-center text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Users className="h-4 w-4 text-gray-400" />
                    <span>Booked seats</span>
                  </div>
                  <span className="font-mono font-bold text-gray-900">
                    {slot.bookedCount} / {slot.capacity}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
