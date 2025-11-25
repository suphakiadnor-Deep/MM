import React from 'react';
import { Card } from '../components/Card';
import { GameMode } from '../types';
import { ICONS } from '../constants';

interface DashboardProps {
  onModeSelect: (mode: GameMode) => void;
  stats: { streak: number; points: number };
}

export const Dashboard: React.FC<DashboardProps> = ({ onModeSelect, stats }) => {
  return (
    <div className="space-y-6">
      {/* Welcome & Daily Stats */}
      <section>
        <h2 className="text-2xl font-bold text-slate-900 mb-1">สวัสดี Logic Master</h2>
        <p className="text-slate-500 mb-4">พร้อมลับคมความคิดวันนี้หรือยัง?</p>
        
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-indigo-500 to-primary-600 text-white !border-none">
            <div className="flex flex-col">
              <span className="text-indigo-100 text-sm font-medium">ความต่อเนื่อง (Streak)</span>
              <span className="text-3xl font-bold mt-1">{stats.streak} 🔥</span>
            </div>
          </Card>
          <Card className="bg-white">
             <div className="flex flex-col">
              <span className="text-slate-500 text-sm font-medium">คะแนนสะสม (XP)</span>
              <span className="text-3xl font-bold text-slate-900 mt-1">{stats.points}</span>
            </div>
          </Card>
        </div>
      </section>

      {/* Training Modes */}
      <section>
        <h3 className="text-lg font-bold text-slate-900 mb-3">โหมดฝึกฝน</h3>
        <div className="space-y-4">
          
          <Card 
            onClick={() => onModeSelect(GameMode.FALLACY_DETECTIVE)}
            className="group hover:border-primary-200 transition-all active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center group-hover:bg-rose-600 group-hover:text-white transition-colors">
                  <ICONS.Search className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">นักสืบตรรกะวิบัติ</h4>
                  <p className="text-sm text-slate-500">จับผิดข้อบกพร่องในการโต้แย้ง</p>
                </div>
              </div>
              <ICONS.ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-600" />
            </div>
          </Card>

          <Card 
            onClick={() => onModeSelect(GameMode.INFERENCE_ENGINE)}
            className="group hover:border-primary-200 transition-all active:scale-[0.99]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                  <ICONS.Brain className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">เครื่องจักรอนุมาน</h4>
                  <p className="text-sm text-slate-500">เชื่อมโยงเหตุผลสู่ข้อสรุปที่ถูกต้อง</p>
                </div>
              </div>
              <ICONS.ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-primary-600" />
            </div>
          </Card>

           <Card className="opacity-60 cursor-not-allowed bg-slate-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-400 flex items-center justify-center">
                  <ICONS.Target className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-700">Debate Dojo</h4>
                  <p className="text-sm text-slate-400">เร็วๆ นี้</p>
                </div>
              </div>
            </div>
          </Card>

        </div>
      </section>
    </div>
  );
};