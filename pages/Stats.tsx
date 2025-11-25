import React from 'react';
import { Card } from '../components/Card';
import { UserStats } from '../types';

interface StatsProps {
  stats: UserStats;
}

export const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">วิเคราะห์ผลงาน</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
           <h3 className="text-slate-500 font-medium text-sm mb-2">คะแนนรวม</h3>
           <div className="text-4xl font-bold text-primary-600">{stats.points}</div>
           <p className="text-xs text-slate-400 mt-2">คะแนนจากการฝึกฝนตรรกะ</p>
        </Card>
         <Card>
           <h3 className="text-slate-500 font-medium text-sm mb-2">ความต่อเนื่อง</h3>
           <div className="text-4xl font-bold text-orange-500">{stats.streak} วัน</div>
           <p className="text-xs text-slate-400 mt-2">ความสม่ำเสมอคือกุญแจสู่ความสำเร็จ</p>
        </Card>
      </div>

      <h3 className="text-lg font-bold text-slate-900 mt-8">แยกตามทักษะ</h3>
      <div className="space-y-4">
        <div className="bg-white p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-slate-700">การจับผิดตรรกะวิบัติ</span>
            <span className="text-slate-500">สำเร็จ {stats.fallaciesIdentified} ครั้ง</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-rose-500 w-[65%] rounded-full"></div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium text-slate-700">การอนุมานและหาเหตุผล</span>
            <span className="text-slate-500">สำเร็จ {stats.inferencesSolved} ครั้ง</span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-emerald-500 w-[40%] rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
};