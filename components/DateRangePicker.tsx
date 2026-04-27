'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ChevronDown, Calendar } from 'lucide-react';

const pad = (n: number) => String(n).padStart(2, '0');

function toStr(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

const todayStr = () => toStr(new Date());

function ago(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return toStr(d);
}

function thisWeekMon() {
  const d = new Date();
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toStr(d);
}

function lastWeekMon() {
  const d = new Date(thisWeekMon());
  d.setDate(d.getDate() - 7);
  return toStr(d);
}

function lastWeekSun() {
  const d = new Date(thisWeekMon());
  d.setDate(d.getDate() - 1);
  return toStr(d);
}

function thisMonth1() {
  const d = new Date();
  d.setDate(1);
  return toStr(d);
}

function lastMonth1() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 1);
  return toStr(d);
}

function lastMonthLast() {
  const d = new Date();
  d.setDate(0);
  return toStr(d);
}

const PRESETS = [
  { label: '오늘',        s: todayStr,          u: todayStr },
  { label: '어제',        s: () => ago(1),       u: () => ago(1) },
  { label: '오늘과 어제', s: () => ago(1),       u: todayStr },
  { label: '최근 7일',   s: () => ago(6),        u: todayStr },
  { label: '최근 14일',  s: () => ago(13),       u: todayStr },
  { label: '최근 28일',  s: () => ago(27),       u: todayStr },
  { label: '최근 30일',  s: () => ago(29),       u: todayStr },
  { label: '이번주',      s: thisWeekMon,        u: todayStr },
  { label: '지난주',      s: lastWeekMon,        u: lastWeekSun },
  { label: '이번달',      s: thisMonth1,         u: todayStr },
  { label: '지난달',      s: lastMonth1,         u: lastMonthLast },
] as const;

function daysGrid(year: number, month: number): (number | null)[] {
  const first = new Date(year, month - 1, 1).getDay();
  const startPad = (first + 6) % 7; // Mon=0, Sun=6
  const total = new Date(year, month, 0).getDate();
  const cells: (number | null)[] = Array(startPad).fill(null);
  for (let d = 1; d <= total; d++) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}

function mkDs(y: number, m: number, d: number) {
  return `${y}-${pad(m)}-${pad(d)}`;
}

function shiftMonth(y: number, m: number, delta: number) {
  let month = m - 1 + delta;
  const year = y + Math.floor(month / 12);
  month = ((month % 12) + 12) % 12;
  return { year, month: month + 1 };
}

function fmtKo(s: string) {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  return `${y}년 ${+m}월 ${+d}일`;
}

function fmtShort(s: string) {
  if (!s) return '';
  const [y, m, d] = s.split('-');
  return `${y}.${+m}.${+d}.`;
}

const DOW = ['월', '화', '수', '목', '금', '토', '일'];
const MONTH_LABELS = ['1월','2월','3월','4월','5월','6월','7월','8월','9월','10월','11월','12월'];

interface Props {
  since: string;
  until: string;
  onChange: (since: string, until: string) => void;
}

