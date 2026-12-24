import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Loader2, RotateCcw, FastForward, Volume2 } from 'lucide-react';
import type { ChapterGuide, ChapterLessonSection } from '../types';

interface NeuralAudioPlayerProps {
  chapter: ChapterGuide;
  lesson: ChapterLessonSection;
  darkMode: boolean;
}

function buildFallbackSegments(chapter: ChapterGuide, lesson: ChapterLessonSection) {
  const segs: { text: string }[] = [
    { text: `${chapter.title}，第${lesson.sectionNo}节，${lesson.title}。本节学习目标：${lesson.learningGoal}。` }
  ];
  lesson.paragraphs.forEach((p) => {
    segs.push({ text: `${p.heading}。${p.body}` });
  });
  return segs;
}

export const NeuralAudioPlayer: React.FC<NeuralAudioPlayerProps> = ({
  chapter,
  lesson,
  darkMode: dk
}) => {
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>(`./audio/${lesson.id}.mp3`);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [speed, setSpeed] = useState<number>(1.25);
  const [isFallback, setIsFallback] = useState(false);
  const [audioError, setAudioError] = useState<string>('');

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.pause();
    setPlaying(false);
    setLoading(false);
    setCurrentTime(0);
    setDuration(0);
    setIsFallback(false);
    setAudioError('');
    setAudioUrl(`./audio/${lesson.id}.mp3`);
  }, [lesson.id]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed, audioUrl]);

  const handlePlayToggle = async () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    setAudioError('');
    try {
      audioRef.current.playbackRate = speed;
      await audioRef.current.play();
      setPlaying(true);
    } catch {
      if (!isFallback) {
        setLoading(true);
        setIsFallback(true);
        try {
          const res = await fetch('./api/tts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ segments: buildFallbackSegments(chapter, lesson) })
          });
          if (!res.ok) {
            setAudioError('当前为静态页面托管（未连接语音后端），如需晓晓语音请在本地启动服务或部署至 Cloud Run。');
            return;
          }
          const contentType = res.headers.get('content-type') || '';
          if (!contentType.includes('audio/')) {
            setAudioError('当前为静态页面托管（未连接语音后端），如需晓晓语音请在本地启动服务或部署至 Cloud Run。');
            return;
          }
          const blob = await res.blob();
          setAudioUrl(URL.createObjectURL(blob));
          setTimeout(async () => {
            if (audioRef.current) {
              audioRef.current.playbackRate = speed;
              await audioRef.current.play();
              setPlaying(true);
            }
          }, 50);
        } catch {
          setAudioError('当前为静态页面托管（未连接语音后端），如需晓晓语音请在本地启动服务或部署至 Cloud Run。');
        } finally {
          setLoading(false);
        }
      } else {
        setAudioError('当前环境暂无可用音频文件，请使用文字精讲与随堂练习。');
      }
    }
  };

  const skip = (delta: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Math.max(0, Math.min(duration || 0, audioRef.current.currentTime + delta));
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.25, 1.5, 2];
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
  };

  const formatTime = (sec: number) => {
    if (!sec || !Number.isFinite(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center gap-2.5 ${
        dk ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}
    >
      <button
        onClick={handlePlayToggle}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition cursor-pointer shrink-0"
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : playing ? (
          <Pause className="w-3.5 h-3.5" />
        ) : (
          <Play className="w-3.5 h-3.5" />
        )}
        <span>{playing ? '暂停' : '听晓晓讲这节'}</span>
      </button>

      <div className="flex-1 min-w-[160px] flex items-center gap-2">
        <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
        <span className="text-[11px] font-mono tabular-nums text-slate-500 w-10 shrink-0 text-right">
          {formatTime(currentTime)}
        </span>
        <input
          type="range"
          min={0}
          max={duration || 1}
          step={0.5}
          value={currentTime}
          onChange={(e) => {
            const t = Number(e.target.value);
            setCurrentTime(t);
            if (audioRef.current) audioRef.current.currentTime = t;
          }}
          className="flex-1 min-w-[60px] accent-indigo-600 cursor-pointer"
        />
        <span className="text-[11px] font-mono tabular-nums text-slate-500 w-10 shrink-0">
          {formatTime(duration)}
        </span>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          onClick={() => skip(-15)}
          title="后退15秒"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => skip(15)}
          title="快进15秒"
          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={cycleSpeed}
          title="点击切换倍速"
          className={`px-2 py-1 rounded-lg border text-[11px] font-bold font-mono cursor-pointer ${
            dk ? 'border-slate-700 bg-slate-800 text-slate-200' : 'border-slate-200 bg-white text-slate-700'
          }`}
        >
          {speed}x
        </button>
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        className="hidden"
      />
      {audioError && (
        <div className="w-full text-[11px] text-amber-700 dark:text-amber-300 pt-1">
          {audioError}
        </div>
      )}
    </div>
  );
};
