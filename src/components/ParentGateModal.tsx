import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, RotateCcw, Sliders } from 'lucide-react';
import type { AppSettings, UserProgress } from '../data/types';
import { audioManager } from '../services/audioManager';
import { ABC_DATA, BOPOMOFO_DATA } from '../data';

interface ParentGateModalProps {
  open: boolean;
  onClose: () => void;
  settings: AppSettings;
  progress: UserProgress;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onResetProgress: () => void;
}

export function ParentGateModal({
  open,
  onClose,
  settings,
  progress,
  onUpdateSettings,
  onResetProgress,
}: ParentGateModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border-4 border-amber-200 max-h-[90dvh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-800">家長設定區</h2>
                  <p className="text-xs text-slate-500">調整發音速度、遊戲提示與學習紀錄</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
                aria-label="關閉設定"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* 語速設定 */}
              <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-700">發音語速</span>
                  <span className="text-sm font-bold text-amber-600 bg-white px-2.5 py-0.5 rounded-full">
                    {settings.speechRate.toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.65}
                  max={1.1}
                  step={0.05}
                  value={settings.speechRate}
                  onChange={(e) => onUpdateSettings({ speechRate: parseFloat(e.target.value) })}
                  className="w-full accent-amber-500 h-2 bg-amber-200 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1 mb-3">
                  <span>較慢（適合 2-3 歲）</span>
                  <span>標準</span>
                  <span>較快</span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => void audioManager.speakWord(ABC_DATA[0])}
                    className="flex-1 py-2 px-3 rounded-xl bg-white border border-amber-200 text-sm font-bold text-slate-700 hover:bg-amber-100 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-rose-500" />
                    試聽 ABC
                  </button>
                  <button
                    type="button"
                    onClick={() => void audioManager.speakWord(BOPOMOFO_DATA[0])}
                    className="flex-1 py-2 px-3 rounded-xl bg-white border border-amber-200 text-sm font-bold text-slate-700 hover:bg-amber-100 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4 text-teal-500" />
                    試聽 ㄅㄆㄇ
                  </button>
                </div>
              </div>

              {/* 戳泡泡視覺提示開關 */}
              <label className="flex items-center justify-between bg-sky-50/70 rounded-2xl p-4 border border-sky-100 cursor-pointer">
                <div className="pr-3">
                  <div className="font-bold text-slate-700">戳泡泡顯示目標符號</div>
                  <div className="text-xs text-slate-500">關閉後可增加純聽音辨識挑戰度</div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showBubbleHint}
                  onChange={(e) => onUpdateSettings({ showBubbleHint: e.target.checked })}
                  className="w-6 h-6 accent-sky-500 rounded cursor-pointer"
                />
              </label>

              {/* 學習統計摘要 */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-slate-50 rounded-2xl p-3">
                  <div className="text-2xl font-black text-amber-500">{progress.stars}</div>
                  <div className="text-xs text-slate-500 font-bold">累計星星</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3">
                  <div className="text-2xl font-black text-teal-500">{progress.exploredIds.length}</div>
                  <div className="text-xs text-slate-500 font-bold">已點讀字卡</div>
                </div>
                <div className="bg-slate-50 rounded-2xl p-3">
                  <div className="text-2xl font-black text-rose-500">{progress.gamesCompleted}</div>
                  <div className="text-xs text-slate-500 font-bold">過關次數</div>
                </div>
              </div>

              {/* 清除進度 */}
              <div className="pt-2 border-t border-slate-100">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="w-full py-2.5 rounded-2xl border-2 border-rose-200 text-rose-600 font-bold text-sm hover:bg-rose-50 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    清除所有星星與學習紀錄
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="flex-1 py-2.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-sm cursor-pointer"
                    >
                      取消
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="flex-1 py-2.5 rounded-2xl bg-rose-500 text-white font-bold text-sm cursor-pointer"
                    >
                      確定清除
                    </button>
                  </div>
                )}
              </div>

              {/* CC BY 4.0 官方音檔授權聲明 */}
              <div className="text-[11px] text-slate-400 text-center pt-1 leading-relaxed">
                37 個注音真人發音來源：中華民國教育部《國語注音符號手冊》（CC BY 4.0）
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