export default function DateRangePicker({ since, until, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [ts, setTs] = useState(since);   // temp since (while picker is open)
  const [tu, setTu] = useState(until);   // temp until
  const [hover, setHover] = useState<string | null>(null);
  const [picking, setPicking] = useState(false); // waiting for end-date click

  const initLeft = () => {
    const [y, m] = since.split('-').map(Number);
    return { year: y, month: m };
  };
  const [lYM, setLYM] = useState(initLeft);
  const rYM = shiftMonth(lYM.year, lYM.month, 1);

  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const fn = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setTs(since);
        setTu(until);
        setPicking(false);
      }
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [open, since, until]);

  const openFn = () => {
    const [y, m] = since.split('-').map(Number);
    setLYM({ year: y, month: m });
    setTs(since);
    setTu(until);
    setPicking(false);
    setOpen(true);
  };

  // Effective range (includes hover preview while picking end date)
  const es = picking && hover ? (hover < ts ? hover : ts) : ts;
  const eu = picking && hover ? (hover >= ts ? hover : ts) : tu;

  const clickDay = (ds: string) => {
    if (!picking) {
      setTs(ds);
      setTu(ds);
      setPicking(true);
    } else {
      if (ds >= ts) {
        setTu(ds);
      } else {
        setTu(ts);
        setTs(ds);
      }
      setPicking(false);
    }
  };

  const applyPreset = (s: string, u: string) => {
    setTs(s);
    setTu(u);
    setPicking(false);
    const [y, m] = s.split('-').map(Number);
    setLYM({ year: y, month: m });
  };

  const commit = () => {
    onChange(ts, tu);
    setOpen(false);
    setPicking(false);
  };

  const cancel = () => {
    setOpen(false);
    setTs(since);
    setTu(until);
    setPicking(false);
  };

  // Trigger button label
  const activePreset = PRESETS.find(p => p.s() === since && p.u() === until);
  const triggerLabel = activePreset
    ? activePreset.label
    : `${fmtShort(since)} ~ ${fmtShort(until)}`;

  // Calendar panel renderer
  const renderCal = (year: number, month: number) => {
    const cells = daysGrid(year, month);
    const td = todayStr();
    const isLeft = year === lYM.year && month === lYM.month;
    const yearOpts = Array.from({ length: 11 }, (_, i) => year - 5 + i);

    const setMonthFn = (m: number) =>
      isLeft ? setLYM({ year, month: m }) : setLYM(shiftMonth(year, m, -1));
    const setYearFn = (y: number) =>
      isLeft ? setLYM({ year: y, month }) : setLYM(shiftMonth(y, month, -1));

    return (
      <div className="w-56 flex-shrink-0">
        {/* Month / Year selects */}
        <div className="flex items-center justify-center gap-1 mb-3">
          <div className="relative inline-flex items-center">
            <select
              value={month}
              onChange={e => setMonthFn(+e.target.value)}
              className="appearance-none text-sm font-semibold text-gray-800 bg-transparent border-none focus:outline-none cursor-pointer pr-4"
            >
              {MONTH_LABELS.map((l, i) => <option key={i} value={i + 1}>{l}</option>)}
            </select>
            <span className="pointer-events-none absolute right-0 text-gray-400 text-[10px]">▾</span>
          </div>
          <div className="relative inline-flex items-center">
            <select
              value={year}
              onChange={e => setYearFn(+e.target.value)}
              className="appearance-none text-sm font-semibold text-gray-800 bg-transparent border-none focus:outline-none cursor-pointer pr-4"
            >
              {yearOpts.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <span className="pointer-events-none absolute right-0 text-gray-400 text-[10px]">▾</span>
          </div>
        </div>

        {/* Day-of-week headers */}
        <div className="grid grid-cols-7">
          {DOW.map(d => (
            <div key={d} className="h-7 flex items-center justify-center text-xs text-gray-400 font-medium">{d}</div>
          ))}
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7">
          {cells.map((day, idx) => {
            if (!day) return <div key={`e-${idx}`} className="h-8" />;
            const ds = mkDs(year, month, day);
            const isS = ds === es;
            const isE = ds === eu;
            const single = es === eu;
            const inRange = ds > es && ds < eu;
            const isToday = ds === td;

            return (
              <div key={ds} className="relative h-8 flex items-center justify-center">
                {/* Range band — right half of start cell */}
                {isS && !single && (
                  <div className="absolute inset-y-1 left-1/2 right-0 bg-blue-100" />
                )}
                {/* Range band — left half of end cell */}
                {isE && !single && (
                  <div className="absolute inset-y-1 left-0 right-1/2 bg-blue-100" />
                )}
                {/* Range band — full for in-range cells */}
                {inRange && (
                  <div className="absolute inset-y-1 left-0 right-0 bg-blue-100" />
                )}

                <button
                  onClick={() => clickDay(ds)}
                  onMouseEnter={() => { if (picking) setHover(ds); }}
                  onMouseLeave={() => setHover(null)}
                  className={[
                    'relative z-10 w-7 h-7 flex items-center justify-center text-xs rounded-full font-medium transition-colors',
                    isS || isE
                      ? 'bg-blue-600 text-white'
                      : isToday
                      ? 'text-blue-600 font-bold ring-1 ring-blue-300 hover:bg-blue-50'
                      : 'text-gray-700 hover:bg-gray-100',
                  ].join(' ')}
                >
                  {day}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger button */}
      <button
        onClick={openFn}
        className="flex items-center gap-2 border border-gray-300 rounded-md px-3 py-1.5 text-sm text-gray-700 bg-white hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-200 transition-colors whitespace-nowrap"
      >
        <Calendar size={14} className="text-gray-400 flex-shrink-0" />
        <span>{triggerLabel}</span>
        <ChevronDown size={12} className="text-gray-400 flex-shrink-0" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-gray-200 rounded-xl shadow-2xl flex overflow-hidden">
          {/* Left sidebar: presets */}
          <div className="w-40 border-r border-gray-100 flex flex-col flex-shrink-0">
            <div className="px-4 pt-4 pb-2">
              <p className="text-xs text-gray-400 font-semibold">최근에 사용한 기간</p>
            </div>
            <div className="overflow-y-auto pb-4 flex-1">
              {PRESETS.map(p => {
                const ps = p.s(), pu = p.u();
                const active = ts === ps && tu === pu;
                return (
                  <button
                    key={p.label}
                    onClick={() => applyPreset(ps, pu)}
                    className={[
                      'w-full text-left px-4 py-1.5 text-sm flex items-center gap-2.5 transition-colors',
                      active ? 'text-blue-600' : 'text-gray-700 hover:bg-gray-50',
                    ].join(' ')}
                  >
                    <span className={[
                      'w-3.5 h-3.5 rounded-full border-2 flex-shrink-0 transition-colors',
                      active ? 'bg-blue-600 border-blue-600' : 'border-gray-300',
                    ].join(' ')} />
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: calendars + footer */}
          <div className="p-5 flex flex-col gap-4">
            <div className="flex items-start gap-1.5">
              {/* Prev month */}
              <button
                onClick={() => setLYM(m => shiftMonth(m.year, m.month, -1))}
                className="mt-1 p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors flex-shrink-0"
              >
                <ChevronLeft size={14} />
              </button>

              <div className="flex gap-8">
                {renderCal(lYM.year, lYM.month)}
                {renderCal(rYM.year, rYM.month)}
              </div>

              {/* Next month */}
              <button
                onClick={() => setLYM(m => shiftMonth(m.year, m.month, 1))}
                className="mt-1 p-1.5 rounded-md hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors flex-shrink-0"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-gray-100 pt-3 gap-8">
              <div className="text-xs text-gray-500 min-w-0">
                {picking ? (
                  <span className="text-blue-500 italic">종료일을 선택하세요</span>
                ) : (
                  `${fmtKo(ts)}  ~  ${fmtKo(tu)}`
                )}
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button
                  onClick={cancel}
                  className="px-4 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 text-gray-700 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={commit}
                  disabled={picking}
                  className="px-4 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-md transition-colors"
                >
                  업데이트
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
