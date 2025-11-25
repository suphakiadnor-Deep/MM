import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { QuizQuestion, GameMode } from '../types';
import { generateFallacyQuestion, generateInferenceQuestion, generateSpeechFromText } from '../services/geminiService';
import { ICONS } from '../constants';

interface QuizGameProps {
  mode: GameMode;
  onExit: () => void;
  onScoreUpdate: (points: number) => void;
}

// --- Audio Helper Functions for Gemini PCM Data ---
function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const QuizGame: React.FC<QuizGameProps> = ({ mode, onExit, onScoreUpdate }) => {
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Audio State
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const stopAudio = useCallback(() => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // Ignore errors if already stopped
      }
      audioSourceRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  const loadQuestion = useCallback(async () => {
    stopAudio();
    
    setLoading(true);
    setError(null);
    setSelectedOption(null);
    setIsAnswered(false);
    
    try {
      let data: QuizQuestion;
      if (mode === GameMode.FALLACY_DETECTIVE) {
        data = await generateFallacyQuestion();
      } else {
        data = await generateInferenceQuestion();
      }
      setQuestion(data);
    } catch (err) {
      setError("ไม่สามารถโหลดคำถามได้ กรุณาตรวจสอบ API Key หรือการเชื่อมต่ออินเทอร์เน็ต");
    } finally {
      setLoading(false);
    }
  }, [mode, stopAudio]);

  useEffect(() => {
    loadQuestion();
    return () => {
      stopAudio();
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [loadQuestion, stopAudio]);

  const handleCheck = () => {
    if (selectedOption === null || !question) return;
    
    stopAudio();

    setIsAnswered(true);
    if (selectedOption === question.correctAnswerIndex) {
      onScoreUpdate(10);
    } else {
      onScoreUpdate(0); 
    }
  };

  const handleToggleSpeech = async () => {
    if (isSpeaking) {
      stopAudio();
      return;
    }

    if (!question || isAudioLoading) return;

    try {
      setIsAudioLoading(true);

      // Initialize Audio Context if needed
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      
      // Resume context if suspended (browser policy)
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }

      const textToRead = `${question.scenario}. คำถาม: ${question.questionText}`;
      
      // Fetch Audio from Gemini
      const base64Data = await generateSpeechFromText(textToRead);
      
      if (!base64Data) {
        throw new Error("No audio data received");
      }

      // Decode PCM Data
      const byteArray = decodeBase64(base64Data);
      const audioBuffer = await decodeAudioData(byteArray, audioContextRef.current);

      // Create Source and Play
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      
      source.onended = () => {
        setIsSpeaking(false);
        audioSourceRef.current = null;
      };

      audioSourceRef.current = source;
      source.start(0);
      setIsSpeaking(true);

    } catch (e) {
      console.error("Audio playback failed:", e);
      alert("ไม่สามารถเล่นเสียงได้ในขณะนี้");
    } finally {
      setIsAudioLoading(false);
    }
  };

  const getOptionStyle = (index: number) => {
    if (!isAnswered) {
      return selectedOption === index 
        ? "border-primary-600 bg-primary-50 text-primary-900 font-medium" 
        : "border-slate-200 hover:border-slate-300 text-slate-700";
    }

    if (index === question?.correctAnswerIndex) {
      return "border-emerald-500 bg-emerald-50 text-emerald-900 font-bold";
    }

    if (index === selectedOption && index !== question?.correctAnswerIndex) {
      return "border-rose-500 bg-rose-50 text-rose-900";
    }

    return "border-slate-100 text-slate-400 opacity-60";
  };

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <ICONS.XCircle className="w-16 h-16 text-rose-500 mb-4" />
        <h3 className="text-xl font-bold text-slate-900 mb-2">เกิดข้อผิดพลาด!</h3>
        <p className="text-slate-600 mb-6">{error}</p>
        <div className="flex gap-4">
           <Button variant="secondary" onClick={onExit}>ออก</Button>
           <Button onClick={() => loadQuestion()}>ลองใหม่</Button>
        </div>
      </div>
    );
  }

  if (loading || !question) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium animate-pulse">กำลังปรึกษาผู้รู้...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-140px)]">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => { stopAudio(); onExit(); }} className="text-sm font-medium text-slate-500 hover:text-slate-900 flex items-center gap-1">
          <ICONS.ChevronRight className="w-4 h-4 rotate-180" /> กลับ
        </button>
        <span className={`text-xs font-bold px-2 py-1 rounded-full border ${mode === GameMode.FALLACY_DETECTIVE ? 'bg-rose-50 border-rose-200 text-rose-700' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
          {question.difficulty}
        </span>
      </div>

      {/* Question Card */}
      <Card className="flex-1 overflow-y-auto mb-20 md:mb-0 relative">
        {/* Scenario Header with Speaker Button */}
        <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-50">
          <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
             {mode === GameMode.FALLACY_DETECTIVE ? 'โจทย์ข้อโต้แย้ง (CASE)' : 'สถานการณ์ (SCENARIO)'}
          </span>
          <button
            onClick={handleToggleSpeech}
            disabled={isAudioLoading}
            className={`flex-shrink-0 p-1.5 rounded-full transition-all duration-200 ${
              isSpeaking 
                ? 'bg-primary-100 text-primary-600 ring-2 ring-primary-200 ring-offset-1' 
                : 'bg-white text-slate-400 border border-slate-200 hover:text-primary-600 hover:border-primary-200'
            }`}
            title={isSpeaking ? "หยุดอ่าน" : "ให้ AI อ่านโจทย์"}
            aria-label={isSpeaking ? "หยุดอ่านโจทย์" : "ให้ AI อ่านโจทย์"}
          >
            {isAudioLoading ? (
               <svg className="animate-spin h-4 w-4 text-primary-600" viewBox="0 0 24 24">
                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
               </svg>
            ) : isSpeaking ? (
              <ICONS.Stop className="w-4 h-4 animate-pulse" />
            ) : (
              <ICONS.SpeakerWave className="w-4 h-4" />
            )}
          </button>
        </div>

        <h2 className="text-lg font-bold text-slate-900 leading-relaxed mb-4">
          {question.scenario}
        </h2>

        <p className="text-slate-600 mb-6 font-medium italic border-l-4 border-primary-200 pl-3">
          {question.questionText}
        </p>

        <div className="space-y-3">
          {question.options.map((option, idx) => (
            <button
              key={idx}
              disabled={isAnswered}
              onClick={() => setSelectedOption(idx)}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all ${getOptionStyle(idx)}`}
            >
              <div className="flex justify-between items-center">
                <span>{option}</span>
                {isAnswered && idx === question.correctAnswerIndex && <ICONS.CheckCircle className="w-5 h-5 text-emerald-600" />}
                {isAnswered && idx === selectedOption && idx !== question.correctAnswerIndex && <ICONS.XCircle className="w-5 h-5 text-rose-600" />}
              </div>
            </button>
          ))}
        </div>

        {/* Feedback Section */}
        {isAnswered && (
          <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 animate-in fade-in slide-in-from-bottom-2">
            <h4 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
              {selectedOption === question.correctAnswerIndex ? 'ถูกต้อง!' : 'ยังไม่ถูกซะทีเดียว'}
            </h4>
            <p className="text-sm text-slate-600 leading-relaxed">
              {question.explanation}
            </p>
          </div>
        )}
      </Card>

      {/* Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-100 md:relative md:border-none md:bg-transparent md:p-0 md:mt-4 z-30">
        <div className="max-w-3xl mx-auto flex gap-3">
          {!isAnswered ? (
            <Button 
              className="w-full shadow-lg" 
              size="lg" 
              onClick={handleCheck}
              disabled={selectedOption === null}
            >
              ส่งคำตอบ
            </Button>
          ) : (
            <Button 
              className="w-full shadow-lg" 
              size="lg" 
              onClick={loadQuestion}
            >
              ข้อถัดไป <ICONS.ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};